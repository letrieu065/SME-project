/**
 * @file user.types.ts
 * @description Kiểu dữ liệu cho phân hệ Quản trị tài khoản
 * @module features/user/types
 */

import { AccountStatus } from '../../types';

export interface UpdateUserStatusDto {
  status: AccountStatus;
}

export interface UserAccountResponse {
  maNV: string;
  email: string;
  tenNV?: string;
  maPB?: string;
  trangThai: AccountStatus;
  soLanDangNhapSai: number;
  roles?: string[];
}
