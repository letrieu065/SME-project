/**
 * @file export.types.ts
 * @description Kiểu dữ liệu cho phân hệ Kết xuất tài liệu điện tử
 * @module features/export/types
 */

export interface ExportPeriodQueryDto {
  thang: number;
  nam: number;
}

export interface PayslipPdfParamsDto {
  maNV: string;
  kiLuong: string;
}
