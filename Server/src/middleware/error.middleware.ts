/**
 * @file error.middleware.ts
 * @description Middleware xử lý lỗi tập trung và chuẩn hóa phản hồi thất bại theo Unified Envelope Response
 * @module middleware/error
 */

import { Request, Response, NextFunction } from 'express';
import { AppError } from './../utils/app-error.util';

export const globalErrorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // 1. Lỗi nghiệp vụ do chủ động ném ra bằng AppError
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors && err.errors.length > 0 && { errors: err.errors }),
    });
    return;
  }

  // 2. Lỗi không lường trước (Bug code, sập DB...) -> Log ra server để debug
  console.error('[UNHANDLED ERROR]:', err);

  // Không trả chi tiết lỗi hệ thống ra ngoài ở môi trường production để tránh lộ thông tin
  const isProduction = process.env.NODE_ENV === 'production';

  res.status(500).json({
    success: false,
    message: isProduction
      ? 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.'
      : err.message || 'Internal Server Error',
    ...(!isProduction && { stack: err.stack }),
  });
};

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
  _next: NextFunction
): void => {
  const statusCode = err instanceof AppError ? err.statusCode : err?.statusCode || 500;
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
        : err?.message || 'Lỗi hệ thống',
    ...(Array.isArray(errors) && errors.length > 0 && { errors }),
    timestamp: new Date().toISOString(),
  });
};
