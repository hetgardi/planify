
import connectionPool from "../../../database/mysql/client";
import { ResultSetHeader, RowDataPacket, PoolConnection } from "mysql2/promise";

import {
  BadRequestException,
  NotFoundException,
} from "../../../common/helpers/response/http-exception";


// fields for attachments table - 
// id,workspace_id,task_id,file_name,mime_type,file_size,storage key,uploaded_by,created_at


export interface Attachment {
  id: number;
  workspaceId: number;
  taskId: number;
  fileName: string;
  mimeType: string | null;
  fileSize: number;
  storageKey: string;
  uploadedBy: number;
  createdAt: Date;
}

type AttachmentRow = RowDataPacket & {
  id: number;
  workspace_id: number;
  task_id: number;
  file_name: string;
  mime_type: string | null;
  file_size_bytes: number;
  file_url: string;
  uploaded_by: number;
  uploader_name?: string;
  created_at: Date;
};

export class AttachmentRepository {
  // fields for attachments table - 
  // id,workspace_id,task_id,file_name,mime_type,file_size,storage key,uploaded_by,created_at

  async create(input: {
    taskId: number;
    uploadedBy: number;
    fileName: string;
    fileUrl: string;
    mimeType: string | null;
    sizeBytes: number;
  }): Promise<Attachment> {
    const query = `insert into task_attachments (task_id, uploaded_by, file_name, file_url, file_size_bytes, mime_type) values (?, ?, ?, ?, ?, ?)`;  
    
    const [result] = await connectionPool.execute<ResultSetHeader>(
      query,
      [
        input.taskId,
        input.uploadedBy,
        input.fileName,
        input.fileUrl,
        input.sizeBytes,
        input.mimeType,
      ]
    );

    const attachment = await this.findById(result.insertId);

    if (!attachment) {
      throw new NotFoundException('Attachment not found after creation');
    }

    return attachment;
  }

  async findById(id: number): Promise<Attachment | null> {
    const [rows] = await connectionPool.execute<AttachmentRow[]>(
      `SELECT a.id, a.workspace_id, a.task_id, a.uploaded_by, CONCAT(u.first_name, ' ', u.last_name) AS uploader_name, a.file_name,
              a.file_url, a.mime_type, a.file_size_bytes, a.created_at
       FROM task_attachments a
       INNER JOIN users u ON u.id = a.uploaded_by
       WHERE a.id = ?
       LIMIT 1`,
      [id]
    );

    return rows[0] ? this.toAttachment(rows[0]) : null;
  }

  async listByTask(taskId: number): Promise<Attachment[]> {
    const [rows] = await connectionPool .execute<AttachmentRow[]>(
      `SELECT a.id, a.workspace_id, a.task_id, a.uploaded_by, CONCAT(u.first_name, ' ', u.last_name) AS uploader_name, a.file_name,
              a.file_url, a.mime_type, a.file_size_bytes, a.created_at
       FROM task_attachments a
       INNER JOIN users u ON u.id = a.uploaded_by
       WHERE a.task_id = ?
       ORDER BY a.created_at DESC`,
      [taskId]
    );

    return rows.map((row) => this.toAttachment(row));
  }

  private toAttachment(row: AttachmentRow): Attachment {
    return {
      id: row.id,
      workspaceId: row.workspace_id,
      taskId: row.task_id,
      fileName: row.file_name,
      mimeType: row.mime_type,
      fileSize: row.file_size_bytes,
      storageKey: row.file_url,
      uploadedBy: row.uploaded_by,
      createdAt: row.created_at,
    };
  }
}
