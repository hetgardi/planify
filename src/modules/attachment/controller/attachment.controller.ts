import { Request, Response } from 'express';
import { catchAsync } from '../../../common/helpers/catch-async';
import { generalResponse } from "../../../common/helpers/response/general-response";
import { HttpStatus } from '../../../common/constants/http.constants';
import {
    BadRequestException,
    UnauthorizedException,
} from "../../../common/helpers/response/http-exception";
import { AttachmentService } from '../services/attachment.service';

import {
  CreateWorkspaceData,
  User,
  Workspace,
  WorkspaceInvitation,
} from "../../workspace/dto/workspace.dto";

export class AttachmentController {
    private readonly attachmentService = new AttachmentService();

    create = catchAsync(async (req: Request, res: Response): Promise<void> => {
        const user = req.user as User | undefined;
        const taskId = Number(req.body.taskId);
        if (!user || !taskId || user.id === undefined) {
            throw new BadRequestException("User authentication and taskId are required");
        }
        const attachment = await this.attachmentService.create(taskId, user.id, req.file);
        generalResponse({
            req,
            res,
            message: 'Attachment uploaded',
            statusCode: HttpStatus.CREATED,
            data: attachment
        });
    });

    listByTask = catchAsync(async (req: Request, res: Response): Promise<void> => {
        const user = req.user as User | undefined;
        const taskId = Number(req.params.taskId);
        if (!user || !taskId || user.id === undefined) {
            throw new BadRequestException("User authentication and taskId are required");
        }
        const attachments = await this.attachmentService.listByTask(taskId, user.id);
        generalResponse({
            req,
            res,
            message: 'Attachments fetched',
            statusCode: HttpStatus.OK,
            data: attachments
        });
    });
}
