/**
 * @file user.service.ts
 * @description Tầng nghiệp vụ quản lý tài khoản người dùng và mở khóa/khóa truy cập
 * @module features/user/service
 */

import { UpdateUserStatusDto, UserAccountResponse } from './user.types';

export const getAllUsers = async (query: any): Promise<UserAccountResponse[]> => {
  // TODO: Truy vấn danh sách tài khoản từ bảng TaiKhoan kèm NhanVien
  throw new Error('Method not implemented.');
};

export const updateUserStatus = async (
  userId: string,
  status: UpdateUserStatusDto['status']
): Promise<UserAccountResponse> => {
  // TODO: Cập nhật TrangThai và reset SoLanDangNhapSai nếu mở khóa
  throw new Error('Method not implemented.');
};

export const resetPasswordByAdmin = async (userId: string): Promise<{ message: string; defaultPassword: string }> => {
  // TODO: Đặt lại mật khẩu mặc định, băm Bcrypt, mở khóa tài khoản
  throw new Error('Method not implemented.');
};
