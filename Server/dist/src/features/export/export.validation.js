"use strict";
/**
 * @file export.validation.ts
 * @description Lược đồ xác thực tham số cho phân hệ Kết xuất tài liệu
 * @module features/export/validation
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validatePayslipPdfParams = exports.validateExportQuery = void 0;
const PERIOD_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const validateExportQuery = (query) => {
    const errors = [];
    const thang = Number.parseInt(query?.thang, 10);
    const nam = Number.parseInt(query?.nam, 10);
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
exports.validateExportQuery = validateExportQuery;
const validatePayslipPdfParams = (maNV, kiLuong) => {
    const errors = [];
    const trimmedMaNV = typeof maNV === 'string' ? maNV.trim() : '';
    const trimmedKiLuong = typeof kiLuong === 'string' ? kiLuong.trim() : '';
    if (!trimmedMaNV) {
        errors.push({ field: 'maNV', message: 'Mã nhân viên không được để trống' });
    }
    if (!trimmedKiLuong || !PERIOD_REGEX.test(trimmedKiLuong)) {
        errors.push({ field: 'kiLuong', message: 'Kỳ lương phải đúng định dạng YYYY-MM' });
    }
    if (errors.length > 0) {
        return { isValid: false, errors };
    }
    return {
        isValid: true,
        sanitizedData: {
            maNV: trimmedMaNV,
            kiLuong: trimmedKiLuong,
        },
        errors: [],
    };
};
exports.validatePayslipPdfParams = validatePayslipPdfParams;
