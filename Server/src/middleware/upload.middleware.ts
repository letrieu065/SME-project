/**
 * @file upload.middleware.ts
 * @description Middleware tiếp nhận và xử lý tải lên tệp tin minh chứng (Ảnh khám bệnh, đơn thuốc) dạng multipart/form-data
 * @module middleware/upload
 */

import { NextFunction, Request, Response } from 'express';
import multer, { FileFilterCallback } from 'multer';
import { AppError } from '../utils/app-error.util';

export const PROOF_FILE_FIELD = 'fileMinhChung';
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

type ProofFile = Pick<Express.Multer.File, 'originalname' | 'mimetype' | 'size' | 'buffer'>;

export const validateProofFile = (file: ProofFile): string | undefined => {
  const extension = (file.originalname || '').split('.').pop()?.toLowerCase();
  const expectedMimeByExtension: Record<string, string[]> = {
    jpg: ['image/jpeg'],
    jpeg: ['image/jpeg'],
    png: ['image/png'],
    webp: ['image/webp'],
    pdf: ['application/pdf'],
  };
  const extensionValid = extension !== undefined && extension in expectedMimeByExtension;
  const mimeMatchesExtension = extensionValid && expectedMimeByExtension[extension].includes(file.mimetype);
  if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !mimeMatchesExtension) {
    return 'Định dạng tệp không hợp lệ. Chỉ chấp nhận JPEG, PNG, WEBP hoặc PDF.';
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'Kích thước tệp tin vượt quá giới hạn tối đa 5MB.';
  }
  return undefined;
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
  fileFilter: (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    const validationError = validateProofFile(file);
    if (validationError) {
      cb(new AppError(400, validationError));
      return;
    }
    cb(null, true);
  },
}).single(PROOF_FILE_FIELD);

/**
 * Middleware cấu hình tiếp nhận tệp tin đính kèm cho đơn từ (Multer middleware).
 */
export const uploadProofFile = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  upload(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      const multerErr = err as multer.MulterError;
      if (multerErr.code === 'LIMIT_FILE_SIZE') {
        next(new AppError(400, 'Kích thước tệp tin vượt quá giới hạn tối đa 5MB.'));
        return;
      }
      if (multerErr.code === 'LIMIT_UNEXPECTED_FILE') {
        next(new AppError(400, `Tên trường tệp không hợp lệ. Hãy dùng '${PROOF_FILE_FIELD}'.`));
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

    const file = req.file as Express.Multer.File | undefined;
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
