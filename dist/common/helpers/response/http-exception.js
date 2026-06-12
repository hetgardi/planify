"use strict";
/**
 * common/helpers/response/http-exception.ts — Custom Error Classes
 *
 * All throwable errors should extend HttpException.
 * NEVER throw plain `new Error()` in controllers or services.
 * The error middleware catches these and sends a structured response.
 *
 * Usage:
 *   throw new NotFoundException('User not found');
 *   throw new BadRequestException('Email already exists');
 *   throw new UnauthorizedException('Invalid credentials');
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalServerException = exports.ConflictException = exports.NotFoundException = exports.ForbiddenException = exports.UnauthorizedException = exports.BadRequestException = exports.HttpException = void 0;
const http_constants_1 = require("../../constants/http.constants");
class HttpException extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Object.setPrototypeOf(this, HttpException.prototype);
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.HttpException = HttpException;
class BadRequestException extends HttpException {
    constructor(message = 'Bad Request') {
        super(message, http_constants_1.HttpStatus.BAD_REQUEST);
    }
}
exports.BadRequestException = BadRequestException;
class UnauthorizedException extends HttpException {
    constructor(message = 'Unauthorized') {
        super(message, http_constants_1.HttpStatus.UNAUTHORIZED);
    }
}
exports.UnauthorizedException = UnauthorizedException;
class ForbiddenException extends HttpException {
    constructor(message = 'Forbidden') {
        super(message, http_constants_1.HttpStatus.FORBIDDEN);
    }
}
exports.ForbiddenException = ForbiddenException;
class NotFoundException extends HttpException {
    constructor(message = 'Not Found') {
        super(message, http_constants_1.HttpStatus.NOT_FOUND);
    }
}
exports.NotFoundException = NotFoundException;
class ConflictException extends HttpException {
    constructor(message = 'Conflict') {
        super(message, http_constants_1.HttpStatus.CONFLICT);
    }
}
exports.ConflictException = ConflictException;
class InternalServerException extends HttpException {
    constructor(message = 'Internal Server Error') {
        super(message, http_constants_1.HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
exports.InternalServerException = InternalServerException;
