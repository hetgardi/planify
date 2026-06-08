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

import { Router } from 'express';
import { Routes } from '../../../common/interfaces/routes.interface';
import { AuthController } from '../controller/auth.controller';
import { ValidationMiddleware, AuthMiddleware } from '../../../middlewares/auth.middleware';
import { AuthValidator } from '../../auth/validation/auth.validation';

export class AuthRoutes implements Routes {
  path = '/auth';
  router = Router();
  controller = new AuthController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get('/register', this.controller.showRegister);
    this.router.post('/register', ValidationMiddleware.validate(AuthValidator.registerUser),this.controller.register);
    this.router.get('/login', this.controller.showLogin);
    this.router.post('/login', ValidationMiddleware.validate(AuthValidator.loginUser), this.controller.login);
    this.router.post('/refresh', AuthMiddleware.authenticateRefreshToken(), this.controller.refreshToken);
    this.router.get('/forget-password', this.controller.showForgetPassword);
    this.router.post('/forgot-password', ValidationMiddleware.validate(AuthValidator.forgetPassword), this.controller.forgotPassword);
    this.router.get('/email-inbox', this.controller.showEmailInbox);
    this.router.get('/verify-otp', this.controller.showVerifyOtp);
    this.router.post('/verify-otp',  ValidationMiddleware.validate(AuthValidator.verifyOtp), this.controller.verifyOtp);
    this.router.get('/reset-password', this.controller.showResetPassword);
    this.router.post('/reset-password',  ValidationMiddleware.validate(AuthValidator.changePassword), this.controller.resetPassword);
  }
}
