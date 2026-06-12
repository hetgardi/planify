"use strict";
/**
 * common/constants/http.constants.ts — HTTP Status Code Constants
 *
 * Use these throughout the app instead of magic numbers.
 * Example: res.status(HttpStatus.OK).json(data)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpStatus = void 0;
exports.HttpStatus = {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    TOO_MANY_REQUESTS: 429,
    INTERNAL_SERVER_ERROR: 500,
    BAD_GATEWAY: 502,
    SERVICE_UNAVAILABLE: 503
};
