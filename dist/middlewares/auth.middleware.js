"use strict";
/**
 * middlewares/auth.middleware.ts — JWT Authentication Middleware
 *
 * Verifies the Bearer token from the Authorization header.
 * On success, populates req.authUser with the decoded token payload.
 * On failure, throws UnauthorizedException.
 *
 * Usage in routes:
 *   this.router.get('/profile', authMiddleware, this.controller.getProfile);
 *
 * The decoded user object is available as req.authUser in controllers.
 * See src/types/express.d.ts for the type declaration merge.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthMiddleware = exports.ValidationMiddleware = void 0;
const passport_1 = __importDefault(require("passport"));
class ValidationMiddleware {
    static validate(schema, property = "body") {
        return (req, res, next) => {
            const data = req[property];
            const { error, value } = schema.validate(data, {
                abortEarly: false,
                stripUnknown: true,
            });
            if (error) {
                return res.status(400).json({
                    status: "error",
                    message: "Validation failed",
                    errors: error.details.map((err) => err.message),
                });
            }
            req[property] = value;
            next();
        };
    }
}
exports.ValidationMiddleware = ValidationMiddleware;
class AuthMiddleware {
    static authenticateAccessToken() {
        console.log("hello from passport middleware");
        return passport_1.default.authenticate("access-token", { session: false });
    }
    static authenticateRefreshToken() {
        return passport_1.default.authenticate("refresh-token", { session: false });
    }
    static authenticateForgotPasswordToken() {
        return passport_1.default.authenticate("forget-password-token", { session: false });
    }
}
exports.AuthMiddleware = AuthMiddleware;
