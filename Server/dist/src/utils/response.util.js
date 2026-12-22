"use strict";
/**
 * @file response.util.ts
 * @description Hàm tiện ích định dạng phản hồi chuẩn Unified Envelope Response viết bằng TypeScript
 * @module utils/response
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendError = exports.sendPaginated = exports.sendSuccess = void 0;
const sendSuccess = (res, statusCode = 200, message = 'Thành công', data = null) => {
    const payload = {
        success: true,
        statusCode,
        message,
        data,
        timestamp: new Date().toISOString(),
    };
    return res.status(statusCode).json(payload);
};
exports.sendSuccess = sendSuccess;
const sendPaginated = (res, statusCode = 200, message = 'Lấy dữ liệu thành công', data = [], pagination = { page: 1, limit: 20, totalRecords: 0, totalPages: 0 }) => {
    const payload = {
        success: true,
        statusCode,
        message,
        data,
        pagination,
        timestamp: new Date().toISOString(),
    };
    return res.status(statusCode).json(payload);
};
exports.sendPaginated = sendPaginated;
const sendError = (res, statusCode = 500, errorCode = 'INTERNAL_ERROR', message = 'Lỗi hệ thống', errors = []) => {
    const payload = {
        success: false,
        statusCode,
        errorCode,
        message,
        errors,
        timestamp: new Date().toISOString(),
    };
    return res.status(statusCode).json(payload);
};
exports.sendError = sendError;
