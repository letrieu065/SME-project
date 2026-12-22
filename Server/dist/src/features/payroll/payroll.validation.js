"use strict";
/**
 * @file payroll.validation.ts
 * @description Lược đồ xác thực cho phân hệ Đối soát công, Chốt công và Tính lương
 * @module features/payroll/validation
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateMyPayslipQuery = exports.validatePeriod = void 0;
const PERIOD_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const validatePeriod = (data) => {
    const errors = [];
    const thang = Number.parseInt(data?.thang, 10);
    const nam = Number.parseInt(data?.nam, 10);
    if (Number.isNaN(thang) || thang < 1 || thang > 12) {
        errors.push({ field: 'thang', message: 'Tháng phải là số nguyên từ 1 đến 12' });
    }
    if (Number.isNaN(nam) || nam < 2000 || nam > 2100) {
        errors.push({ field: 'nam', message: 'Năm không hợp lệ (2000 - 2100)' });
    }
    if (errors.length > 0) {
        return { isValid: false, errors };
    }
    return {
        isValid: true,
        sanitizedData: { thang, nam },
        errors: [],
    };
};
exports.validatePeriod = validatePeriod;
const validateMyPayslipQuery = (query) => {
    const errors = [];
    const kiLuong = typeof query?.kiLuong === 'string' ? query.kiLuong.trim() : '';
    if (!kiLuong || !PERIOD_REGEX.test(kiLuong)) {
        errors.push({ field: 'kiLuong', message: 'Kỳ lương phải đúng định dạng YYYY-MM' });
    }
    if (errors.length > 0) {
        return { isValid: false, errors };
    }
    return {
        isValid: true,
        sanitizedData: { kiLuong },
        errors: [],
    };
};
exports.validateMyPayslipQuery = validateMyPayslipQuery;
