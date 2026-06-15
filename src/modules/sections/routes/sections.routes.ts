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
import { SectionValidation } from '../validation/sections.validation';

export class SectionsRoutes implements Routes {
  path = '/sections';
  router = Router();
  controller = new SectionController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post('/create',ValidationMiddleware.validate(SectionValidation.createSection),AuthMiddleware.authenticateAccessToken(), this.controller.createSection);
    this.router.get('/:id', AuthMiddleware.authenticateAccessToken(), this.controller.getSectionById);
    this.router.get('/project/:projectId', AuthMiddleware.authenticateAccessToken(), this.controller.getSectionsByProjectId);
    this.router.put('/update/:id', ValidationMiddleware.validate(SectionValidation.updateSection), AuthMiddleware.authenticateAccessToken(), this.controller.updateSection);
    this.router.patch('/delete/:id', AuthMiddleware.authenticateAccessToken(), this.controller.deleteSection);
  }
}
