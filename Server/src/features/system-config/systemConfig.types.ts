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
}

export interface SystemConfigResponse {
  [key: string]: string | number;
}
