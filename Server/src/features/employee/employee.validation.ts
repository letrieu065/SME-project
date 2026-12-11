/**
 * @file employee.validation.ts
 * @description Quy tắc xác thực dữ liệu hồ sơ nhân sự và Whitelist chống leo thang đặc quyền
 * @module features/employee/validation
 */

import { CreateEmployeeDto, UpdateMyProfileDto, GetEmployeesQueryDto } from './employee.types';
import { ValidationResult, FieldError, EmployeeStatus, Gender, Role } from '../../types';

const CCCD_REGEX = /^\d{12}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(0|\+84)[35789]\d{8}$/;
const VALID_GENDERS: Gender[] = ['NAM', 'NU', 'KHAC'];
const VALID_ROLES: Role[] = ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN', 'DIRECTOR'];
const VALID_EMPLOYEE_STATUSES: EmployeeStatus[] = ['DANG_LAM_VIEC', 'DA_NGHI_VIEC'];

export const validateCreateEmployee = (data: any): ValidationResult<CreateEmployeeDto> => {
  const errors: FieldError[] = [];

  if (!data || typeof data !== 'object') {
    return {
      isValid: false,
      errors: [{ field: 'body', message: 'Dữ liệu đầu vào không hợp lệ' }],
    };
  }

  const requiredFields: Array<{ key: keyof CreateEmployeeDto; label: string }> = [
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

  if (data.gioiTinh && !VALID_GENDERS.includes(data.gioiTinh as Gender)) {
    errors.push({ field: 'gioiTinh', message: 'Giới tính không hợp lệ (NAM, NU, KHAC)' });
  }

  if (data.ngaySinh && Number.isNaN(Date.parse(data.ngaySinh))) {
    errors.push({ field: 'ngaySinh', message: 'Ngày sinh không hợp lệ' });
  }

  if (data.ngayVaoLam && Number.isNaN(Date.parse(data.ngayVaoLam))) {
    errors.push({ field: 'ngayVaoLam', message: 'Ngày vào làm không hợp lệ' });
  }

  if (
    data.soPhepNamConLai !== undefined &&
    (typeof data.soPhepNamConLai !== 'number' || !Number.isFinite(data.soPhepNamConLai) || data.soPhepNamConLai < 0)
  ) {
    errors.push({ field: 'soPhepNamConLai', message: 'Số phép năm còn lại phải là số không âm' });
  }

  if (
    data.soNguoiPhuThuoc !== undefined &&
    (typeof data.soNguoiPhuThuoc !== 'number' || !Number.isInteger(data.soNguoiPhuThuoc) || data.soNguoiPhuThuoc < 0)
  ) {
    errors.push({ field: 'soNguoiPhuThuoc', message: 'Số người phụ thuộc phải là số nguyên không âm' });
  }

  if (data.roles !== undefined) {
    if (!Array.isArray(data.roles) || data.roles.some((r: unknown) => !VALID_ROLES.includes(r as Role))) {
      errors.push({ field: 'roles', message: 'Danh sách vai trò không hợp lệ' });
    }
  }

  if (errors.length > 0) {
    return { isValid: false, errors };
  }

  const sanitizedData: CreateEmployeeDto = {
    maNV: String(data.maNV).trim(),
    ten: String(data.ten).trim(),
    cccd: String(data.cccd).trim(),
    mail: String(data.mail).trim().toLowerCase(),
    diaChi: String(data.diaChi).trim(),
    gioiTinh: data.gioiTinh as Gender,
    ngaySinh: String(data.ngaySinh).trim(),
    soDienThoai: String(data.soDienThoai).trim(),
    ngayVaoLam: String(data.ngayVaoLam).trim(),
    soPhepNamConLai: data.soPhepNamConLai,
    soNguoiPhuThuoc: data.soNguoiPhuThuoc,
    maPB: String(data.maPB).trim(),
    roles: Array.isArray(data.roles) ? (data.roles as Role[]) : undefined,
  };

  return {
    isValid: true,
    sanitizedData,
    errors: [],
  };
};

export const validateUpdateMyProfile = (data: any): ValidationResult<UpdateMyProfileDto> => {
  const errors: FieldError[] = [];

  if (!data || typeof data !== 'object') {
    return {
      isValid: false,
      errors: [{ field: 'body', message: 'Dữ liệu đầu vào không hợp lệ' }],
    };
  }

  const sanitizedData: UpdateMyProfileDto = {};

  if (data.soDienThoai !== undefined) {
    const phone = String(data.soDienThoai).trim();
    if (!PHONE_REGEX.test(phone)) {
      errors.push({ field: 'soDienThoai', message: 'Số điện thoại không đúng định dạng' });
    } else {
      sanitizedData.soDienThoai = phone;
    }
  }

  if (data.diaChi !== undefined) {
    const address = String(data.diaChi).trim();
    if (address.length === 0) {
      errors.push({ field: 'diaChi', message: 'Địa chỉ không được để trống' });
    } else {
      sanitizedData.diaChi = address;
    }
  }

  if (data.anhDaiDien !== undefined) {
    if (typeof data.anhDaiDien !== 'string' || data.anhDaiDien.trim().length === 0) {
      errors.push({ field: 'anhDaiDien', message: 'Đường dẫn ảnh đại diện không hợp lệ' });
    } else {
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

export const validateGetEmployeesQuery = (query: any): ValidationResult<GetEmployeesQueryDto> => {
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

  if (rawTrangThai && !VALID_EMPLOYEE_STATUSES.includes(rawTrangThai as EmployeeStatus)) {
    return {
      isValid: false,
      errors: [{ field: 'trangThai', message: 'Trạng thái nhân viên không hợp lệ' }],
    };
  }

  const trangThai = rawTrangThai as EmployeeStatus | undefined;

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