"use strict";
/**
 * @file validate.middleware.ts
 * @description Middleware kiểm tra tính hợp lệ dữ liệu đầu vào và lọc Whitelist phòng chống Mass Assignment
 * @module middleware/validate
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateParams = exports.validateQuery = exports.validateBody = void 0;
const app_error_util_1 = require("../utils/app-error.util");
/**
 * Middleware xác thực dữ liệu Request Body theo schema và loại bỏ các trường không được phép (Whitelist).
 */
const validateBody = (validatorFn) => {
    return (req, _res, next) => {
        const result = validatorFn(req.body);
        if (!result.isValid) {
            next(new app_error_util_1.AppError(400, 'Dữ liệu đầu vào không hợp lệ.', result.errors));
            return;
        }
        if (result.sanitizedData !== undefined) {
            req.body = result.sanitizedData;
        }
        next();
    };
};
exports.validateBody = validateBody;
/**
 * Middleware xác thực các tham số truy vấn trên URL (Query Parameters).
 */
const validateQuery = (validatorFn) => {
    return (req, _res, next) => {
        const result = validatorFn(req.query);
        if (!result.isValid) {
            next(new app_error_util_1.AppError(400, 'Tham số truy vấn không hợp lệ.', result.errors));
            return;
        }
        if (result.sanitizedData !== undefined) {
            Object.defineProperty(req, 'query', {
                value: result.sanitizedData,
                writable: true,
                enumerable: true,
                configurable: true,
            });
        }
        next();
    };
};
exports.validateQuery = validateQuery;
/**
 * Middleware xác thực các tham số đường dẫn (Route Params - ví dụ: :id, :maNV).
 */
const validateParams = (validatorFn) => {
    return (req, _res, next) => {
        const result = validatorFn(req.params);
        if (!result.isValid) {
            next(new app_error_util_1.AppError(400, 'Tham số đường dẫn không hợp lệ.', result.errors));
            return;
        }
        if (result.sanitizedData) {
            Object.assign(req.params, result.sanitizedData);
        }
        next();
    };
};
exports.validateParams = validateParams;
