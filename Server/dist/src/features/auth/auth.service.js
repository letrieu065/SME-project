"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.changePassword = exports.resetPassword = exports.forgotPassword = exports.logout = exports.login = void 0;
/**
 * @file auth.service.ts
 * @description Tầng nghiệp vụ xử lý danh tính, xác thực Bcrypt và sinh mã JWT
 * @module features/auth/service
 */
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const prisma_1 = require("../../config/prisma");
const app_error_util_1 = require("../../utils/app-error.util");
const mailer_util_1 = require("../../utils/mailer.util");
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || !JWT_SECRET.trim()) {
    throw new Error('FATAL: JWT_SECRET environment variable is missing or empty.');
}
const TOKEN_EXPIRES_IN_SECONDS = Math.min(Number(process.env.TOKEN_EXPIRES_IN_SECONDS) || 1800, 1800);
const MAX_FAILED_ATTEMPTS = Number(process.env.MAX_FAILED_ATTEMPTS) || 5;
const MAX_OTP_ATTEMPTS = 5;
const OTP_EXPIRES_MINUTES = Number(process.env.OTP_EXPIRES_MINUTES) || 5;
const OTP_LOCK_MINUTES = Number(process.env.OTP_LOCK_MINUTES) || 15;
const SALT_ROUNDS = Number(process.env.SALT_ROUNDS) || 10;
const hashOtp = (otp) => crypto_1.default.createHash('sha256').update(otp).digest('hex');
const login = async (credentials) => {
    const nhanVien = await prisma_1.prisma.nhanVien.findUnique({
        where: { mail: credentials.email },
        include: {
            taiKhoan: true,
            phongBan: true,
        },
    });
    if (!nhanVien) {
        throw new app_error_util_1.AppError(401, 'Email hoặc mật khẩu không chính xác.');
    }
    if (!nhanVien.taiKhoan) {
        throw new app_error_util_1.AppError(403, 'Nhân viên chưa được cấp tài khoản đăng nhập hệ thống.');
    }
    const { taiKhoan } = nhanVien;
    if (taiKhoan.trangThai === 'BI_KHOA') {
        throw new app_error_util_1.AppError(403, 'Tài khoản đã bị khóa do nhập sai mật khẩu quá nhiều lần. Vui lòng liên hệ quản trị viên.');
    }
    if (nhanVien.trangThai === 'DA_NGHI_VIEC') {
        throw new app_error_util_1.AppError(403, 'Tài khoản không còn hiệu lực do nhân viên đã nghỉ việc.');
    }
    const isPasswordValid = await bcrypt_1.default.compare(credentials.password, taiKhoan.password);
    if (!isPasswordValid) {
        const updatedAccount = await prisma_1.prisma.taiKhoan.update({
            where: { maNV: nhanVien.maNV },
            data: {
                soLanDangNhapSai: { increment: 1 },
            },
            select: { soLanDangNhapSai: true },
        });
        const shouldLockAccount = updatedAccount.soLanDangNhapSai >= MAX_FAILED_ATTEMPTS;
        if (shouldLockAccount) {
            await prisma_1.prisma.taiKhoan.update({
                where: { maNV: nhanVien.maNV },
                data: { trangThai: 'BI_KHOA' },
            });
            throw new app_error_util_1.AppError(403, `Bạn đã nhập sai mật khẩu ${MAX_FAILED_ATTEMPTS} lần liên tiếp. Tài khoản đã bị khóa.`);
        }
        throw new app_error_util_1.AppError(401, 'Email hoặc mật khẩu không chính xác.');
    }
    if (taiKhoan.soLanDangNhapSai > 0) {
        await prisma_1.prisma.taiKhoan.update({
            where: { maNV: nhanVien.maNV },
            data: { soLanDangNhapSai: 0 },
        });
    }
    const roles = [nhanVien.vaiTro];
    const payload = {
        sub: nhanVien.maNV,
        email: nhanVien.mail,
        maPB: nhanVien.maPB,
        roles,
        tokenVersion: taiKhoan.tokenVersion,
    };
    const accessToken = jsonwebtoken_1.default.sign(payload, JWT_SECRET, {
        expiresIn: TOKEN_EXPIRES_IN_SECONDS,
    });
    return {
        accessToken,
        tokenType: 'Bearer',
        expiresIn: TOKEN_EXPIRES_IN_SECONDS,
        user: {
            maNV: nhanVien.maNV,
            ten: nhanVien.ten,
            email: nhanVien.mail,
            maPB: nhanVien.maPB,
            tenPB: nhanVien.phongBan?.tenPB,
            chucVu: nhanVien.chucVu,
            roles,
            soPhepNamConLai: Number(nhanVien.soPhepNamConLai),
        },
    };
};
exports.login = login;
const logout = async (userId) => {
    await prisma_1.prisma.taiKhoan.update({
        where: { maNV: userId },
        data: { tokenVersion: { increment: 1 } },
    });
    console.info(`[AUDIT][AUTH] Nhân viên ${userId} đã đăng xuất lúc ${new Date().toISOString()}`);
    return {
        message: 'Đăng xuất thành công.',
    };
};
exports.logout = logout;
const forgotPassword = async (email) => {
    const genericMessage = 'Nếu email tồn tại, hướng dẫn đặt lại mật khẩu đã được gửi.';
    const nhanVien = await prisma_1.prisma.nhanVien.findUnique({
        where: { mail: email },
        include: { taiKhoan: true },
    });
    if (!nhanVien || !nhanVien.taiKhoan || nhanVien.trangThai === 'DA_NGHI_VIEC') {
        return { message: genericMessage };
    }
    const rawOtp = crypto_1.default.randomInt(100000, 1000000).toString();
    const hashedOtp = hashOtp(rawOtp);
    const thoiGianHetHanOTP = new Date(Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000);
    await prisma_1.prisma.taiKhoan.update({
        where: { maNV: nhanVien.maNV },
        data: {
            maOTP: hashedOtp,
            thoiGianHetHanOTP,
            otpFailedAttempts: 0,
            otpLockedUntil: null,
        },
    });
    try {
        await (0, mailer_util_1.sendOtpEmail)(nhanVien.mail, nhanVien.ten, rawOtp, OTP_EXPIRES_MINUTES);
    }
    catch (err) {
        console.warn('[MAILER] Không thể gửi email OTP:', err);
    }
    return { message: genericMessage };
};
exports.forgotPassword = forgotPassword;
const resetPassword = async (resetData) => {
    const nhanVien = await prisma_1.prisma.nhanVien.findUnique({
        where: { mail: resetData.email },
        include: { taiKhoan: true },
    });
    const taiKhoan = nhanVien?.taiKhoan;
    if (!nhanVien || !taiKhoan || !taiKhoan.maOTP || !taiKhoan.thoiGianHetHanOTP) {
        throw new app_error_util_1.AppError(400, 'Mã OTP không hợp lệ hoặc đã hết hạn.');
    }
    if (nhanVien.trangThai === 'DA_NGHI_VIEC') {
        throw new app_error_util_1.AppError(403, 'Tài khoản không còn hiệu lực do nhân viên đã nghỉ việc.');
    }
    if (taiKhoan.trangThai === 'BI_KHOA') {
        throw new app_error_util_1.AppError(403, 'Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên để mở khóa.');
    }
    const now = new Date();
    if (taiKhoan.otpLockedUntil && taiKhoan.otpLockedUntil > now) {
        throw new app_error_util_1.AppError(429, 'Mã OTP đã bị khóa tạm thời do nhập sai quá nhiều lần. Vui lòng yêu cầu mã mới sau.');
    }
    if (taiKhoan.otpLockedUntil && taiKhoan.otpLockedUntil <= now) {
        await prisma_1.prisma.taiKhoan.updateMany({
            where: { maNV: nhanVien.maNV, otpLockedUntil: { lte: now } },
            data: { otpLockedUntil: null, otpFailedAttempts: 0 },
        });
    }
    if (taiKhoan.thoiGianHetHanOTP < now) {
        throw new app_error_util_1.AppError(400, 'Mã OTP đã hết hạn. Vui lòng yêu cầu gửi lại mã mới.');
    }
    const hashedInputOtp = hashOtp(resetData.otp);
    if (hashedInputOtp !== taiKhoan.maOTP) {
        const attemptResult = await prisma_1.prisma.taiKhoan.updateMany({
            where: {
                maNV: nhanVien.maNV,
                maOTP: taiKhoan.maOTP,
                thoiGianHetHanOTP: { gte: now },
                OR: [{ otpLockedUntil: null }, { otpLockedUntil: { lte: now } }],
            },
            data: { otpFailedAttempts: { increment: 1 } },
        });
        if (attemptResult.count === 0) {
            throw new app_error_util_1.AppError(400, 'Mã OTP không hợp lệ hoặc đã hết hạn.');
        }
        const updatedAccount = await prisma_1.prisma.taiKhoan.findUnique({
            where: { maNV: nhanVien.maNV },
            select: { otpFailedAttempts: true },
        });
        if ((updatedAccount?.otpFailedAttempts ?? 0) >= MAX_OTP_ATTEMPTS) {
            await prisma_1.prisma.taiKhoan.updateMany({
                where: { maNV: nhanVien.maNV, maOTP: taiKhoan.maOTP },
                data: {
                    maOTP: null,
                    thoiGianHetHanOTP: null,
                    otpFailedAttempts: 0,
                    otpLockedUntil: new Date(now.getTime() + OTP_LOCK_MINUTES * 60 * 1000),
                },
            });
            throw new app_error_util_1.AppError(400, 'Bạn đã nhập sai OTP quá nhiều lần. Vui lòng yêu cầu mã OTP mới.');
        }
        throw new app_error_util_1.AppError(400, 'Mã OTP không chính xác.');
    }
    const newPasswordHash = await bcrypt_1.default.hash(resetData.newPassword, SALT_ROUNDS);
    const consumeResult = await prisma_1.prisma.taiKhoan.updateMany({
        where: {
            maNV: nhanVien.maNV,
            maOTP: hashedInputOtp,
            thoiGianHetHanOTP: { gte: now },
            trangThai: { not: 'BI_KHOA' },
            OR: [{ otpLockedUntil: null }, { otpLockedUntil: { lte: now } }],
        },
        data: {
            password: newPasswordHash,
            maOTP: null,
            thoiGianHetHanOTP: null,
            otpFailedAttempts: 0,
            otpLockedUntil: null,
            soLanDangNhapSai: 0,
            tokenVersion: { increment: 1 },
        },
    });
    if (consumeResult.count === 0) {
        throw new app_error_util_1.AppError(400, 'Mã OTP không hợp lệ hoặc đã được sử dụng.');
    }
    return {
        message: 'Đặt lại mật khẩu thành công.',
    };
};
exports.resetPassword = resetPassword;
const changePassword = async (userId, passwordData) => {
    const taiKhoan = await prisma_1.prisma.taiKhoan.findUnique({
        where: { maNV: userId },
        include: {
            nhanVien: {
                select: { trangThai: true },
            },
        },
    });
    if (!taiKhoan) {
        throw new app_error_util_1.AppError(404, 'Không tìm thấy tài khoản người dùng.');
    }
    if (taiKhoan.trangThai === 'BI_KHOA') {
        throw new app_error_util_1.AppError(403, 'Tài khoản đã bị khóa, không thể đổi mật khẩu.');
    }
    if (taiKhoan.nhanVien.trangThai === 'DA_NGHI_VIEC') {
        throw new app_error_util_1.AppError(403, 'Nhân viên đã nghỉ việc, không thể đổi mật khẩu.');
    }
    const isCurrentPasswordValid = await bcrypt_1.default.compare(passwordData.currentPassword, taiKhoan.password);
    if (!isCurrentPasswordValid) {
        throw new app_error_util_1.AppError(400, 'Mật khẩu hiện tại không chính xác.');
    }
    if (passwordData.currentPassword === passwordData.newPassword) {
        throw new app_error_util_1.AppError(400, 'Mật khẩu mới không được trùng với mật khẩu hiện tại.');
    }
    const newPasswordHash = await bcrypt_1.default.hash(passwordData.newPassword, SALT_ROUNDS);
    await prisma_1.prisma.taiKhoan.update({
        where: { maNV: userId },
        data: {
            password: newPasswordHash,
            tokenVersion: { increment: 1 },
        },
    });
    return {
        message: 'Đổi mật khẩu thành công.',
    };
};
exports.changePassword = changePassword;
const getMe = async (maNV) => {
    const nhanVien = await prisma_1.prisma.nhanVien.findUnique({
        where: { maNV },
        include: {
            phongBan: true,
            taiKhoan: true,
        },
    });
    if (!nhanVien || !nhanVien.taiKhoan) {
        throw new app_error_util_1.AppError(404, 'Không tìm thấy thông tin nhân viên.');
    }
    if (nhanVien.trangThai === 'DA_NGHI_VIEC' ||
        nhanVien.taiKhoan.trangThai === 'BI_KHOA') {
        throw new app_error_util_1.AppError(403, 'Tài khoản đã bị khóa hoặc ngừng hoạt động.');
    }
    return {
        maNV: nhanVien.maNV,
        ten: nhanVien.ten,
        email: nhanVien.mail,
        maPB: nhanVien.maPB,
        tenPB: nhanVien.phongBan?.tenPB,
        chucVu: nhanVien.chucVu,
        roles: [nhanVien.vaiTro],
        soPhepNamConLai: Number(nhanVien.soPhepNamConLai),
    };
};
exports.getMe = getMe;
