"use strict";
/**
 * @file user.validation.ts
 * @description Xác thực dữ liệu phân hệ Quản trị tài khoản
 * @module features/user/validation
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateUpdateUserStatus = void 0;
const VALID_ACCOUNT_STATUSES = ['HOAT_DONG', 'BI_KHOA'];
const validateUpdateUserStatus = (data) => {
    const errors = [];
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return {
            isValid: false,
            errors: [{ field: 'body', message: 'Dữ liệu đầu vào không hợp lệ' }],
        };
    }
    const status = typeof data.status === 'string' ? data.status.trim() : undefined;
    if (!status || !VALID_ACCOUNT_STATUSES.includes(status)) {
        errors.push({ field: 'status', message: 'Trạng thái tài khoản phải là HOAT_DONG hoặc BI_KHOA' });
    }
    if (errors.length > 0) {
        return { isValid: false, errors };
    }
    return {
        isValid: true,
        sanitizedData: { status: status },
        errors: [],
    };
};
exports.validateUpdateUserStatus = validateUpdateUserStatus;
