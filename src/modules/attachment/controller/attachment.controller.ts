// import { Request, Response } from 'express';
// import { catchAsync } from '../../../common/helpers/catch-async';
// import { redirectOrJson } from '../../../common/helpers/response';
// import { AttachmentService } from '../services/attachment.service';

// export class AttachmentController {
//   private readonly attachmentService = new AttachmentService();

//   create = catchAsync(async (req: Request, res: Response): Promise<void> => {
//     const user = req.user;
//     const taskId = Number(req.body.taskId);
//     const attachment = await this.attachmentService.create(taskId, user.id, req.file);

//     redirectOrJson({
//       req,
//       res,
//       statusCode: 201,
//       message: 'Attachment uploaded',
//       data: attachment,
//       redirectTo: `/tasks/${taskId}`
//     });
//   });
// }
