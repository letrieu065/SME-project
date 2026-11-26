/**
 * @file location.types.ts
 * @description Kiểu dữ liệu cho phân hệ Địa điểm chấm công GPS
 * @module features/location/types
 */

export interface UpdateLocationDto {
  tenDiaDiem?: string;
  viDo: number;
  kinhDo: number;
  banKinhChoPhep: number;
  gpsTolerance?: number;
  trangThai?: 'HOAT_DONG' | 'NGUNG_HOAT_DONG';
}

export interface LocationResponse {
  maDiaDiem: string;
  tenDiaDiem: string;
  viDo: number;
  kinhDo: number;
  banKinhChoPhep: number;
  gpsTolerance: number;
  trangThai: string;
}
