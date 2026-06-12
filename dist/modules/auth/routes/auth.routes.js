"use strict";
/**
 * modules/auth/routes/auth.routes.ts — Auth Routes
 *
 * Authentication endpoints. Most auth routes do NOT require authMiddleware
 * since the user is not yet authenticated (login, register).
 *
 * Stricter rate limiting should be applied to auth routes
 * to prevent brute-force attacks (see config/rate-limit.config.ts).
 *
 * Remember to register this in src/routes/index.ts:
 *   import { AuthRoutes } from '../modules/auth/routes/auth.routes';
 *   const routes: Routes[] = [new AuthRoutes()];
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthRoutes = void 0;
const express_1 = require("express");
const auth_controller_1 = require("../controller/auth.controller");
const auth_middleware_1 = require("../../../middlewares/auth.middleware");
const auth_validation_1 = require("../../auth/validation/auth.validation");
class AuthRoutes {
    constructor() {
        this.path = '/auth';
        this.router = (0, express_1.Router)();
        this.controller = new auth_controller_1.AuthController();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.post('/register', auth_middleware_1.ValidationMiddleware.validate(auth_validation_1.AuthValidator.registerUser), this.controller.register);
        this.router.post('/login', auth_middleware_1.ValidationMiddleware.validate(auth_validation_1.AuthValidator.loginUser), this.controller.login);
        // user can only refresh theri token if accesstoken is expire or invalid and user has refresh token,
        this.router.post('/refresh', this.controller.refreshToken);
        this.router.post('/forgot-password', auth_middleware_1.ValidationMiddleware.validate(auth_validation_1.AuthValidator.forgetPassword), this.controller.forgotPassword);
        this.router.post('/reset-password', this.controller.resetPassword);
    }
}
exports.AuthRoutes = AuthRoutes;
