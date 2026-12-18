import { Router } from "express";
import { loginUser, logoutUser, registerUser, verifyEmail, refreshAccessToken, forgotPasswordRequest, changeCurrentPassword, resetForgotPassword, getCurrentUser, resendEmailVerification } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validator.middleware.js";
import { userRegistrationValidator , userLoginValidator, userChangePasswordValidator, userForgotPasswordValidator, userResetForgotPasswordValidator} from "../validators/index.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { AuthLimiter } from "../middlewares/authLimiter.middleware.js";

const router = Router()

// UNSECURED ROUTES

router.route("/register").post(AuthLimiter, userRegistrationValidator(), validate, registerUser)

router.route("/login").post(AuthLimiter, userLoginValidator(),validate ,loginUser)

router.route("/verify-email/:verificationToken").get(verifyEmail)

router.route("/refresh-token").post(refreshAccessToken)

router.route("/forgot-password").post(userForgotPasswordValidator(), validate, forgotPasswordRequest)

router.route("/reset-password/:resetToken").post(userResetForgotPasswordValidator(), validate, resetForgotPassword)

// SECURE ROUTES - SECURED BY JWT

router.route("/logout").post(verifyJWT, logoutUser)

router.route("/current-user").get(verifyJWT, getCurrentUser)

router.route("/change-password").post(verifyJWT, userChangePasswordValidator(), validate,changeCurrentPassword)

router.route("/resend-email-verification").post(AuthLimiter, resendEmailVerification)

export default router;