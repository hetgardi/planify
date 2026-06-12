"use strict";
/**
 * modules/auth/validation/auth.validation.ts — Auth Joi Schemas
 *
 * Validation schemas for authentication endpoints.
 *
 * Usage in routes:
 *   this.router.post('/register', validate(registerSchema, 'body'), this.controller.register);
 *   this.router.post('/login', validate(loginSchema, 'body'), this.controller.login);
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthValidator = void 0;
const joi_1 = __importDefault(require("joi"));
class AuthValidator {
}
exports.AuthValidator = AuthValidator;
AuthValidator.registerUser = joi_1.default.object({
    first_name: joi_1.default.string()
        .trim()
        .min(2)
        .max(100)
        .pattern(/^[a-zA-Z\s'-]+$/)
        .required(),
    last_name: joi_1.default.string()
        .trim()
        .min(2)
        .max(100)
        .pattern(/^[a-zA-Z\s'-]+$/)
        .required(),
    email: joi_1.default.string()
        .trim()
        .lowercase()
        .email({ minDomainSegments: 2 })
        .required(),
    password: joi_1.default.string()
        .min(8)
        .max(128)
        .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/)
        .required(),
    // captcha: Joi.string()
    //     .trim()
    //     .pattern(/^[A-Za-z0-9]{4}$/)
    //     .required()
});
AuthValidator.loginUser = joi_1.default.object({
    email: joi_1.default.string()
        .trim()
        .lowercase()
        .email({ minDomainSegments: 2 })
        .required(),
    password: joi_1.default.string()
        .required(),
    // captcha: Joi.string()
    //     .trim()
    //     .pattern(/^[A-Za-z0-9]{4}$/)
    //     .required(),
    // rememberMe: Joi.boolean().optional()
});
AuthValidator.forgetPassword = joi_1.default.object({
    email: joi_1.default.string().trim().lowercase().email({ minDomainSegments: 2 }).required()
});
AuthValidator.verifyOtp = joi_1.default.object({
    otp: joi_1.default.string().trim().pattern(/^\d{6}$/).required()
});
AuthValidator.changePassword = joi_1.default.object({
    token: joi_1.default.string().required(),
    password: joi_1.default.string().min(8).max(128).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/).required()
});
AuthValidator.refreshToken = joi_1.default.object({
    refreshToken: joi_1.default.string().required()
});
// export const loginSchema = Joi.object({
//   email: Joi.string().email().required(),
//   password: Joi.string().required(),
// });
// export const refreshTokenSchema = Joi.object({
//   refreshToken: Joi.string().required(),
// });
// export const forgotPasswordSchema = Joi.object({
//   email: Joi.string().email().required(),
// });
// export const resetPasswordSchema = Joi.object({
//   token: Joi.string().required(),
//   password: Joi.string().min(8).max(128).required(),
// });
