/**
 * @file user.service.ts
 * @description Tầng nghiệp vụ quản lý tài khoản người dùng và mở khóa/khóa truy cập
 * @module features/user/service
 */

import bcrypt from 'bcrypt';
import prisma from '../../config/prisma';
import { AppError } from '../../utils/app-error.util';
import { AccountStatus } from '../../types';
import { UpdateUserStatusDto, UserAccountResponse } from './user.types';

const BCRYPT_SALT_ROUNDS = Number(process.env.SALT_ROUNDS) || 10;
const VALID_ACCOUNT_STATUSES: AccountStatus[] = ['HOAT_DONG', 'BI_KHOA'];

const toUserAccountResponse = (record: any): UserAccountResponse => ({
  maNV: record.maNV,
  email: record.nhanVien?.mail ?? '',
  tenNV: record.nhanVien?.ten,
  maPB: record.nhanVien?.maPB,
  trangThai: record.trangThai,
  soLanDangNhapSai: record.soLanDangNhapSai,
  roles: record.nhanVien?.vaiTro ? [record.nhanVien.vaiTro] : [],
});

export const getAllUsers = async (query: any): Promise<UserAccountResponse[]> => {
  const where: Record<string, any> = {};

  if (
    typeof query?.trangThai === 'string' &&
    VALID_ACCOUNT_STATUSES.includes(query.trangThai.trim() as AccountStatus)
  ) {
    where.trangThai = query.trangThai.trim();
  }

  const nhanVienWhere: Record<string, any> = {};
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

  const accounts = await prisma.taiKhoan.findMany({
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

export const updateUserStatus = async (
  userId: string,
  status: UpdateUserStatusDto['status'],
  currentUser?: { sub: string; roles: string[] }
): Promise<UserAccountResponse> => {
  if (currentUser?.sub === userId) {
    throw new AppError(400, 'Không thể tự khóa hoặc thay đổi trạng thái tài khoản của chính mình');
  }

  const existing = await prisma.taiKhoan.findUnique({
    where: { maNV: userId },
    include: {
      nhanVien: {
        select: { vaiTro: true },
      },
    },
  });

  if (!existing) {
    throw new AppError(404, 'Không tìm thấy tài khoản nhân viên');
  }

  const targetRole = existing.nhanVien.vaiTro;
  if ((targetRole === 'ADMIN' || targetRole === 'ACCOUNTANT') && !currentUser?.roles.includes('ADMIN')) {
    throw new AppError(403, 'Chỉ ADMIN mới có quyền khóa hoặc mở khóa tài khoản ADMIN/ACCOUNTANT');
  }

  const updated = await prisma.taiKhoan.update({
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

export const resetPasswordByAdmin = async (
  userId: string,
  currentUser?: { sub: string; roles: string[] }
): Promise<{ message: string }> => {
  const existing = await prisma.taiKhoan.findUnique({
    where: { maNV: userId },
    include: {
      nhanVien: {
        select: { cccd: true, vaiTro: true },
      },
    },
  });

  if (!existing) {
    throw new AppError(404, 'Không tìm thấy tài khoản nhân viên');
  }

  const targetRole = existing.nhanVien.vaiTro;
  if ((targetRole === 'ADMIN' || targetRole === 'ACCOUNTANT') && !currentUser?.roles.includes('ADMIN')) {
    throw new AppError(403, 'Chỉ ADMIN mới có quyền đặt lại mật khẩu tài khoản ADMIN/ACCOUNTANT');
  }

  const defaultPassword = existing.nhanVien.cccd;
  const hashedPassword = await bcrypt.hash(defaultPassword, BCRYPT_SALT_ROUNDS);

  await prisma.taiKhoan.update({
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
