/**
 * @file app-error.util.ts
 * @description Lớp lỗi tùy chỉnh chuẩn hóa cho toàn bộ ứng dụng
 * @module utils/app-error
 */

import { FieldError } from '../types';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly errors?: FieldError[];

  constructor(
    statusCode: number,
    message: string,
    errors?: FieldError[],
    isOperational = true
  ) {
    super(message);

    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = isOperational;

    // Bắt buộc trong TypeScript khi kế thừa class Error gốc để `instanceof AppError` hoạt động đúng
    Object.setPrototypeOf(this, new.target.prototype);

    // Giữ stack trace sạch, loại bỏ chính constructor của AppError khỏi dấu vết lỗi
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  // Các hàm khởi tạo nhanh (tùy chọn dùng cho gọn code)
  static badRequest(message: string, errors?: FieldError[]): AppError {
    return new AppError(400, message, errors);
  }

  static unauthorized(message = 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.'): AppError {
    return new AppError(401, message);
  }

  static forbidden(message = 'Bạn không có quyền thực hiện hành động này.'): AppError {
    return new AppError(403, message);
  }

  static notFound(message = 'Không tìm thấy dữ liệu yêu cầu.'): AppError {
    return new AppError(404, message);
  }
}