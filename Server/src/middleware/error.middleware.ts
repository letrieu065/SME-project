/**
 * @file error.middleware.ts
 * @description Middleware xử lý lỗi tập trung và chuẩn hóa phản hồi thất bại theo Unified Envelope Response
 * @module middleware/error
 */

import { Request, Response, NextFunction } from 'express';

/**
 * Middleware bắt lỗi 404 Route Not Found khi yêu cầu không khớp với bất kỳ endpoint nào.
 *
 * @param req - Express Request object
 * @param res - Express Response object
 * @param next - Express NextFunction callback
 * @returns void
 */
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // TODO: Tạo đối tượng lỗi 404 kèm thông báo: "Không tìm thấy tài nguyên yêu cầu: [METHOD] [URL]"
  // TODO: Chuyển tiếp lỗi qua next(error) để errorHandler tập trung xử lý
  throw new Error('Method not implemented.');
};

/**
 * Middleware bắt lỗi tập trung toàn hệ thống (Global Error Handler).
 *
 * Bản chất kiến trúc:
 * - Chuẩn hóa toàn bộ lỗi ném ra từ Controller/Service thành cấu trúc Envelope JSON.
 * - Phân loại mã lỗi chuẩn HTTP: 400, 401, 403, 404, 409, 422, 500.
 *
 * @param err - Đối tượng lỗi bắt được
 * @param req - Express Request object
 * @param res - Express Response object
 * @param next - Express NextFunction callback
 * @returns void
 */
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // TODO: Xác định mã statusCode từ err.statusCode hoặc mặc định 500
  // TODO: Xác định errorCode tương ứng (ví dụ: GPS_OUT_OF_BOUNDS, PERIOD_LOCKED, UNAUTHORIZED)
  // TODO: Bóc tách mảng chi tiết lỗi err.errors nếu có (validation errors)
  // TODO: Ghi log lỗi ra hệ thống (Audit log / Winston logger) phục vụ điều tra sự cố
  // TODO: Đóng gói phản hồi thất bại theo chuẩn Envelope Error Response và gửi về cho client
  throw new Error('Method not implemented.');
};
