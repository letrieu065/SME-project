/**
 * @file auth.middleware.ts
 * @description Middleware xác thực phiên làm việc người dùng qua JSON Web Token (JWT)
 * @module middleware/auth
 */

import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest, JwtUserPayload, Role } from '../types';
import { AppError } from '../utils/app-error.util';

/**
 * Middleware xác thực Access Token từ Header Authorization.
 */
export const authenticate = (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'Yêu cầu thiếu token xác thực hoặc sai định dạng Bearer.');
    }

    const accessToken = authHeader.split(' ')[1]?.trim();
    if (!accessToken) {
      throw new AppError(401, 'Access token không được để trống.');
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new AppError(500, 'Lỗi cấu hình máy chủ: thiếu JWT_SECRET.');
    }

    const decoded = jwt.verify(accessToken, jwtSecret);

    if (typeof decoded === 'string' || !decoded.sub) {
      throw new AppError(401, 'Nội dung token không hợp lệ.');
    }

    req.user = {
      sub: decoded.sub,
      email: decoded.email,
      maPB: decoded.maPB,
      roles: decoded.roles,
    } as JwtUserPayload;

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      next(new AppError(401, 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'));
      return;
    }

    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError(401, 'Token xác thực không hợp lệ hoặc đã bị chỉnh sửa.'));
      return;
    }

    next(error);
  }
};

/**
 * Middleware phân quyền (RBAC) dựa trên danh sách vai trò trong req.user.roles.
 * Luôn đặt SAU middleware `authenticate`.
 */
export const authorize = (...allowedRoles: Role[]) => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    const userRoles = req.user?.roles || [];

    const hasPermission = allowedRoles.some((role) => userRoles.includes(role));
    if (!hasPermission) {
      next(new AppError(403, 'Bạn không có quyền truy cập chức năng này.'));
      return;
    }

    next();
  };
};