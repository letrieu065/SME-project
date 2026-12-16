/**
 * @file rbac.middleware.ts
 * @description Middleware phân quyền kiểm soát truy cập dựa trên vai trò (Role-Based Access Control) và phòng chống BOLA/IDOR
 * @module middleware/rbac
 */

import { Response, NextFunction, RequestHandler } from 'express';
import { AuthenticatedRequest, Role } from '../types';
import { AppError } from '../utils/app-error.util';

/**
 * Middleware kiểm tra quyền truy cập theo danh sách vai trò cho phép (RBAC Guard).
 */
export const authorize = (allowedRoles: Role[] = []): RequestHandler => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'Yêu cầu xác thực người dùng trước khi phân quyền.'));
      return;
    }

    const userRoles = Array.isArray(req.user.roles) ? req.user.roles : [];
    const hasPermission =
      allowedRoles.length > 0 && allowedRoles.some((role) => userRoles.includes(role));

    if (!hasPermission) {
      next(new AppError(403, 'Bạn không có quyền truy cập chức năng này.'));
      return;
    }

    next();
  };
};

/**
 * Middleware phòng chống lỗ hổng BOLA / IDOR (Broken Object Level Authorization).
 */
export const checkResourceOwnership = (
  extractTargetMaNVFn: (req: AuthenticatedRequest) => string
): RequestHandler => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'Yêu cầu xác thực người dùng.'));
      return;
    }

    const userRoles = req.user.roles || [];
    if (userRoles.includes('HR') || userRoles.includes('ADMIN')) {
      next();
      return;
    }

    const targetMaNV = extractTargetMaNVFn(req);
    if (targetMaNV !== req.user.sub) {
      next(new AppError(403, 'Bạn không có quyền truy cập tài nguyên của nhân viên khác.'));
      return;
    }

    next();
  };
};
