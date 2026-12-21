/**
 * @file employee.types.ts
 * @description Định nghĩa các kiểu dữ liệu cho phân hệ Hồ sơ nhân sự
 * @module features/employee/types
 */

import { Gender, Role, EmployeeStatus, PaginationMeta } from '../../types';

export interface CreateEmployeeDto {
  maNV: string;
  ten: string;
  cccd: string;
  mail: string;
  diaChi: string;
  gioiTinh: Gender;
  ngaySinh: string;
  soDienThoai: string;
  ngayVaoLam: string;
  soPhepNamConLai?: number;
  soNguoiPhuThuoc?: number;
  maPB: string;
  roles?: Role[];
}

export interface UpdateMyProfileDto {
  soDienThoai?: string;
  diaChi?: string;
  anhDaiDien?: string;
}

export interface UpdateEmployeeDto {
  ten?: string;
  cccd?: string;
  mail?: string;
  diaChi?: string;
  gioiTinh?: Gender;
  ngaySinh?: string;
  soDienThoai?: string;
  ngayVaoLam?: string;
  chucVu?: string;
  maPB?: string;
  vaiTro?: Role;
  trangThai?: EmployeeStatus;
}

export interface GetEmployeesQueryDto {
  page?: number;
  limit?: number;
  keyword?: string;
  maPB?: string;
  trangThai?: EmployeeStatus;
}

export interface EmployeeResponse {
  maNV: string;
  ten: string;
  mail: string;
  cccd?: string;
  soDienThoai: string;
  diaChi: string;
  gioiTinh: Gender;
  ngaySinh: string;
  ngayVaoLam: string;
  soPhepNamConLai: number;
  soNguoiPhuThuoc: number;
  maPB: string;
  tenPB?: string;
  chucVu?: string;
  trangThai: EmployeeStatus;
  roles: Role[];
  hopDongs?: Array<{
    maHopDong: string;
    loai: string;
    ngayBatDau: string;
    ngayKetThuc: string | null;
    luongCoBan: number;
    phuCap: number;
    trangThai: string;
  }>;
  emailDeliveryStatus?: 'SENT' | 'PENDING_RETRY';
}

export interface PaginatedEmployeesResponse {
  employees: EmployeeResponse[];
  pagination: PaginationMeta;
}
