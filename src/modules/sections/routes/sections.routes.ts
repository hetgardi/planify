/**
 * modules/sections/routes/sections.routes.ts — Sections Routes
 *
 * Authentication endpoints. Most auth routes do NOT require authMiddleware
 * since the user is not yet authenticated (login, register).
 *
 * Stricter rate limiting should be applied to auth routes
 * to prevent brute-force attacks (see config/rate-limit.config.ts).
 *
 * Remember to register this in src/routes/index.ts:
 *   import { SectionsRoutes } from '../modules/sections/routes/sections.routes';
 *   const routes: Routes[] = [new SectionsRoutes()];
 */

import { Router } from 'express';
import { Routes } from '../../../common/interfaces/routes.interface';
import { SectionController } from '../controller/sections.controller';
import { ValidationMiddleware, AuthMiddleware } from '../../../middlewares/auth.middleware';
import { AuthValidator } from '../../auth/validation/auth.validation';

export class SectionsRoutes implements Routes {
  path = '/sections';
  router = Router();
  controller = new SectionController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post('/create', ValidationMiddleware.validate(AuthValidator.registerUser),this.controller.register);
    this.router.get('/login', this.controller.showLogin);
    this.router.post('/login', ValidationMiddleware.validate(AuthValidator.loginUser), this.controller.login);
    this.router.post('/refresh', this.controller.refreshToken);
    this.router.get('/forget-password', this.controller.showForgetPassword);
    this.router.post('/forgot-password', ValidationMiddleware.validate(AuthValidator.forgetPassword), this.controller.forgotPassword);
    this.router.get('/getRemainsOtpTime/:email',this.controller.getRemainTime);
    this.router.get('/reset-password/:token',this.controller.showResetPassword);
    this.router.post('/reset-password/:token', ValidationMiddleware.validate(AuthValidator.changePassword), this.controller.reset_password);
    this.router.get('/logout',AuthMiddleware.authenticateAccessToken(), this.controller.logout);
  }
}
