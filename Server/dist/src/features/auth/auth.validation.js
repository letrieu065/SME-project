"use strict";
/**
 * @file auth.validation.ts
 * @description Lược đồ xác thực dữ liệu đầu vào cho phân hệ Auth
 * @module features/auth/validation
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateChangePasswordInput = exports.validateResetPasswordInput = exports.validateForgotPasswordInput = exports.validateLoginInput = void 0;
const zod_1 = require("zod");
const emailRule = zod_1.z
    .string({ message: 'Email không được để trống' })
    .trim()
    .toLowerCase()
    .min(1, 'Email không được để trống')
    .email('Email không đúng định dạng');
const strongPasswordRule = zod_1.z
    .string({ message: 'Mật khẩu không được để trống' })
    .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
    .regex(/[A-Z]/, 'Mật khẩu phải chứa ít nhất 1 chữ hoa')
    .regex(/[a-z]/, 'Mật khẩu phải chứa ít nhất 1 chữ thường')
    .regex(/[0-9]/, 'Mật khẩu phải chứa ít nhất 1 chữ số');
const loginSchema = zod_1.z.object({
    email: emailRule,
    password: zod_1.z
        .string({ message: 'Mật khẩu không được để trống' })
        .min(1, 'Mật khẩu không được để trống'),
});
const forgotPasswordSchema = zod_1.z.object({
    email: emailRule,
});
const resetPasswordSchema = zod_1.z
    .object({
    email: emailRule,
    otp: zod_1.z
        .string({ message: 'Mã OTP không được để trống' })
        .trim()
        .regex(/^\d{6}$/, 'Mã OTP phải gồm đúng 6 chữ số'),
    newPassword: strongPasswordRule,
    confirmPassword: zod_1.z.string().optional(),
})
    .refine((data) => data.confirmPassword === undefined || data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
});
const changePasswordSchema = zod_1.z
    .object({
    currentPassword: zod_1.z
        .string({ message: 'Mật khẩu hiện tại không được để trống' })
        .min(1, 'Mật khẩu hiện tại không được để trống'),
    newPassword: strongPasswordRule,
})
    .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'Mật khẩu mới không được trùng với mật khẩu hiện tại',
    path: ['newPassword'],
});
function validateWithSchema(schema, data) {
    const result = schema.safeParse(data);
    if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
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
const validateLoginInput = (data) => {
    return validateWithSchema(loginSchema, data);
};
exports.validateLoginInput = validateLoginInput;
const validateForgotPasswordInput = (data) => {
    return validateWithSchema(forgotPasswordSchema, data);
};
exports.validateForgotPasswordInput = validateForgotPasswordInput;
const validateResetPasswordInput = (data) => {
    return validateWithSchema(resetPasswordSchema, data);
};
exports.validateResetPasswordInput = validateResetPasswordInput;
const validateChangePasswordInput = (data) => {
    return validateWithSchema(changePasswordSchema, data);
};
exports.validateChangePasswordInput = validateChangePasswordInput;
