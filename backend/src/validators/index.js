import { body } from "express-validator";

const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
const PASSWORD_RULE_MESSAGE =
    "Password must be at least 8 characters long and contain at least one letter and one number";

const userRegistrationValidator = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email cannot be empty")
            .isEmail()
            .withMessage("Invalid Email")
            .normalizeEmail(),
        body("username")
            .trim()
            .notEmpty()
            .withMessage("Username is required")
            .isLength({ min: 3 })
            .withMessage("Username should be at least 3 characters long")
            .matches(/^[a-zA-Z0-9_]+$/)
            .withMessage("Username can only contain letters, numbers and underscores"),
        body("fullName")
            .trim()
            .notEmpty()
            .withMessage("Full Name cannot be empty"),
        body("password")
            .trim()
            .notEmpty()
            .withMessage("Password cannot be empty")
            .matches(PASSWORD_REGEX)
            .withMessage(PASSWORD_RULE_MESSAGE),
    ];
};

const userLoginValidator = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .isEmail()
            .withMessage("Invalid Email")
            .normalizeEmail(),
        body("password")
            .trim()
            .notEmpty()
            .withMessage("Password cannot be empty"),
    ];
};

const userChangePasswordValidator = () => {
    return [
        body("oldPassword")
            .trim()
            .notEmpty()
            .withMessage("Old Password is required."),
        body("newPassword")
            .trim()
            .notEmpty()
            .withMessage("New Password is required.")
            .matches(PASSWORD_REGEX)
            .withMessage(PASSWORD_RULE_MESSAGE),
    ];
};

const userForgotPasswordValidator = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .isEmail()
            .withMessage("Email is invalid")
            .normalizeEmail(),
    ];
};

const userResetForgotPasswordValidator = () => {
    return [
        body("newPassword")
            .trim()
            .notEmpty()
            .withMessage("Password is required")
            .matches(PASSWORD_REGEX)
            .withMessage(PASSWORD_RULE_MESSAGE),
    ];
};

const createMaterialValidator = () => {
    return [
        body("title")
            .trim()
            .notEmpty()
            .withMessage("Title is required"),
        body("description")
            .optional()
            .trim(),
        body("type")
            .trim()
            .notEmpty()
            .withMessage("Material type is required")
            .isIn(["PDF", "VIDEO"])
            .withMessage("Type must be PDF or VIDEO"),
        body("url")
            .trim()
            .notEmpty()
            .withMessage("URL is required")
            .isURL({ protocols: ["http", "https"], require_protocol: true })
            .withMessage("URL must be a valid http/https link"),
        body("subject")
            .trim()
            .notEmpty()
            .withMessage("Subject is required"),
    ];
};

const updateMaterialValidator = () => {
    return [
        body("title")
            .optional()
            .trim()
            .notEmpty()
            .withMessage("Title cannot be empty"),
        body("description")
            .optional()
            .trim(),
        body("type")
            .optional()
            .trim()
            .isIn(["PDF", "VIDEO"])
            .withMessage("Type must be PDF or VIDEO"),
        body("url")
            .optional()
            .trim()
            .isURL({ protocols: ["http", "https"], require_protocol: true })
            .withMessage("URL must be a valid http/https link"),
        body("subject")
            .optional()
            .trim()
            .notEmpty()
            .withMessage("Subject cannot be empty"),
    ];
};

export {
    userRegistrationValidator,
    userLoginValidator,
    userChangePasswordValidator,
    userForgotPasswordValidator,
    userResetForgotPasswordValidator,
    createMaterialValidator,
    updateMaterialValidator,
};