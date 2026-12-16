/**
 * @file auth.validation.ts
 * @description Lược đồ xác thực dữ liệu đầu vào cho phân hệ Auth
 * @module features/auth/validation
 */

import { z } from 'zod';
import { LoginDto, ForgotPasswordDto, ResetPasswordDto, ChangePasswordDto } from './auth.types';
import { ValidationResult, FieldError } from '../../types';

const emailRule = z
  .string({ message: 'Email không được để trống' })
  .trim()
  .toLowerCase()
  .min(1, 'Email không được để trống')
  .email('Email không đúng định dạng');

const strongPasswordRule = z
  .string({ message: 'Mật khẩu không được để trống' })
  .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
  .regex(/[A-Z]/, 'Mật khẩu phải chứa ít nhất 1 chữ hoa')
  .regex(/[a-z]/, 'Mật khẩu phải chứa ít nhất 1 chữ thường')
  .regex(/[0-9]/, 'Mật khẩu phải chứa ít nhất 1 chữ số');

const loginSchema: z.ZodType<LoginDto> = z.object({
  email: emailRule,
  password: z
    .string({ message: 'Mật khẩu không được để trống' })
    .min(1, 'Mật khẩu không được để trống'),
});

const forgotPasswordSchema: z.ZodType<ForgotPasswordDto> = z.object({
  email: emailRule,
});

const resetPasswordSchema: z.ZodType<ResetPasswordDto> = z
  .object({
    email: emailRule,
    otp: z
      .string({ message: 'Mã OTP không được để trống' })
      .trim()
      .regex(/^\d{6}$/, 'Mã OTP phải gồm đúng 6 chữ số'),
    newPassword: strongPasswordRule,
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) => data.confirmPassword === undefined || data.newPassword === data.confirmPassword,
    {
      message: 'Mật khẩu xác nhận không khớp',
      path: ['confirmPassword'],
    }
  );

  const changePasswordSchema: z.ZodType<ChangePasswordDto> = z
  .object({
    currentPassword: z
      .string({ message: 'Mật khẩu hiện tại không được để trống' })
      .min(1, 'Mật khẩu hiện tại không được để trống'),
    newPassword: strongPasswordRule,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'Mật khẩu mới không được trùng với mật khẩu hiện tại',
    path: ['newPassword'],
  });

function validateWithSchema<T>(
  schema: z.ZodType<T>,
  data: unknown
): ValidationResult<T> {
  const result = schema.safeParse(data);

  if (!result.success) {
    const errors: FieldError[] = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    return {
      isValid: false,
      errors,
    };
  }

  return {
    isValid: true,
    sanitizedData: result.data,
    errors: [],
  };
}

export const validateLoginInput = (data: any): ValidationResult<LoginDto> => {
  return validateWithSchema(loginSchema, data);
};

export const validateForgotPasswordInput = (
  data: unknown
): ValidationResult<ForgotPasswordDto> => {
  return validateWithSchema(forgotPasswordSchema, data);
};

export const validateResetPasswordInput = (
  data: unknown
): ValidationResult<ResetPasswordDto> => {
  return validateWithSchema(resetPasswordSchema, data);
};

export const validateChangePasswordInput = (
  data: unknown
): ValidationResult<ChangePasswordDto> => {
  return validateWithSchema(changePasswordSchema, data);
};
