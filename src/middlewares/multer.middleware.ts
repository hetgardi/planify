/**
 * middlewares/multer.middleware.ts — File Upload Middleware
 *
 * Configures multer for file uploads with two storage backends:
 *   - local: saves to disk (for development)
 *   - s3: uploads to AWS S3 (for production)
 *
 * Controlled by FILE_STORAGE_DRIVER env var.
 *
 * Usage in routes:
 *   this.router.post(
 *     '/upload',
 *     authMiddleware,
 *     upload.single('file'),    // single file
 *     // upload.array('files', 5), // multiple files (max 5)
 *     this.controller.uploadFile
 *   );
 */

import multer = require("multer");
import path from 'path';
import type { Request } from 'express';
import { env } from '../config';

type FileFilterCallback = (error: Error | null, acceptFile: boolean) => void;

const localStorage = multer.diskStorage({
    destination: (_req: Request, _file: Express.Multer.File, cb: (error: Error | null, destination?: string) => void) => {
        cb(null, env.LOCAL_UPLOAD_DIR);
    },
    filename: (_req: Request, file: Express.Multer.File, cb: (error: Error | null, filename?: string) => void) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    },
});

// For S3 storage, install and use multer-s3:
// import multerS3 from 'multer-s3';
// import { S3Client } from '@aws-sdk/client-s3';

export const uploadTaskAttachment = multer({
    storage: localStorage,
    limits: { fileSize: env.MAX_UPLOAD_SIZE_MB * 1024 * 1024 },
    fileFilter: (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
        const allowedTypes = [
            'application/pdf',
            'image/jpeg',
            'image/png',
            'image/webp',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/csv'
        ];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type'), false);
        }
    },
});
