/**
 * modules/auth/validation/auth.validation.ts — Auth Joi Schemas
 *
 * Validation schemas for authentication endpoints.
 *
 * Usage in routes:
 *   this.router.post('/register', validate(registerSchema, 'body'), this.controller.register);
 *   this.router.post('/login', validate(loginSchema, 'body'), this.controller.login);
 */

import Joi from "joi";

export class AuthValidator {

    static registerUser = Joi.object({

        first_name: Joi.string()
            .trim()
            .min(2)
            .max(100)
            .pattern(/^[a-zA-Z\s'-]+$/)
            .required()
            .messages({
                "string.empty": "First name is required",
                "string.min": "First name must be at least 2 characters",
                "string.max": "First name cannot exceed 100 characters",
                "string.pattern.base": "First name can only contain letters, spaces, apostrophes and hyphens",
                "any.required": "First name is required"
            }),

        last_name: Joi.string()
            .trim()
            .min(2)
            .max(100)
            .pattern(/^[a-zA-Z\s'-]+$/)
            .required()
            .messages({
                "string.empty": "Last name is required",
                "string.min": "Last name must be at least 2 characters",
                "string.max": "Last name cannot exceed 100 characters",
                "string.pattern.base": "Last name can only contain letters, spaces, apostrophes and hyphens",
                "any.required": "Last name is required"
            }),

        email: Joi.string()
            .trim()
            .lowercase()
            .email({ minDomainSegments: 2 })
            .required()
            .messages({
                "string.empty": "Email is required",
                "string.email": "Please enter a valid email address",
                "any.required": "Email is required"
            }),

        password: Joi.string()
            .min(8)
            .max(128)
            .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/)
            .required()
            .messages({
                "string.empty": "Password is required",
                "string.min": "Password must be at least 8 characters",
                "string.max": "Password cannot exceed 128 characters",
                "string.pattern.base": "Password must contain uppercase, lowercase, number and special character",
                "any.required": "Password is required"
            })
    });

    static loginUser = Joi.object({
        email: Joi.string()
            .trim()
            .lowercase()
            .email({ minDomainSegments: 2 })
            .required()
            .messages({
                "string.empty": "Email is required",
                "string.email": "Please enter a valid email address",
                "any.required": "Email is required"
            }),

        password: Joi.string()
            .min(8)
            .max(128)
            .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/)
            .required()
            .messages({
                "string.empty": "Password is required",
                "string.min": "Password must be at least 8 characters",
                "string.max": "Password cannot exceed 128 characters",
                "string.pattern.base": "Password must contain uppercase, lowercase, number and special character",
                "any.required": "Password is required"
            })
    });

    static forgetPassword = Joi.object({
        email: Joi.string()
            .trim()
            .lowercase()
            .email({ minDomainSegments: 2 })
            .required()
            .messages({
                "string.empty": "Email is required",
                "string.email": "Please enter a valid email address",
                "any.required": "Email is required"
            })
    });

    static verifyOtp = Joi.object({
        otp: Joi.string()
            .trim()
            .pattern(/^\d{6}$/)
            .required()
            .messages({
                "string.empty": "OTP is required",
                "string.pattern.base": "OTP must be exactly 6 digits",
                "any.required": "OTP is required"
            })
    });

    static changePassword = Joi.object({

        password: Joi.string()
            .min(8)
            .max(128)
            .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/)
            .required()
            .messages({
                "string.empty": "Password is required",
                "string.min": "Password must be at least 8 characters",
                "string.max": "Password cannot exceed 128 characters",
                "string.pattern.base": "Password must contain uppercase, lowercase, number and special character",
                "any.required": "Password is required"
            }),

        otp: Joi.string()
            .trim()
            .pattern(/^\d{6}$/)
            .required()
            .messages({
                "string.empty": "OTP is required",
                "string.pattern.base": "OTP must be exactly 6 digits",
                "any.required": "OTP is required"
            }),
    });

    static refreshToken = Joi.object({
        refreshToken: Joi.string()
            .required()
            .messages({
                "string.empty": "Refresh token is required",
                "any.required": "Refresh token is required"
            })
    });
}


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
