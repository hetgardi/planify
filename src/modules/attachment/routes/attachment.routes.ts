// import { Router } from 'express';
// import { requireAuth } from '../../../middlewares/auth.middleware';
// import { uploadTaskAttachment } from '../../../middlewares/upload.middleware';
// import { AttachmentController } from '../controller/attachment.controller';

// export class AttachmentRoutes {
//   public readonly router = Router();

//   private readonly controller = new AttachmentController();

//   constructor() {
//     this.router.post('/', requireAuth, uploadTaskAttachment.single('file'), this.controller.create);
//   }
// }
