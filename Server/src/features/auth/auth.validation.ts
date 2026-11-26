/**
 * @file auth.validation.ts
 * @description Lược đồ xác thực dữ liệu đầu vào cho phân hệ Auth
 * @module features/auth/validation
 */

import { LoginDto, ForgotPasswordDto, ResetPasswordDto, ChangePasswordDto } from './auth.types';
import { ValidationResult } from '../../types';

export const validateLoginInput = (data: any): ValidationResult<LoginDto> => {
  // TODO: Kiểm tra data.email không rỗng và đúng định dạng email
  // TODO: Kiểm tra data.password không rỗng
  // TODO: Trả về kết quả ValidationResult
  throw new Error('Method not implemented.');
};

export const validateForgotPasswordInput = (data: any): ValidationResult<ForgotPasswordDto> => {
  // TODO: Kiểm tra data.email hợp lệ
  throw new Error('Method not implemented.');
};

export const validateResetPasswordInput = (data: any): ValidationResult<ResetPasswordDto> => {
  // TODO: Kiểm tra email, mã OTP 6 số, độ mạnh của newPassword
  throw new Error('Method not implemented.');
};

export const validateChangePasswordInput = (data: any): ValidationResult<ChangePasswordDto> => {
  // TODO: Kiểm tra currentPassword và newPassword
  throw new Error('Method not implemented.');
};
