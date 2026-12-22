"use strict";
/**
 * @file employee.validation.ts
 * @description Quy tắc xác thực dữ liệu hồ sơ nhân sự và Whitelist chống leo thang đặc quyền
 * @module features/employee/validation
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateGetEmployeesQuery = exports.validateUpdateEmployee = exports.validateUpdateMyProfile = exports.validateCreateEmployee = void 0;
const CCCD_REGEX = /^\d{12}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(0|\+84)[35789]\d{8}$/;
const VALID_GENDERS = ['NAM', 'NU', 'KHAC'];
const VALID_ROLES = ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN', 'ACCOUNTANT'];
const VALID_EMPLOYEE_STATUSES = ['DANG_LAM_VIEC', 'DA_NGHI_VIEC'];
const validateCreateEmployee = (data) => {
    const errors = [];
    if (!data || typeof data !== 'object') {
        return {
            isValid: false,
            errors: [{ field: 'body', message: 'Dữ liệu đầu vào không hợp lệ' }],
        };
    }
    const requiredFields = [
        { key: 'maNV', label: 'Mã nhân viên' },
        { key: 'ten', label: 'Họ tên' },
        { key: 'cccd', label: 'CCCD' },
        { key: 'mail', label: 'Email' },
        { key: 'diaChi', label: 'Địa chỉ' },
        { key: 'gioiTinh', label: 'Giới tính' },
        { key: 'ngaySinh', label: 'Ngày sinh' },
        { key: 'soDienThoai', label: 'Số điện thoại' },
        { key: 'ngayVaoLam', label: 'Ngày vào làm' },
        { key: 'maPB', label: 'Mã phòng ban' },
    ];
    for (const field of requiredFields) {
        const value = data[field.key];
        if (value === undefined || value === null || String(value).trim() === '') {
            errors.push({ field: field.key, message: `${field.label} là trường bắt buộc` });
        }
    }
    if (data.cccd && !CCCD_REGEX.test(String(data.cccd).trim())) {
        errors.push({ field: 'cccd', message: 'CCCD phải gồm đúng 12 chữ số' });
    }
    if (data.mail && !EMAIL_REGEX.test(String(data.mail).trim())) {
        errors.push({ field: 'mail', message: 'Email không đúng định dạng' });
    }
    if (data.soDienThoai && !PHONE_REGEX.test(String(data.soDienThoai).trim())) {
        errors.push({ field: 'soDienThoai', message: 'Số điện thoại không đúng định dạng' });
    }
    if (data.gioiTinh && !VALID_GENDERS.includes(data.gioiTinh)) {
        errors.push({ field: 'gioiTinh', message: 'Giới tính không hợp lệ (NAM, NU, KHAC)' });
    }
    if (data.ngaySinh && Number.isNaN(Date.parse(data.ngaySinh))) {
        errors.push({ field: 'ngaySinh', message: 'Ngày sinh không hợp lệ' });
    }
    if (data.ngayVaoLam && Number.isNaN(Date.parse(data.ngayVaoLam))) {
        errors.push({ field: 'ngayVaoLam', message: 'Ngày vào làm không hợp lệ' });
    }
    if (data.soPhepNamConLai !== undefined &&
        (typeof data.soPhepNamConLai !== 'number' || !Number.isFinite(data.soPhepNamConLai) || data.soPhepNamConLai < 0)) {
        errors.push({ field: 'soPhepNamConLai', message: 'Số phép năm còn lại phải là số không âm' });
    }
    if (data.soNguoiPhuThuoc !== undefined &&
        (typeof data.soNguoiPhuThuoc !== 'number' || !Number.isInteger(data.soNguoiPhuThuoc) || data.soNguoiPhuThuoc < 0)) {
        errors.push({ field: 'soNguoiPhuThuoc', message: 'Số người phụ thuộc phải là số nguyên không âm' });
    }
    if (data.roles !== undefined) {
        if (!Array.isArray(data.roles) || data.roles.some((r) => !VALID_ROLES.includes(r))) {
            errors.push({ field: 'roles', message: 'Danh sách vai trò không hợp lệ' });
        }
    }
    if (errors.length > 0) {
        return { isValid: false, errors };
    }
    const sanitizedData = {
        maNV: String(data.maNV).trim(),
        ten: String(data.ten).trim(),
        cccd: String(data.cccd).trim(),
        mail: String(data.mail).trim().toLowerCase(),
        diaChi: String(data.diaChi).trim(),
        gioiTinh: data.gioiTinh,
        ngaySinh: String(data.ngaySinh).trim(),
        soDienThoai: String(data.soDienThoai).trim(),
        ngayVaoLam: String(data.ngayVaoLam).trim(),
        soPhepNamConLai: data.soPhepNamConLai,
        soNguoiPhuThuoc: data.soNguoiPhuThuoc,
        maPB: String(data.maPB).trim(),
        roles: Array.isArray(data.roles) ? data.roles : undefined,
    };
    return {
        isValid: true,
        sanitizedData,
        errors: [],
    };
};
exports.validateCreateEmployee = validateCreateEmployee;
const validateUpdateMyProfile = (data) => {
    const errors = [];
    if (!data || typeof data !== 'object') {
        return {
            isValid: false,
            errors: [{ field: 'body', message: 'Dữ liệu đầu vào không hợp lệ' }],
        };
    }
    const sanitizedData = {};
    if (data.soDienThoai !== undefined) {
        const phone = String(data.soDienThoai).trim();
        if (!PHONE_REGEX.test(phone)) {
            errors.push({ field: 'soDienThoai', message: 'Số điện thoại không đúng định dạng' });
        }
        else {
            sanitizedData.soDienThoai = phone;
        }
    }
    if (data.diaChi !== undefined) {
        const address = String(data.diaChi).trim();
        if (address.length === 0) {
            errors.push({ field: 'diaChi', message: 'Địa chỉ không được để trống' });
        }
        else {
            sanitizedData.diaChi = address;
        }
    }
    if (data.anhDaiDien !== undefined) {
        if (typeof data.anhDaiDien !== 'string' || data.anhDaiDien.trim().length === 0) {
            errors.push({ field: 'anhDaiDien', message: 'Đường dẫn ảnh đại diện không hợp lệ' });
        }
        else {
            sanitizedData.anhDaiDien = data.anhDaiDien.trim();
        }
    }
    if (errors.length === 0 && Object.keys(sanitizedData).length === 0) {
        errors.push({
            field: 'body',
            message: 'Cần cung cấp ít nhất một trường hợp lệ để cập nhật (soDienThoai, diaChi, anhDaiDien)',
        });
    }
    if (errors.length > 0) {
        return { isValid: false, errors };
    }
    return {
        isValid: true,
        sanitizedData,
        errors: [],
    };
};
exports.validateUpdateMyProfile = validateUpdateMyProfile;
const validateUpdateEmployee = (data) => {
    const errors = [];
    if (!data || typeof data !== 'object') {
        return { isValid: false, errors: [{ field: 'body', message: 'Dữ liệu cập nhật không hợp lệ' }] };
    }
    const raw = data;
    const sanitizedData = {};
    const textFields = [
        'ten', 'cccd', 'mail', 'diaChi', 'ngaySinh', 'soDienThoai', 'ngayVaoLam', 'chucVu', 'maPB',
    ];
    for (const field of textFields) {
        if (raw[field] !== undefined) {
            if (typeof raw[field] !== 'string' || raw[field].trim().length === 0) {
                errors.push({ field, message: 'Giá trị không được để trống' });
            }
            else {
                sanitizedData[field] = raw[field].trim();
            }
        }
    }
    if (sanitizedData.cccd !== undefined && !CCCD_REGEX.test(sanitizedData.cccd)) {
        errors.push({ field: 'cccd', message: 'CCCD phải gồm đúng 12 chữ số' });
    }
    if (sanitizedData.mail !== undefined && !EMAIL_REGEX.test(sanitizedData.mail)) {
        errors.push({ field: 'mail', message: 'Email không đúng định dạng' });
    }
    if (sanitizedData.soDienThoai !== undefined && !PHONE_REGEX.test(sanitizedData.soDienThoai)) {
        errors.push({ field: 'soDienThoai', message: 'Số điện thoại không đúng định dạng' });
    }
    for (const field of ['ngaySinh', 'ngayVaoLam']) {
        if (sanitizedData[field] !== undefined && Number.isNaN(Date.parse(sanitizedData[field]))) {
            errors.push({ field, message: `${field === 'ngaySinh' ? 'Ngày sinh' : 'Ngày vào làm'} không hợp lệ` });
        }
    }
    if (raw.gioiTinh !== undefined) {
        if (!VALID_GENDERS.includes(raw.gioiTinh))
            errors.push({ field: 'gioiTinh', message: 'Giới tính không hợp lệ' });
        else
            sanitizedData.gioiTinh = raw.gioiTinh;
    }
    if (raw.vaiTro !== undefined) {
        if (!VALID_ROLES.includes(raw.vaiTro))
            errors.push({ field: 'vaiTro', message: 'Vai trò không hợp lệ' });
        else
            sanitizedData.vaiTro = raw.vaiTro;
    }
    if (raw.trangThai !== undefined) {
        if (!VALID_EMPLOYEE_STATUSES.includes(raw.trangThai))
            errors.push({ field: 'trangThai', message: 'Trạng thái nhân viên không hợp lệ' });
        else
            sanitizedData.trangThai = raw.trangThai;
    }
    if (Object.keys(sanitizedData).length === 0 && errors.length === 0) {
        errors.push({ field: 'body', message: 'Cần cung cấp ít nhất một trường cần cập nhật' });
    }
    return errors.length > 0 ? { isValid: false, errors } : { isValid: true, sanitizedData, errors: [] };
};
exports.validateUpdateEmployee = validateUpdateEmployee;
const validateGetEmployeesQuery = (query) => {
    const rawPage = Number.parseInt(query?.page, 10);
    const rawLimit = Number.parseInt(query?.limit, 10);
    const page = !Number.isNaN(rawPage) && rawPage > 0 ? rawPage : 1;
    const limit = !Number.isNaN(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 10;
    const keyword = typeof query?.keyword === 'string' && query.keyword.trim().length > 0
        ? query.keyword.trim()
        : undefined;
    const maPB = typeof query?.maPB === 'string' && query.maPB.trim().length > 0
        ? query.maPB.trim()
        : undefined;
    const rawTrangThai = typeof query?.trangThai === 'string' && query.trangThai.trim().length > 0
        ? query.trangThai.trim()
        : undefined;
    if (rawTrangThai && !VALID_EMPLOYEE_STATUSES.includes(rawTrangThai)) {
        return {
            isValid: false,
            errors: [{ field: 'trangThai', message: 'Trạng thái nhân viên không hợp lệ' }],
        };
    }
    const trangThai = rawTrangThai;
    return {
        isValid: true,
        sanitizedData: {
            page,
            limit,
            keyword,
            maPB,
            trangThai,
        },
        errors: [],
    };
};
exports.validateGetEmployeesQuery = validateGetEmployeesQuery;
