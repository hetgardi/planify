// import { ResultSetHeader, RowDataPacket } from 'mysql2';
// import { DatabaseExecutor, pool } from '../../../database/mysql';

// export interface Attachment {
//   id: number;
//   taskId: number;
//   uploadedBy: number;
//   uploaderName: string;
//   fileName: string;
//   fileUrl: string;
//   mimeType: string | null;
//   sizeBytes: number;
//   createdAt: Date;
// }

// type AttachmentRow = RowDataPacket & {
//   id: number;
//   task_id: number;
//   uploaded_by: number;
//   uploader_name: string;
//   file_name: string;
//   file_url: string;
//   mime_type: string | null;
//   size_bytes: number;
//   created_at: Date;
// };

// export class AttachmentRepository {
//   constructor(private readonly db: DatabaseExecutor = pool) {}

//   async create(input: {
//     taskId: number;
//     uploadedBy: number;
//     fileName: string;
//     fileUrl: string;
//     mimeType: string | null;
//     sizeBytes: number;
//   }): Promise<Attachment> {
//     const [result] = await this.db.execute<ResultSetHeader>(
//       `INSERT INTO attachments (task_id, uploaded_by, file_name, file_url, mime_type, size_bytes)
//        VALUES (:taskId, :uploadedBy, :fileName, :fileUrl, :mimeType, :sizeBytes)`,
//       input
//     );

//     const attachment = await this.findById(result.insertId);

//     if (!attachment) {
//       throw new Error('Attachment creation failed');
//     }

//     return attachment;
//   }

//   async findById(id: number): Promise<Attachment | null> {
//     const [rows] = await this.db.execute<AttachmentRow[]>(
//       `SELECT a.id, a.task_id, a.uploaded_by, u.name AS uploader_name, a.file_name,
//               a.file_url, a.mime_type, a.size_bytes, a.created_at
//        FROM attachments a
//        INNER JOIN users u ON u.id = a.uploaded_by
//        WHERE a.id = :id
//        LIMIT 1`,
//       { id }
//     );

//     return rows[0] ? this.toAttachment(rows[0]) : null;
//   }

//   async listByTask(taskId: number): Promise<Attachment[]> {
//     const [rows] = await this.db.execute<AttachmentRow[]>(
//       `SELECT a.id, a.task_id, a.uploaded_by, u.name AS uploader_name, a.file_name,
//               a.file_url, a.mime_type, a.size_bytes, a.created_at
//        FROM attachments a
//        INNER JOIN users u ON u.id = a.uploaded_by
//        WHERE a.task_id = :taskId
//        ORDER BY a.created_at DESC`,
//       { taskId }
//     );

//     return rows.map((row) => this.toAttachment(row));
//   }

//   private toAttachment(row: AttachmentRow): Attachment {
//     return {
//       id: row.id,
//       taskId: row.task_id,
//       uploadedBy: row.uploaded_by,
//       uploaderName: row.uploader_name,
//       fileName: row.file_name,
//       fileUrl: row.file_url,
//       mimeType: row.mime_type,
//       sizeBytes: row.size_bytes,
//       createdAt: row.created_at
//     };
//   }
// }
