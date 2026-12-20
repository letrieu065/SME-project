/**
 * @file attendance.types.ts
 * @description Kiểu dữ liệu cho phân hệ Chấm công GPS Server-side
 * @module features/attendance/types
 */

import { AttendanceStatus } from '../../types';

export interface CheckInDto {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export interface CheckOutDto {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export interface AttendanceRecordResponse {
  maChamCong: string;
  ngayLamViec: string;
  checkinTime: string | null;
  checkOutTime?: string | null;
  khoangCachCheckIn: number;
  khoangCachCheckOut?: number | null;
  trangThaiCheckIn: AttendanceStatus;
  trangThaiCheckOut?: AttendanceStatus | null;
  trangThai?: AttendanceStatus;
  soGioLamViec?: number;
  soCong?: number;
  ot?: number;
  isDiMuon: boolean;
  isVeSom?: boolean;
}

export interface AttendanceTodayResponse {
  trangThaiCa: 'CHUA_CHAM_CONG' | 'DANG_TRONG_CA' | 'DA_HOAN_THANH';
  banGhi?: AttendanceRecordResponse | null;
}

export interface TimesheetQueryDto {
  thang: number;
  nam: number;
}

export interface MonthlyTimesheetSummaryResponse {
  thang: number;
  nam: number;
  tongCongThucTe: number;
  soLanDiMuon: number;
  soLanVeSom: number;
  soNgayCongLoi: number;
  danhSachChiTiet: AttendanceRecordResponse[];
}
