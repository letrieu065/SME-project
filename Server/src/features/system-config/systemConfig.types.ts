/**
 * @file systemConfig.types.ts
 * @description Kiểu dữ liệu cho phân hệ Cấu hình động hệ thống (NFR-1)
 * @module features/system-config/types
 */

export interface SystemConfigDto {
  mucGiamTruBanThan?: number;
  mucGiamTruPhuThuoc?: number;
  tyLeBaoHiemBatBuoc?: number;
  heSoLuongOT?: number;
  gioBatDauCa?: string;
  gioKetThucCa?: string;
  thoiGianChoPhepTrePhut?: number;
  soNgayPhepNamMacDinh?: number;
  viDoCongTy?: number;
  kinhDoCongTy?: number;
  officeRadiusMeters?: number;
  gpsMaxAccuracyMeters?: number;
  gpsToleranceMeters?: number;
}

export interface SystemConfigResponse {
  [key: string]: string | number;
}

export type PermissionLevel = 'full' | 'department' | 'none';
export type PermissionRoleLabel = 'Quản trị viên' | 'Nhân sự' | 'Quản lý' | 'Kế toán' | 'Nhân viên';
export type PermissionModuleName = 'Nhân sự' | 'Yêu cầu' | 'Chấm công' | 'Tiền lương';

export interface PermissionFeatureRow {
  id: string;
  module: PermissionModuleName;
  featureName: string;
  levels: Record<PermissionRoleLabel, PermissionLevel>;
}
