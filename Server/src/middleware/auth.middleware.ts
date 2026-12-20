/**
 * @file auth.middleware.ts
 * @description Middleware xác thực phiên làm việc người dùng qua JSON Web Token (JWT)
 * @module middleware/auth
 */

import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest, JwtUserPayload } from '../types';
import { AppError } from '../utils/app-error.util';
import { prisma } from '../config/prisma';

/**
 * Middleware xác thực Access Token từ Header Authorization.
 */
export const authenticate = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const match = authHeader?.match(/^Bearer\s+(.+)$/i);

    if (!match || !match[1]?.trim()) {
      throw new AppError(401, 'Yêu cầu thiếu token xác thực hoặc sai định dạng Bearer.');
    }

    const accessToken = match[1].trim();

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new AppError(500, 'Lỗi cấu hình máy chủ: thiếu JWT_SECRET.');
    }

    const decoded = jwt.verify(accessToken, jwtSecret);

    if (
      typeof decoded === 'string' ||
      typeof decoded.sub !== 'string' ||
      !Array.isArray(decoded.roles) ||
      typeof decoded.tokenVersion !== 'number'
    ) {
      throw new AppError(401, 'Nội dung token không hợp lệ.');
    }

    const nhanVien = await prisma.nhanVien.findUnique({
      where: { maNV: decoded.sub },
      select: {
        trangThai: true,
        vaiTro: true,
        taiKhoan: {
          select: { trangThai: true, tokenVersion: true },
        },
      },
    });

    if (!nhanVien || !nhanVien.taiKhoan) {
      throw new AppError(401, 'Tài khoản không tồn tại hoặc đã bị thu hồi.');
    }

    if (nhanVien.taiKhoan.trangThai === 'BI_KHOA') {
      throw new AppError(403, 'Tài khoản đã bị khóa.');
    }

    if (nhanVien.taiKhoan.tokenVersion !== decoded.tokenVersion) {
      throw new AppError(401, 'Phiên đăng nhập đã bị thu hồi. Vui lòng đăng nhập lại.');
    }

    if (nhanVien.trangThai === 'DA_NGHI_VIEC') {
      throw new AppError(403, 'Tài khoản không còn hiệu lực do nhân viên đã nghỉ việc.');
    }

    req.user = {
      sub: decoded.sub,
      email: decoded.email,
      maPB: decoded.maPB,
      roles: [nhanVien.vaiTro],
      tokenVersion: nhanVien.taiKhoan.tokenVersion,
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
