/**
 * @file export.validation.ts
 * @description Lược đồ xác thực tham số cho phân hệ Kết xuất tài liệu
 * @module features/export/validation
 */

import { ExportPeriodQueryDto, PayslipPdfParamsDto } from './export.types';
import { ValidationResult } from '../../types';

export const validateExportQuery = (query: any): ValidationResult<ExportPeriodQueryDto> => {
  // TODO: Kiểm tra thang (1-12) và nam
  throw new Error('Method not implemented.');
};

export const validatePayslipPdfParams = (maNV: string, kiLuong: string): ValidationResult<PayslipPdfParamsDto> => {
  // TODO: Kiểm tra maNV và kiLuong
  throw new Error('Method not implemented.');
};
