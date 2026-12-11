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
  });

  return accounts.map(toUserAccountResponse);
};

export const updateUserStatus = async (
  userId: string,
  status: UpdateUserStatusDto['status']
): Promise<UserAccountResponse> => {
  const existing = await prisma.taiKhoan.findUnique({
    where: { maNV: userId },
  });

  if (!existing) {
    throw new AppError(404, 'Không tìm thấy tài khoản nhân viên');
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

export const resetPasswordByAdmin = async (userId: string): Promise<{ message: string; defaultPassword: string }> => {
  const existing = await prisma.taiKhoan.findUnique({
    where: { maNV: userId },
    include: {
      nhanVien: {
        select: { cccd: true },
      },
    },
  });

  if (!existing) {
    throw new AppError(404, 'Không tìm thấy tài khoản nhân viên');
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
    defaultPassword,
  };
};
