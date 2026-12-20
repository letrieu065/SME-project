/**
 * @file request.types.ts
 * @description Kiểu dữ liệu cho phân hệ Đơn từ & Phê duyệt quy trình
 * @module features/request/types
 */

import { RequestType, RequestStatus, LeaveShift } from '../../types';

export interface CreateRequestDto {
  loai: RequestType;
  ngayBatDau: string;
  ngayKetThuc: string;
  buoiNghi?: LeaveShift;
  lyDo: string;
  soGioOT?: number;
  isEmergency?: boolean;
  maChamCong?: string;
}

export interface ReviewRequestDto {
  action: 'APPROVE' | 'REJECT';
  lyDoTuChoi?: string;
}

export interface RequestResponse {
  maDon: string;
  maNV: string;
  tenNV?: string;
  maPB?: string;
  loai: RequestType;
  ngayBatDau: string;
  ngayKetThuc: string;
  buoiNghi?: LeaveShift;
  soNgayNghi?: number;
  soGioOT?: number;
  lyDo: string;
  anhMinhChung?: string | null;
  trangThai: RequestStatus;
  nguoiDuyetMaNV?: string | null;
  lyDoTuChoi?: string | null;
  ngayGui: string;
  ngayDuyet?: string | null;
  maChamCong?: string | null;
}
