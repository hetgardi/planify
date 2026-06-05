/**
 * modules/auth/validation/auth.validation.ts — Auth Joi Schemas
 *
 * Validation schemas for authentication endpoints.
 *
 * Usage in routes:
 *   this.router.post('/register', validate(registerSchema, 'body'), this.controller.register);
 *   this.router.post('/login', validate(loginSchema, 'body'), this.controller.login);
 */

// import Joi from 'joi';

// export const registerSchema = Joi.object({
//   name: Joi.string().min(2).max(100).required(),
//   email: Joi.string().email().required(),
//   password: Joi.string().min(8).max(128).required(),
// });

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

import Joi from "joi";

export class AuthValidator {

    static registerUser = Joi.object({
        
        first_name: Joi.string()
            .trim()
            .min(2)
            .max(100)
            .pattern(/^[a-zA-Z\s'-]+$/)
            .required(),

        last_name: Joi.string()
            .trim()
            .min(2)
            .max(100)
            .pattern(/^[a-zA-Z\s'-]+$/)
            .required(),

        email: Joi.string()
            .trim()
            .lowercase()
            .email({ minDomainSegments: 2 })
            .required(),

        password: Joi.string()
            .min(8)
            .max(128)
            .pattern(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/
            )
            .required(),

        captcha: Joi.string()
            .trim()
            .pattern(/^[A-Za-z0-9]{4}$/)
            .required()

    })

    static loginUser = Joi.object({ 

        email: Joi.string()
            .trim()
            .lowercase()
            .email({ minDomainSegments: 2 })
            .required(),

        password: Joi.string()
            .required(),

        captcha: Joi.string()
            .trim()
            .pattern(/^[A-Za-z0-9]{4}$/)
            .required(),

        rememberMe: Joi.boolean().optional()

    })

    static forgetPassword = Joi.object({
        email: Joi.string().trim().lowercase().email({minDomainSegments: 2}).required()
    })

    static verifyOtp = Joi.object({
        otp: Joi.string().trim().pattern(/^\d{6}$/).required()
    }) 

    static changePassword = Joi.object({
        token: Joi.string().required(),
        password: Joi.string().min(8).max(128).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/).required()
    })

    static refreshToken = Joi.object({
        refreshToken: Joi.string().required()
    })
}

