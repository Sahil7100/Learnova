import mongoose, { Mongoose, Schema } from "mongoose";
import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { UserRoleEnum, AvailableUserRoles } from "../utils/constants.js"

const userSchema = new Schema(
    {
        avatar:{
            url:{
                type: String,
                default: `https://placehold.co/100x100`,
            },
            localPath:{
                type: String,
                default: "",
            }
        },
        username:{
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true,
            minlength: [3, "Username must atleast contain 3 characters"],
            validate: {
                validator: function(value) {
                    return /^[a-zA-Z0-9_]+$/.test(value)
                },
                message: "Username can only contains letters, numbers and underscores",
            }
        },
        email:{
            type: String,
            required: true,
            unique: true,
            trim: true,
            index: true,
            lowercase: true,
            validate:{
                validator: validator.isEmail,
                message: "Invalid Email Format"
            }
        },
        fullName:{
            type: String,
            required: true,
            trim: true,
        },
        password:{
            type: String,
            required: [true, "Password is Required"],
            validate: {
                validator: function(value) {
                   return /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(value)
                },
                message: "Password too short",
            }
        },
        role: {
            type: String,
            enum: UserRoleEnum,
            default: UserRoleEnum.STUDENT,
        },
        isEmailVerified:{
            type: Boolean,
            default: false,
        },
        class: {
            type: String,
            default: null,
        },
        schoolName: {
            type: String,
            default: null,
        },
        phone: {
            type: String,
            default: null,
        },
        examRegistered: {
            type: Boolean,
            default: false,
        },
        refreshToken:[
            {
                token: String,
                createdAt: Date,
                expiresAt: Date,
                deviceId: String,
                ip: String,
                userAgent: String,
            },
        ],
        forgotPasswordToken:{
            type: String
        },
        forgotPasswordExpiry:{
            type: Date
        },
        emailVerificationToken:{
            type: String,
        },
        emailVerificationTokenExpiry:{
            type: Date,
        },
        loginAttempts: {
            type: Number,
            default: 0,
        },
        lockUntil: {
            type: Date,
        },
        lastVerificationSentAt: {
            type: Date,
        },
    } , {
        timestamps: true,
    }
)

userSchema.pre("save", async function(){
    if(!this.isModified("password")) return

    this.password = await bcrypt.hash(this.password, 10)
})

userSchema.methods.isPasswordCorrect = async function(password){
    return await bcrypt.compare(password, this.password)
}

userSchema.methods.generateAccessToken = function(){
    return jwt.sign(
        {
            _id: this._id,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {expiresIn: process.env.ACCESS_TOKEN_EXPIRY}
    )
}

userSchema.methods.generateRefreshToken = function(){
    return jwt.sign(
        {
            _id: this._id,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {expiresIn: process.env.REFRESH_TOKEN_EXPIRY}
    )
}

userSchema.methods.generateTemporaryToken = function(){
    const unHashedToken = crypto.randomBytes(10).toString("hex")

    const hashedToken = crypto
        .createHash("sha256")
        .update(unHashedToken)
        .digest("hex")

    const tokenExpiry = Date.now() + 20*60*1000 // 20 mins

    return {unHashedToken, hashedToken, tokenExpiry}
}

export const User = mongoose.model("User",userSchema);