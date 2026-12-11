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
    const val = Number(data.mucGiamTruBanThan);
    if (!Number.isFinite(val) || val < 0) {
      errors.push({ field: 'mucGiamTruBanThan', message: 'Mức giảm trừ bản thân phải là số không âm' });
    } else {
      sanitizedData.mucGiamTruBanThan = val;
    }
  }

  if (data.mucGiamTruPhuThuoc !== undefined) {
    const val = Number(data.mucGiamTruPhuThuoc);
    if (!Number.isFinite(val) || val < 0) {
      errors.push({ field: 'mucGiamTruPhuThuoc', message: 'Mức giảm trừ người phụ thuộc phải là số không âm' });
    } else {
      sanitizedData.mucGiamTruPhuThuoc = val;
    }
  }

  if (data.tyLeBaoHiemBatBuoc !== undefined) {
    const val = Number(data.tyLeBaoHiemBatBuoc);
    if (!Number.isFinite(val) || val < 0 || val > 1) {
      errors.push({ field: 'tyLeBaoHiemBatBuoc', message: 'Tỷ lệ bảo hiểm bắt buộc phải nằm trong khoảng [0, 1]' });
    } else {
      sanitizedData.tyLeBaoHiemBatBuoc = val;
    }
  }

  if (data.heSoLuongOT !== undefined) {
    const val = Number(data.heSoLuongOT);
    if (!Number.isFinite(val) || val <= 0) {
      errors.push({ field: 'heSoLuongOT', message: 'Hệ số lương OT phải lớn hơn 0' });
    } else {
      sanitizedData.heSoLuongOT = val;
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
    const val = Number(data.thoiGianChoPhepTrePhut);
    if (!Number.isInteger(val) || val < 0) {
      errors.push({ field: 'thoiGianChoPhepTrePhut', message: 'Thời gian cho phép trễ (phút) phải là số nguyên không âm' });
    } else {
      sanitizedData.thoiGianChoPhepTrePhut = val;
    }
  }

  if (data.soNgayPhepNamMacDinh !== undefined) {
    const val = Number(data.soNgayPhepNamMacDinh);
    if (!Number.isFinite(val) || val < 0) {
      errors.push({ field: 'soNgayPhepNamMacDinh', message: 'Số ngày phép năm mặc định phải là số không âm' });
    } else {
      sanitizedData.soNgayPhepNamMacDinh = val;
    }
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
