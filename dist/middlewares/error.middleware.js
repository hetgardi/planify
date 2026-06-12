"use strict";
/**
 * middlewares/error.middleware.ts — Global Error Handling
 *
 * Contains two middlewares that MUST be registered last in app.ts:
 *   1. notFoundMiddleware — catches requests to undefined routes (404)
 *   2. errorMiddleware — catches all thrown errors and sends structured response
 *
 * NEVER throw plain Error() objects in your code.
 * Always use HttpException subclasses from common/helpers/response/http-exception.ts
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFoundMiddleware = notFoundMiddleware;
exports.errorMiddleware = errorMiddleware;
const http_exception_1 = require("../common/helpers/response/http-exception");
const http_constants_1 = require("../common/constants/http.constants");
function notFoundMiddleware(req, res, next) {
    const error = new http_exception_1.HttpException(`Route not found: ${req.method} ${req.originalUrl}`, http_constants_1.HttpStatus.NOT_FOUND);
    next();
    // return res.render("./error/404");
}
function errorMiddleware(error, _req, res, _next) {
    const statusCode = error instanceof http_exception_1.HttpException
        ? error.statusCode
        : http_constants_1.HttpStatus.INTERNAL_SERVER_ERROR;
    const message = error.message || "Internal Server Error";
    const errors = error.errors || []; // Extract errors from error object
    // Log error in development
    if (process.env.NODE_ENV === "development") {
        console.error("[Error]", {
            statusCode,
            message,
            stack: error.stack
        });
    }
    res.status(statusCode).json(Object.assign({ success: false, message,
        errors }, (process.env.NODE_ENV === "development" && { stack: error.stack })));
}
