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
            .pattern(/^\d{4}$/)
            .required()

    }).options({
        abortEarly: false,
        stripUnknown: true
    });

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
            .pattern(/^\d{4}$/)
            .required(),

        rememberMe: Joi.boolean().optional()

    }).options({
        abortEarly: false,
        stripUnknown: true
    });
}