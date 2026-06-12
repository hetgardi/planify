"use strict";
/**
 * middlewares/validation.middleware.ts — Joi Request Validation
 *
 * Validates request data (body, query, or params) against a Joi schema.
 * Strips unknown fields by default to prevent unexpected data from reaching controllers.
 *
 * Usage in routes:
 *   import Joi from 'joi';
 *
 *   const createUserSchema = Joi.object({ name: Joi.string().required(), ... });
 *   this.router.post('/users', validate(createUserSchema, 'body'), this.controller.create);
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
const http_exception_1 = require("../common/helpers/response/http-exception");
function validate(schema, source = "body") {
    return (req, _res, next) => {
        const { error, value } = schema.validate(req[source], {
            abortEarly: false,
            stripUnknown: true
        });
        if (error) {
            const messages = error.details.map((detail) => detail.message).join(", ");
            throw new http_exception_1.BadRequestException(messages);
        }
        req[source] = value;
        next();
    };
}
