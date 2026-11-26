/**
 * @file auth.types.ts
 * @description Định nghĩa các kiểu dữ liệu và DTO cho phân hệ Xác thực & Danh tính (Auth)
 * @module features/auth/types
 */

import { Role } from '../../types';

export interface LoginDto {
  email: string;
  password: string;
}

export interface UserSummary {
  maNV: string;
  ten: string;
  email: string;
  maPB: string;
  tenPB?: string;
  chucVu?: string;
  roles: Role[];
  soPhepNamConLai?: number;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: UserSummary;
}

export interface ForgotPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}
