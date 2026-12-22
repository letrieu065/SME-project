"use strict";
/**
 * @file rbac.middleware.ts
 * @description Middleware phân quyền kiểm soát truy cập dựa trên vai trò (Role-Based Access Control) và phòng chống BOLA/IDOR
 * @module middleware/rbac
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkResourceOwnership = exports.authorize = void 0;
const app_error_util_1 = require("../utils/app-error.util");
/**
 * Middleware kiểm tra quyền truy cập theo danh sách vai trò cho phép (RBAC Guard).
 */
const authorize = (allowedRoles = []) => {
    return (req, _res, next) => {
        if (!req.user) {
            next(new app_error_util_1.AppError(401, 'Yêu cầu xác thực người dùng trước khi phân quyền.'));
            return;
        }
        const userRoles = Array.isArray(req.user.roles) ? req.user.roles : [];
        const hasPermission = allowedRoles.length > 0 && allowedRoles.some((role) => userRoles.includes(role));
        if (!hasPermission) {
            next(new app_error_util_1.AppError(403, 'Bạn không có quyền truy cập chức năng này.'));
            return;
        }
        next();
    };
};
exports.authorize = authorize;
/**
 * Middleware phòng chống lỗ hổng BOLA / IDOR (Broken Object Level Authorization).
 */
const checkResourceOwnership = (extractTargetMaNVFn) => {
    return (req, _res, next) => {
        if (!req.user) {
            next(new app_error_util_1.AppError(401, 'Yêu cầu xác thực người dùng.'));
            return;
        }
        const userRoles = req.user.roles || [];
        if (userRoles.includes('HR') || userRoles.includes('ADMIN')) {
            next();
            return;
        }
        const targetMaNV = extractTargetMaNVFn(req);
        if (targetMaNV !== req.user.sub) {
            next(new app_error_util_1.AppError(403, 'Bạn không có quyền truy cập tài nguyên của nhân viên khác.'));
            return;
        }
        next();
    };
};
exports.checkResourceOwnership = checkResourceOwnership;
