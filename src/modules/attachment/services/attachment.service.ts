import {
    BadRequestException,
    ConflictException,
    NotFoundException,
} from "../../../common/helpers/response/http-exception";
// import { emitTaskChanged } from '../../../realtime/socket';
// import { ActivityLogRepository } from '../../task/repository/activity-log.repository';
import TaskService from '../../tasks/service/tasks.service';
import { Attachment, AttachmentRepository } from '../repository/attachment.repository';

export class AttachmentService {
    private readonly attachmentRepository = new AttachmentRepository();

    private readonly taskService = new TaskService();

    // private readonly activityLogRepository = new ActivityLogRepository();

    async create(taskId: number, userId: number, file: Express.Multer.File | undefined): Promise<Attachment> {
        if (!file) {
            throw new NotFoundException('Please upload a supported file');
        }

        // const details = await this.taskService.getDetails(taskId, userId);
        const attachment = await this.attachmentRepository.create({
            taskId,
            uploadedBy: userId,
            fileName: file.originalname,
            fileUrl: file.path,
            mimeType: file.mimetype,
            sizeBytes: file.size,
        });

        // await this.activityLogRepository.create({
        //     taskId,
        //     userId,
        //     action: 'ATTACHMENT_ADDED',
        //     newValue: {
        //         attachmentId: attachment.id,
        //         fileName: attachment.fileName
        //     }
        // });

        // emitTaskChanged(details.task);
        return attachment;
    }

    async listByTask(taskId: number, userId: number): Promise<Attachment[]> {
        // await this.taskService.getDetails(taskId, userId);
        return this.attachmentRepository.listByTask(taskId);
    }
}
