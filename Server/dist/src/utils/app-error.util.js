"use strict";
/**
 * @file app-error.util.ts
 * @description Lớp lỗi tùy chỉnh chuẩn hóa cho toàn bộ ứng dụng
 * @module utils/app-error
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
class AppError extends Error {
    statusCode;
    isOperational;
    errors;
    constructor(statusCode, message, errors, isOperational = true) {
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
    static badRequest(message, errors) {
        return new AppError(400, message, errors);
    }
    static unauthorized(message = 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.') {
        return new AppError(401, message);
    }
    static forbidden(message = 'Bạn không có quyền thực hiện hành động này.') {
        return new AppError(403, message);
    }
    static notFound(message = 'Không tìm thấy dữ liệu yêu cầu.') {
        return new AppError(404, message);
    }
}
exports.AppError = AppError;
