"use strict";
/**
 * modules/attachment/routes/attachment.routes.ts — Attachment Routes
 *
 * Attachment-related endpoints.
 *
 * Remember to register this in src/routes/index.ts:
 *   import { AttachmentRoutes } from '../modules/attachment/routes/attachment.routes';
 *   const routes: Routes[] = [new AttachmentRoutes()];

 * to prevent brute-force attacks (see config/rate-limit.config.ts).
 *
 * Remember to register this in src/routes/index.ts:
 *   import { AuthRoutes } from '../modules/auth/routes/auth.routes';
 *   const routes: Routes[] = [new AuthRoutes()];
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttachmentRoutes = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../../middlewares/auth.middleware");
const multer_middleware_1 = require("../../../middlewares/multer.middleware");
const attachment_controller_1 = require("../controller/attachment.controller");
class AttachmentRoutes {
    constructor() {
        this.path = '/attachments';
        this.router = (0, express_1.Router)();
        this.AttachmentController = new attachment_controller_1.AttachmentController();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.post('/', auth_middleware_1.AuthMiddleware.authenticateAccessToken(), multer_middleware_1.uploadTaskAttachment.single('file'), this.AttachmentController.create);
    }
}
exports.AttachmentRoutes = AttachmentRoutes;
