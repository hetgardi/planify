"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttachmentService = void 0;
const http_exception_1 = require("../../../common/helpers/response/http-exception");
// import { emitTaskChanged } from '../../../realtime/socket';
// import { ActivityLogRepository } from '../../task/repository/activity-log.repository';
const tasks_service_1 = __importDefault(require("../../tasks/service/tasks.service"));
const attachment_repository_1 = require("../repository/attachment.repository");
class AttachmentService {
    constructor() {
        this.attachmentRepository = new attachment_repository_1.AttachmentRepository();
        this.taskService = new tasks_service_1.default();
    }
    // private readonly activityLogRepository = new ActivityLogRepository();
    create(taskId, userId, file) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!file) {
                throw new http_exception_1.NotFoundException('Please upload a supported file');
            }
            // const details = await this.taskService.getDetails(taskId, userId);
            const attachment = yield this.attachmentRepository.create({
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
        });
    }
    listByTask(taskId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            // await this.taskService.getDetails(taskId, userId);
            return this.attachmentRepository.listByTask(taskId);
        });
    }
}
exports.AttachmentService = AttachmentService;
