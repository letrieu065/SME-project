"use strict";
/**
 * @file auth.middleware.ts
 * @description Middleware xác thực phiên làm việc người dùng qua JSON Web Token (JWT)
 * @module middleware/auth
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const app_error_util_1 = require("../utils/app-error.util");
const prisma_1 = require("../config/prisma");
/**
 * Middleware xác thực Access Token từ Header Authorization.
 */
const authenticate = async (req, _res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const match = authHeader?.match(/^Bearer\s+(.+)$/i);
        if (!match || !match[1]?.trim()) {
            throw new app_error_util_1.AppError(401, 'Yêu cầu thiếu token xác thực hoặc sai định dạng Bearer.');
        }
        const accessToken = match[1].trim();
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            throw new app_error_util_1.AppError(500, 'Lỗi cấu hình máy chủ: thiếu JWT_SECRET.');
        }
        const decoded = jsonwebtoken_1.default.verify(accessToken, jwtSecret);
        if (typeof decoded === 'string' ||
            typeof decoded.sub !== 'string' ||
            !Array.isArray(decoded.roles) ||
            typeof decoded.tokenVersion !== 'number') {
            throw new app_error_util_1.AppError(401, 'Nội dung token không hợp lệ.');
        }
        const nhanVien = await prisma_1.prisma.nhanVien.findUnique({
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
            throw new app_error_util_1.AppError(401, 'Tài khoản không tồn tại hoặc đã bị thu hồi.');
        }
        if (nhanVien.taiKhoan.trangThai === 'BI_KHOA') {
            throw new app_error_util_1.AppError(403, 'Tài khoản đã bị khóa.');
        }
        if (nhanVien.taiKhoan.tokenVersion !== decoded.tokenVersion) {
            throw new app_error_util_1.AppError(401, 'Phiên đăng nhập đã bị thu hồi. Vui lòng đăng nhập lại.');
        }
        if (nhanVien.trangThai === 'DA_NGHI_VIEC') {
            throw new app_error_util_1.AppError(403, 'Tài khoản không còn hiệu lực do nhân viên đã nghỉ việc.');
        }
        req.user = {
            sub: decoded.sub,
            email: decoded.email,
            maPB: decoded.maPB,
            roles: [nhanVien.vaiTro],
            tokenVersion: nhanVien.taiKhoan.tokenVersion,
        };
        next();
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            next(new app_error_util_1.AppError(401, 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'));
            return;
        }
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            next(new app_error_util_1.AppError(401, 'Token xác thực không hợp lệ hoặc đã bị chỉnh sửa.'));
            return;
        }
        next(error);
    }
};
exports.authenticate = authenticate;
