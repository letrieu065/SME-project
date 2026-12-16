/**
 * @file error.middleware.ts
 * @description Middleware xử lý lỗi tập trung và chuẩn hóa phản hồi thất bại theo Unified Envelope Response
 * @module middleware/error
 */

import { Request, Response, NextFunction } from 'express';
import { AppError } from './../utils/app-error.util';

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
  _res: Response,
  next: NextFunction
): void => {
  next(new AppError(404, `Không tìm thấy tài nguyên yêu cầu: ${req.method} ${req.originalUrl}`));
};

const getErrorCodeByStatus = (statusCode: number): string => {
  switch (statusCode) {
    case 400:
      return 'BAD_REQUEST';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 409:
      return 'CONFLICT';
    case 422:
      return 'UNPROCESSABLE_ENTITY';
    default:
      return 'INTERNAL_ERROR';
  }
};

/**
 * Middleware bắt lỗi tập trung toàn hệ thống (Global Error Handler).
 */
export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (res.headersSent) {
    next(err);
    return;
  }

  let statusCode = err instanceof AppError ? err.statusCode : err?.statusCode || 500;
  let message = err?.message || 'Lỗi hệ thống';

  if (!(err instanceof AppError)) {
    if (err?.code === 'P2002') {
      statusCode = 409;
      message = 'Dữ liệu đã tồn tại trong hệ thống (trùng khóa duy nhất).';
    } else if (err?.code === 'P2025') {
      statusCode = 404;
      message = 'Không tìm thấy bản ghi yêu cầu.';
    } else if (err?.code === 'P2003' || err?.code === 'P2000') {
      statusCode = 400;
      message = 'Dữ liệu tham chiếu hoặc độ dài trường không hợp lệ.';
    } else if (err?.name === 'MulterError') {
      statusCode = 400;
      message = `Lỗi tải lên tệp tin: ${err.message || 'Không hợp lệ'}`;
    } else if (typeof err?.message === 'string' && err.message.toLowerCase().includes('cors')) {
      statusCode = 403;
    }
  }

  const errorCode = err?.errorCode || getErrorCodeByStatus(statusCode);
  const errors = err?.errors;
  const isProduction = process.env.NODE_ENV === 'production';

  if (statusCode >= 500) {
    console.error('[UNHANDLED ERROR]:', err);
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    errorCode,
    message:
      statusCode >= 500 && isProduction
        ? 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.'
        : message,
    ...(Array.isArray(errors) && errors.length > 0 && { errors }),
    timestamp: new Date().toISOString(),
  });
};
