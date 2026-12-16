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
    const extValid = /\.(jpe?g|png|webp|pdf)$/i.test(file.originalname || '');
    if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !extValid) {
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
      if (
        err instanceof Error &&
        (err.message.includes('Multipart') || err.message.includes('Unexpected end of form'))
      ) {
        next(new AppError(400, 'Dữ liệu multipart/form-data không hợp lệ.'));
        return;
      }
      next(err);
      return;
    }

    const file = (req as any).file as { buffer?: Buffer; mimetype?: string } | undefined;
    if (file?.buffer && file.buffer.length >= 4) {
      const b = file.buffer;
      const isJpeg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
      const isPng = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
      const isPdf = b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46;
      const isWebp =
        b.length >= 12 &&
        b.subarray(0, 4).toString('ascii') === 'RIFF' &&
        b.subarray(8, 12).toString('ascii') === 'WEBP';

      if (!isJpeg && !isPng && !isPdf && !isWebp) {
        next(new AppError(400, 'Nội dung tệp tin không khớp với định dạng cho phép (magic bytes không hợp lệ).'));
        return;
      }
    }

    next();
  });
};
