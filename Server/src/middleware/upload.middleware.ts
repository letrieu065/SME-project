/**
 * @file upload.middleware.ts
 * @description Middleware tiếp nhận và xử lý tải lên tệp tin minh chứng (Ảnh khám bệnh, đơn thuốc) dạng multipart/form-data
 * @module middleware/upload
 */

import { Response, NextFunction } from 'express';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const multer = require('multer');
import { AuthenticatedRequest } from '../types';
import { AppError } from '../utils/app-error.util';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
  fileFilter: (_req: any, file: any, cb: any) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new AppError(400, 'Định dạng tệp không hợp lệ. Chỉ chấp nhận JPEG, PNG, WEBP hoặc PDF.'));
      return;
    }
    cb(null, true);
  },
}).single('fileMinhChung');

/**
 * Middleware cấu hình tiếp nhận tệp tin đính kèm cho đơn từ (Multer middleware).
 */
export const uploadProofFile = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  upload(req, res, (err: unknown) => {
    if (err && typeof err === 'object' && 'name' in err && (err as any).name === 'MulterError') {
      const multerErr = err as { code?: string; message?: string };
      if (multerErr.code === 'LIMIT_FILE_SIZE') {
        next(new AppError(400, 'Kích thước tệp tin vượt quá giới hạn tối đa 5MB.'));
        return;
      }
      next(new AppError(400, `Lỗi tải lên tệp tin: ${multerErr.message ?? 'Không hợp lệ'}`));
      return;
    }

    if (err) {
      next(err);
      return;
    }

    next();
  });
};
