/**
 * @file systemConfig.validation.ts
 * @description Xác thực dữ liệu cập nhật tham số cấu hình động hệ thống
 * @module features/system-config/validation
 */

import { SystemConfigDto } from './systemConfig.types';
import { FieldError, ValidationResult } from '../../types';

const TIME_HH_MM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const validateSystemConfigs = (data: any): ValidationResult<SystemConfigDto> => {
  const errors: FieldError[] = [];

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {
      isValid: false,
      errors: [{ field: 'body', message: 'Dữ liệu cấu hình không hợp lệ' }],
    };
  }

  const sanitizedData: SystemConfigDto = {};

  if (data.mucGiamTruBanThan !== undefined) {
    const raw = data.mucGiamTruBanThan;
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0) {
      errors.push({ field: 'mucGiamTruBanThan', message: 'Mức giảm trừ bản thân phải là số không âm' });
    } else {
      sanitizedData.mucGiamTruBanThan = raw;
    }
  }

  if (data.mucGiamTruPhuThuoc !== undefined) {
    const raw = data.mucGiamTruPhuThuoc;
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0) {
      errors.push({ field: 'mucGiamTruPhuThuoc', message: 'Mức giảm trừ người phụ thuộc phải là số không âm' });
    } else {
      sanitizedData.mucGiamTruPhuThuoc = raw;
    }
  }

  if (data.tyLeBaoHiemBatBuoc !== undefined) {
    const raw = data.tyLeBaoHiemBatBuoc;
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0 || raw > 1) {
      errors.push({ field: 'tyLeBaoHiemBatBuoc', message: 'Tỷ lệ bảo hiểm bắt buộc phải nằm trong khoảng [0, 1]' });
    } else {
      sanitizedData.tyLeBaoHiemBatBuoc = raw;
    }
  }

  if (data.heSoLuongOT !== undefined) {
    const raw = data.heSoLuongOT;
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) {
      errors.push({ field: 'heSoLuongOT', message: 'Hệ số lương OT phải lớn hơn 0' });
    } else {
      sanitizedData.heSoLuongOT = raw;
    }
  }

  if (data.gioBatDauCa !== undefined) {
    const val = typeof data.gioBatDauCa === 'string' ? data.gioBatDauCa.trim() : '';
    if (!TIME_HH_MM_REGEX.test(val)) {
      errors.push({ field: 'gioBatDauCa', message: 'Giờ bắt đầu ca phải đúng định dạng HH:mm' });
    } else {
      sanitizedData.gioBatDauCa = val;
    }
  }

  if (data.gioKetThucCa !== undefined) {
    const val = typeof data.gioKetThucCa === 'string' ? data.gioKetThucCa.trim() : '';
    if (!TIME_HH_MM_REGEX.test(val)) {
      errors.push({ field: 'gioKetThucCa', message: 'Giờ kết thúc ca phải đúng định dạng HH:mm' });
    } else {
      sanitizedData.gioKetThucCa = val;
    }
  }

  if (data.thoiGianChoPhepTrePhut !== undefined) {
    const raw = data.thoiGianChoPhepTrePhut;
    if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 0) {
      errors.push({ field: 'thoiGianChoPhepTrePhut', message: 'Thời gian cho phép trễ (phút) phải là số nguyên không âm' });
    } else {
      sanitizedData.thoiGianChoPhepTrePhut = raw;
    }
  }

  if (data.soNgayPhepNamMacDinh !== undefined) {
    const raw = data.soNgayPhepNamMacDinh;
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0) {
      errors.push({ field: 'soNgayPhepNamMacDinh', message: 'Số ngày phép năm mặc định phải là số không âm' });
    } else {
      sanitizedData.soNgayPhepNamMacDinh = raw;
    }
  }

  if (data.viDoCongTy !== undefined) {
    const raw = data.viDoCongTy;
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < -90 || raw > 90) {
      errors.push({ field: 'viDoCongTy', message: 'Vĩ độ công ty phải là số nằm trong khoảng [-90, 90]' });
    } else {
      sanitizedData.viDoCongTy = raw;
    }
  }

  if (data.kinhDoCongTy !== undefined) {
    const raw = data.kinhDoCongTy;
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < -180 || raw > 180) {
      errors.push({ field: 'kinhDoCongTy', message: 'Kinh độ công ty phải là số nằm trong khoảng [-180, 180]' });
    } else {
      sanitizedData.kinhDoCongTy = raw;
    }
  }

  if (
    sanitizedData.gioBatDauCa &&
    sanitizedData.gioKetThucCa &&
    sanitizedData.gioBatDauCa >= sanitizedData.gioKetThucCa
  ) {
    errors.push({
      field: 'gioKetThucCa',
      message: 'Giờ kết thúc ca phải lớn hơn giờ bắt đầu ca',
    });
  }

  if (errors.length === 0 && Object.keys(sanitizedData).length === 0) {
    errors.push({
      field: 'body',
      message: 'Cần cung cấp ít nhất một tham số cấu hình hợp lệ để cập nhật',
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
