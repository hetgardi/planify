"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SectionsRoutes = void 0;
const express_1 = require("express");
const sections_controller_1 = require("../controller/sections.controller");
const auth_middleware_1 = require("../../../middlewares/auth.middleware");
const sections_validation_1 = require("../validation/sections.validation");
class SectionsRoutes {
    constructor() {
        this.path = '/sections';
        this.router = (0, express_1.Router)();
        this.controller = new sections_controller_1.SectionController();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.post('/create', auth_middleware_1.ValidationMiddleware.validate(sections_validation_1.SectionValidation.createSection), this.controller.createSection);
        this.router.get('/:id', this.controller.getSectionById);
        this.router.get('/project/:projectId', this.controller.getSectionsByProjectId);
        this.router.put('/update/:id', auth_middleware_1.ValidationMiddleware.validate(sections_validation_1.SectionValidation.updateSection), this.controller.updateSection);
        this.router.patch('/delete/:id', this.controller.deleteSection);
    }
}
exports.SectionsRoutes = SectionsRoutes;
