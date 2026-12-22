"use strict";
/**
 * @file user.service.ts
 * @description Tầng nghiệp vụ quản lý tài khoản người dùng và mở khóa/khóa truy cập
 * @module features/user/service
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPasswordByAdmin = exports.updateUserStatus = exports.getAllUsers = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma_1 = __importDefault(require("../../config/prisma"));
const app_error_util_1 = require("../../utils/app-error.util");
const BCRYPT_SALT_ROUNDS = Number(process.env.SALT_ROUNDS) || 10;
const VALID_ACCOUNT_STATUSES = ['HOAT_DONG', 'BI_KHOA'];
const toUserAccountResponse = (record) => ({
    maNV: record.maNV,
    email: record.nhanVien?.mail ?? '',
    tenNV: record.nhanVien?.ten,
    maPB: record.nhanVien?.maPB,
    trangThai: record.trangThai,
    soLanDangNhapSai: record.soLanDangNhapSai,
    roles: record.nhanVien?.vaiTro ? [record.nhanVien.vaiTro] : [],
});
const getAllUsers = async (query) => {
    const where = {};
    if (typeof query?.trangThai === 'string' &&
        VALID_ACCOUNT_STATUSES.includes(query.trangThai.trim())) {
        where.trangThai = query.trangThai.trim();
    }
    const nhanVienWhere = {};
    if (typeof query?.maPB === 'string' && query.maPB.trim().length > 0) {
        nhanVienWhere.maPB = query.maPB.trim();
    }
    if (typeof query?.keyword === 'string' && query.keyword.trim().length > 0) {
        const keyword = query.keyword.trim();
        where.OR = [
            { maNV: { contains: keyword, mode: 'insensitive' } },
            { nhanVien: { ten: { contains: keyword, mode: 'insensitive' } } },
            { nhanVien: { mail: { contains: keyword, mode: 'insensitive' } } },
        ];
    }
    if (Object.keys(nhanVienWhere).length > 0) {
        where.nhanVien = nhanVienWhere;
    }
    const page = Math.max(1, Number(query?.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query?.limit) || 50));
    const skip = (page - 1) * limit;
    const accounts = await prisma_1.default.taiKhoan.findMany({
        where,
        include: {
            nhanVien: {
                select: {
                    ten: true,
                    mail: true,
                    maPB: true,
                },
            },
        },
        orderBy: { maNV: 'asc' },
        skip,
        take: limit,
    });
    return accounts.map(toUserAccountResponse);
};
exports.getAllUsers = getAllUsers;
const updateUserStatus = async (userId, status, currentUser) => {
    if (currentUser?.sub === userId) {
        throw new app_error_util_1.AppError(400, 'Không thể tự khóa hoặc thay đổi trạng thái tài khoản của chính mình');
    }
    const existing = await prisma_1.default.taiKhoan.findUnique({
        where: { maNV: userId },
        include: {
            nhanVien: {
                select: { vaiTro: true },
            },
        },
    });
    if (!existing) {
        throw new app_error_util_1.AppError(404, 'Không tìm thấy tài khoản nhân viên');
    }
    const targetRole = existing.nhanVien.vaiTro;
    if ((targetRole === 'ADMIN' || targetRole === 'ACCOUNTANT') && !currentUser?.roles.includes('ADMIN')) {
        throw new app_error_util_1.AppError(403, 'Chỉ ADMIN mới có quyền khóa hoặc mở khóa tài khoản ADMIN/ACCOUNTANT');
    }
    const updated = await prisma_1.default.taiKhoan.update({
        where: { maNV: userId },
        data: {
            trangThai: status,
            ...(status === 'HOAT_DONG' && { soLanDangNhapSai: 0 }),
        },
        include: {
            nhanVien: {
                select: {
                    ten: true,
                    mail: true,
                    maPB: true,
                },
            },
        },
    });
    return toUserAccountResponse(updated);
};
exports.updateUserStatus = updateUserStatus;
const resetPasswordByAdmin = async (userId, currentUser) => {
    const existing = await prisma_1.default.taiKhoan.findUnique({
        where: { maNV: userId },
        include: {
            nhanVien: {
                select: { cccd: true, vaiTro: true },
            },
        },
    });
    if (!existing) {
        throw new app_error_util_1.AppError(404, 'Không tìm thấy tài khoản nhân viên');
    }
    const targetRole = existing.nhanVien.vaiTro;
    if ((targetRole === 'ADMIN' || targetRole === 'ACCOUNTANT') && !currentUser?.roles.includes('ADMIN')) {
        throw new app_error_util_1.AppError(403, 'Chỉ ADMIN mới có quyền đặt lại mật khẩu tài khoản ADMIN/ACCOUNTANT');
    }
    const defaultPassword = existing.nhanVien.cccd;
    const hashedPassword = await bcrypt_1.default.hash(defaultPassword, BCRYPT_SALT_ROUNDS);
    await prisma_1.default.taiKhoan.update({
        where: { maNV: userId },
        data: {
            password: hashedPassword,
            trangThai: 'HOAT_DONG',
            soLanDangNhapSai: 0,
            maOTP: null,
            thoiGianHetHanOTP: null,
        },
    });
    return {
        message: `Đã đặt lại mật khẩu mặc định và mở khóa tài khoản ${userId} thành công`,
    };
};
exports.resetPasswordByAdmin = resetPasswordByAdmin;
