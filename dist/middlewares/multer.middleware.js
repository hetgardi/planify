"use strict";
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadTaskAttachment = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const config_1 = require("../config");
const localStorage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, config_1.env.LOCAL_UPLOAD_DIR);
    },
    filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path_1.default.extname(file.originalname));
    },
});
// For S3 storage, install and use multer-s3:
// import multerS3 from 'multer-s3';
// import { S3Client } from '@aws-sdk/client-s3';
exports.uploadTaskAttachment = (0, multer_1.default)({
    storage: localStorage,
    limits: { fileSize: config_1.env.MAX_UPLOAD_SIZE_MB * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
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
        }
        else {
            cb(new Error('Invalid file type'));
        }
    },
});
