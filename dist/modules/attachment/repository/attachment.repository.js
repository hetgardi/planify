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
exports.AttachmentRepository = void 0;
const client_1 = __importDefault(require("../../../database/mysql/client"));
const http_exception_1 = require("../../../common/helpers/response/http-exception");
class AttachmentRepository {
    // fields for attachments table - 
    // id,workspace_id,task_id,file_name,mime_type,file_size,storage key,uploaded_by,created_at
    create(input) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `insert into attachments (workspace_id, task_id, file_name, mime_type, file_size, storage_key, uploaded_by) values ((select workspace_id from tasks where id = ?), ?, ?, ?, ?, ?, ?)`;
            const [result] = yield client_1.default.execute(query, [
                input.taskId,
                input.taskId,
                input.fileName,
                input.mimeType,
                input.sizeBytes,
                input.fileUrl,
                input.uploadedBy
            ]);
            const attachment = yield this.findById(result.insertId);
            if (!attachment) {
                throw new http_exception_1.NotFoundException('Attachment not found after creation');
            }
            return attachment;
        });
    }
    findById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const [rows] = yield client_1.default.execute(`SELECT a.id, a.workspace_id, a.task_id, a.uploaded_by, u.name AS uploader_name, a.file_name,
              a.file_url, a.mime_type, a.size_bytes, a.created_at
       FROM attachments a
       INNER JOIN users u ON u.id = a.uploaded_by
       WHERE a.id = ?
       LIMIT 1`, [id]);
            return rows[0] ? this.toAttachment(rows[0]) : null;
        });
    }
    listByTask(taskId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [rows] = yield client_1.default.execute(`SELECT a.id, a.workspace_id, a.task_id, a.uploaded_by, u.name AS uploader_name, a.file_name,
              a.file_url, a.mime_type, a.size_bytes, a.created_at
       FROM attachments a
       INNER JOIN users u ON u.id = a.uploaded_by
       WHERE a.task_id = ?
       ORDER BY a.created_at DESC`, [taskId]);
            return rows.map((row) => this.toAttachment(row));
        });
    }
    toAttachment(row) {
        return {
            id: row.id,
            workspaceId: row.workspace_id,
            taskId: row.task_id,
            fileName: row.file_name,
            mimeType: row.mime_type,
            fileSize: row.size_bytes,
            storageKey: row.file_url,
            uploadedBy: row.uploaded_by,
            createdAt: row.created_at,
        };
    }
}
exports.AttachmentRepository = AttachmentRepository;
