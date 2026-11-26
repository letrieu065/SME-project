/**
 * @file upload.middleware.ts
 * @description Middleware tiếp nhận và xử lý tải lên tệp tin minh chứng (Ảnh khám bệnh, đơn thuốc) dạng multipart/form-data
 * @module middleware/upload
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';

/**
 * Middleware cấu hình tiếp nhận tệp tin đính kèm cho đơn từ (Multer middleware).
 *
 * Bản chất kiến trúc:
 * - Khắc phục lỗi Major #05: Cho phép nộp ảnh minh chứng giấy khám bác sĩ đối với đơn NGHI_OM.
 * - Kiểm tra định dạng tệp tin cho phép: JPEG, PNG, WEBP, PDF.
 * - Giới hạn kích thước tệp tin tối đa: 5MB để tránh quá tải dung lượng lưu trữ và RAM server.
 * - Lưu tệp tin tạm thời vào thư mục uploads/ hoặc buffer trong bộ nhớ trước khi xử lý.
 *
 * @param req - AuthenticatedRequest (chứa file)
 * @param res - Express Response object
 * @param next - Express NextFunction callback
 * @returns void
 */
export const uploadProofFile = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  // TODO: Cấu hình multer storage (diskStorage hoặc memoryStorage)
  // TODO: Cấu hình fileFilter để lọc mime-type hợp lệ: image/jpeg, image/png, image/webp, application/pdf
  // TODO: Thiết lập limits: { fileSize: 5 * 1024 * 1024 } (5MB)
  // TODO: Tiếp nhận single file với field name 'fileMinhChung'
  // TODO: Bắt các ngoại lệ MulterError (vượt quá dung lượng, sai field) và trả về HTTP 400 Bad Request
  // TODO: Gán thông tin file vào req.file và gọi next()
  throw new Error('Method not implemented.');
};
