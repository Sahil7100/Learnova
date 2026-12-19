import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import {User} from "../models/user.models.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { emailVerificationMailgenContent, forgotPasswordMailgenContent, sendEmail } from "../utils/mail.js";
import jwt from "jsonwebtoken"
import crypto from "crypto"
import { UserRoleEnum } from "../utils/constants.js";

const SAFE_USER_SELECT =
    "-password -refreshToken -emailVerificationToken -emailVerificationTokenExpiry -forgotPasswordToken -forgotPasswordExpiry";

const buildVerificationUrl = (req, token) => {
    const frontendUrl = process.env.FRONTEND_URL?.trim().replace(/\/$/, "");
    if (frontendUrl) {
        return `${frontendUrl}/verify-email/${token}`;
    }
    return `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${token}`;
};

const getCookieOptions = (withMaxAge = true) => {
    const isProd =
        process.env.NODE_ENV === "production" ||
        Boolean(process.env.RENDER) ||
        Boolean(process.env.VERCEL);
    return {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "None" : "Lax",
        ...(withMaxAge ? { maxAge: 14 * 24 * 60 * 60 * 1000 } : {}),
    };
};

const generateAccessAndRefreshToken = async (userId, req, deviceId) => {
    try {
        const user = await User.findById(userId);

        if (!user) {
            throw new ApiError(404, "User not found");
        }

        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        const hashedRefreshToken = crypto
            .createHash("sha256")
            .update(refreshToken)
            .digest("hex");

        // 1. Clean expired sessions
        user.refreshToken = user.refreshToken.filter(
            (t) => t.expiresAt > new Date()
        );

        // 2. Limit sessions (max 5)
        if (user.refreshToken.length >= 5) {
            user.refreshToken.sort((a, b) => a.createdAt - b.createdAt);
            user.refreshToken.shift(); // remove oldest
        }

        // 3. Add new session
        user.refreshToken.push({
            token: hashedRefreshToken,
            createdAt: new Date(),
            expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),

            deviceId: deviceId || "unknown", // optional but useful
            ip: req.ip,
            userAgent: req.headers["user-agent"]
        });

        await user.save();

        return { accessToken, refreshToken };
    } catch (error) {
        throw new ApiError(
            500,
            error?.message || "Something went wrong while generating access token"
        )
    }
}

const registerUser = asyncHandler( async (req, res) => {
    const {email, fullName, username, password} = req.body

    if (!email || !password || !username || !fullName) {
        throw new ApiError(400, "All fields are required");
    }

    const existingUser = await User.findOne({
        $or: [{username}, {email: email.toLowerCase()}]
    })

    if(existingUser){
        throw new ApiError(
            409,
            "User with this email or username already exists",
            []
        )
    }

    const user = await User.create({
        email: email.toLowerCase(),
        fullName,
        username,
        password,
        role: UserRoleEnum.STUDENT,
        isEmailVerified: false,
    })
    
    const{ unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken()

    user.emailVerificationToken = hashedToken
    user.emailVerificationTokenExpiry = tokenExpiry

    await user.save({validateBeforeSave: false})

    try {
        await sendEmail(
            {
                email: user?.email,
                subject: "Please verify your email.",
                mailgenContent: emailVerificationMailgenContent(
                    user.username,
                    buildVerificationUrl(req, unHashedToken)
                )
            }
        )
    } catch (error) {
        await User.findByIdAndDelete(user._id)
        throw new ApiError(503, "Failed to send verification email. Please try again.")
    }

    const createdUser = await User.findById(user._id).select(SAFE_USER_SELECT)

    if(!createdUser){
        throw new ApiError(
            500,
            "Something went wrong while registering user."
        )
    }

    return res
        .status(201)
        .json(
            new ApiResponse(
                201,
                {user: createdUser},
                "User registered successfully and verification email has been sent."
            )
        )

})

const loginUser = asyncHandler( async (req, res) => {
    const {email, password} = req.body

    const deviceId = req.body.deviceId || req.headers["x-device-id"];

    if(!email || !password){
        throw new ApiError(400, "Email and password are required")
    }

    const user = await User.findOne({ email:email.toLowerCase() })

    if(!user){
        throw new ApiError(400, "Incorrect email or password")
    }

    if(!user.isEmailVerified){
        throw new ApiError(403, "Please verify your email before logging in.")
    }

    // unlock if time has passed
    if (user.lockUntil && user.lockUntil < Date.now()) {
        user.loginAttempts = 0;
        user.lockUntil = undefined;
    }

    // block if still locked
    if (user.lockUntil && user.lockUntil > Date.now()) {
        throw new ApiError(403, "Account temporarily locked. Try again later.");
    }

    const isPasswordValid = await user.isPasswordCorrect(password)
    
    if(!isPasswordValid){
        user.loginAttempts += 1

        if(user.loginAttempts >= 5){
            user.lockUntil = Date.now() + 15 * 60 * 1000
        }

        await user.save({validateBeforeSave: false});

        throw new ApiError(400, "Incorrect Password.")
    }

    user.loginAttempts = 0;
    user.lockUntil = undefined;
    await user.save({validateBeforeSave: false})

    const {accessToken, refreshToken} = await generateAccessAndRefreshToken(user._id, req, deviceId)

    const loggedInUser = await User.findById(user._id).select(SAFE_USER_SELECT)

    const options = getCookieOptions(true)

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    user: loggedInUser,
                    accessToken,
                    refreshToken,
                },
                "User logged in successfully"
            )
        )
})

const logoutUser = asyncHandler(async (req, res) => {

    const token = req.cookies?.refreshToken || req.body?.refreshToken

    if (!req.user) {
        throw new ApiError(401, "Unauthorized");
    }

    const user = await User.findById(req.user?._id)

    if (!user) {
        throw new ApiError(401, "Unauthorized")
    }

    if (token) {
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex")

        user.refreshToken = user.refreshToken.filter(
            (t) => t.token !== hashedToken
        )

        await user.save()
    }

    const options = getCookieOptions(false)

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(
            new ApiResponse(200, {}, "User logged out successfully")
        )
})

const getCurrentUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(
            new ApiResponse(200,
                req.user,
                "Current user fetched successfully"
            )
        )
})

const verifyEmail = asyncHandler(async (req, res) => {
    const {verificationToken} = req.params

    if(!verificationToken){
        throw new ApiError(400, "Email verification token is missing.")
    }

    const hashedToken = crypto
        .createHash("sha256")
        .update(verificationToken)
        .digest("hex")

    const user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationTokenExpiry: { $gt: Date.now()}
    })

    if(!user){
        throw new ApiError(400, "Token is invalid or expired.")
    }

    user.emailVerificationToken = undefined
    user.emailVerificationTokenExpiry = undefined

    user.isEmailVerified = true
    await user.save({validateBeforeSave: false})

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { isEmailVerified: true },
                "Email is verified."
            )
        )
})

const resendEmailVerification = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email) {
        throw new ApiError(400, "Email is required");
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
        return res.status(200).json(
            new ApiResponse(
                200,
                {},
                "If the email exists, a verification link has been sent."
            )
        );
    }

    if (user.isEmailVerified) {
        throw new ApiError(409, "Email is already verified.");
    }

    // cooldown (add this field in schema later)
    if (user.lastVerificationSentAt &&
        Date.now() - user.lastVerificationSentAt < 60 * 1000) {
        throw new ApiError(429, "Please wait before requesting again.");
    }

    const { hashedToken, unHashedToken, tokenExpiry } =
        user.generateTemporaryToken();

    user.emailVerificationToken = hashedToken;
    user.emailVerificationTokenExpiry = tokenExpiry;
    user.lastVerificationSentAt = new Date(); // ⭐ add this field

    await user.save({ validateBeforeSave: false });

    await sendEmail({
        email: user.email,
        subject: "Please verify your email.",
        mailgenContent: emailVerificationMailgenContent(
            user.username,
            buildVerificationUrl(req, unHashedToken)
        )
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            {},
            "If the email exists, a verification link has been sent."
        )
    );
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken

    if(!incomingRefreshToken){
        throw new ApiError(401, "Unauthorized access.")
    }

    const hashedToken = crypto
        .createHash("sha256")
        .update(incomingRefreshToken)
        .digest("hex")

    try {
        const decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET,
        )

        const user = await User.findById(decodedToken?._id)

        if(!user){
            throw new ApiError(401, "Invalid refresh token.")
        }

        const session = user.refreshToken.find(
            (t) => t.token === hashedToken &&
                t.expiresAt > new Date()
        );

    if (!session) {
        user.refreshToken = []; // logout from all devices
        await user.save();

        throw new ApiError(401, "Session expired or compromised");
    }

        const deviceId = req.body?.deviceId || req.headers["x-device-id"]

        user.refreshToken = user.refreshToken.filter(
            (t) => t.token !== hashedToken
        );        

        await user.save()        

        const {accessToken, refreshToken: newRefreshToken} = await generateAccessAndRefreshToken(user._id, req, deviceId)


        const options = getCookieOptions(true)

        return res
            .status(200)
            .cookie("accessToken",accessToken,options)
            .cookie("refreshToken",newRefreshToken,options)
            .json(
                new ApiResponse(
                    200,
                    {accessToken, refreshToken: newRefreshToken},
                    "Access token has been refreshed."
                )
            )

    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(401, "Invalid refresh token.")
    }
})

const forgotPasswordRequest = asyncHandler(async (req, res) => {
    const {email} = req.body

    const user = await User.findOne({email : email.toLowerCase() })

    if(!user){
        throw new ApiError(404, "User does not exists.", [])
    }

    const {unHashedToken, hashedToken, tokenExpiry} = user.generateTemporaryToken()

    user.forgotPasswordToken = hashedToken
    user.forgotPasswordExpiry = tokenExpiry

    await user.save({validateBeforeSave: false})

    const resetBaseUrl = (
        process.env.FORGOT_PASSWORD_URL ||
        `${process.env.FRONTEND_URL?.trim().replace(/\/$/, "") || "http://localhost:5173"}/reset-password`
    ).replace(/\/$/, "");

    await sendEmail({
        email: user?.email,
        subject: "Password reset request.",
        mailgenContent: forgotPasswordMailgenContent(
            user.username,
            `${resetBaseUrl}/${unHashedToken}`,
        ),
    })

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Password reset mail has been sent on your email ID."
            )
        )
})

const resetForgotPassword = asyncHandler(async (req, res) => {
    const {resetToken} = req.params
    const {newPassword} = req.body

    let hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex")

    const user = await User.findOne({
        forgotPasswordToken: hashedToken,
        forgotPasswordExpiry: {$gt: Date.now()} 
    })

    if(!user){
        throw new ApiError(400, "Token is invalid or expired.")
    }

    user.forgotPasswordToken = undefined
    user.forgotPasswordExpiry = undefined

    user.password = newPassword

    user.refreshToken = []

    await user.save()

    return res
        .status(200)
        .json(
            new ApiResponse(200,
                {},
                "Password reset successfully."
            )
        )
})

const changeCurrentPassword = asyncHandler(async (req, res) => {
    const {oldPassword, newPassword} = req.body

    const user = await User.findById(req.user?._id)

    const isPasswordValid = await user.isPasswordCorrect(oldPassword)

    if(!isPasswordValid){
        throw new ApiError(400, "Invalid old password.")
    }

    user.password = newPassword

    await user.save()

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Password changed successfully."
            )
        )
})

export {registerUser, loginUser, logoutUser, getCurrentUser, 
        verifyEmail, resendEmailVerification, refreshAccessToken, 
        forgotPasswordRequest, resetForgotPassword, changeCurrentPassword}