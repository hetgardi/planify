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

import { Router } from 'express';
import { AuthMiddleware } from "../../../middlewares/auth.middleware";
import { uploadTaskAttachment } from '../../../middlewares/multer.middleware';
import { AttachmentController } from '../controller/attachment.controller';

export class AttachmentRoutes {
    path = '/attachments';
    router = Router();

    AttachmentController = new AttachmentController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get('/task/:taskId', AuthMiddleware.authenticateAccessToken(), this.AttachmentController.listByTask);
        this.router.post('/', AuthMiddleware.authenticateAccessToken(), uploadTaskAttachment.single('file'), this.AttachmentController.create);
    }
}
