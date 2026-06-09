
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
  size_bytes: number;
  file_url: string;
  uploaded_by: number;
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
    const query = `insert into attachments (workspace_id, task_id, file_name, mime_type, file_size, storage_key, uploaded_by) values ((select workspace_id from tasks where id = ?), ?, ?, ?, ?, ?, ?)`;  
    
    const [result] = await connectionPool.execute<ResultSetHeader>(
      query,
      [
        input.taskId,
        input.taskId,
        input.fileName,
        input.mimeType,
        input.sizeBytes,
        input.fileUrl,
        input.uploadedBy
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
      `SELECT a.id, a.workspace_id, a.task_id, a.uploaded_by, u.name AS uploader_name, a.file_name,
              a.file_url, a.mime_type, a.size_bytes, a.created_at
       FROM attachments a
       INNER JOIN users u ON u.id = a.uploaded_by
       WHERE a.id = ?
       LIMIT 1`,
      [id]
    );

    return rows[0] ? this.toAttachment(rows[0]) : null;
  }

  async listByTask(taskId: number): Promise<Attachment[]> {
    const [rows] = await connectionPool .execute<AttachmentRow[]>(
      `SELECT a.id, a.workspace_id, a.task_id, a.uploaded_by, u.name AS uploader_name, a.file_name,
              a.file_url, a.mime_type, a.size_bytes, a.created_at
       FROM attachments a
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
      fileSize: row.size_bytes,
      storageKey: row.file_url,
      uploadedBy: row.uploaded_by,
      createdAt: row.created_at,
    };
  }
}
