"use strict";
/**
 * @file error.middleware.ts
 * @description Middleware xử lý lỗi tập trung và chuẩn hóa phản hồi thất bại theo Unified Envelope Response
 * @module middleware/error
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = exports.notFoundHandler = void 0;
const app_error_util_1 = require("./../utils/app-error.util");
/**
 * Middleware bắt lỗi 404 Route Not Found khi yêu cầu không khớp với bất kỳ endpoint nào.
 *
 * @param req - Express Request object
 * @param res - Express Response object
 * @param next - Express NextFunction callback
 * @returns void
 */
const notFoundHandler = (req, _res, next) => {
    next(new app_error_util_1.AppError(404, `Không tìm thấy tài nguyên yêu cầu: ${req.method} ${req.originalUrl}`));
};
exports.notFoundHandler = notFoundHandler;
const getErrorCodeByStatus = (statusCode) => {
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
const errorHandler = (err, _req, res, next) => {
    if (res.headersSent) {
        next(err);
        return;
    }
    let statusCode = err instanceof app_error_util_1.AppError ? err.statusCode : err?.statusCode || 500;
    let message = err?.message || 'Lỗi hệ thống';
    if (!(err instanceof app_error_util_1.AppError)) {
        if (err?.code === 'P2002') {
            statusCode = 409;
            message = 'Dữ liệu đã tồn tại trong hệ thống (trùng khóa duy nhất).';
        }
        else if (err?.code === 'P2025') {
            statusCode = 404;
            message = 'Không tìm thấy bản ghi yêu cầu.';
        }
        else if (err?.code === 'P2003' || err?.code === 'P2000') {
            statusCode = 400;
            message = 'Dữ liệu tham chiếu hoặc độ dài trường không hợp lệ.';
        }
        else if (err?.name === 'MulterError') {
            statusCode = 400;
            message = `Lỗi tải lên tệp tin: ${err.message || 'Không hợp lệ'}`;
        }
        else if (typeof err?.message === 'string' && err.message.toLowerCase().includes('cors')) {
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
        message: statusCode >= 500 && isProduction
            ? 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.'
            : message,
        ...(Array.isArray(errors) && errors.length > 0 && { errors }),
        timestamp: new Date().toISOString(),
    });
};
exports.errorHandler = errorHandler;
