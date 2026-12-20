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
  soDienThoai: string;
  diaChi: string;
  gioiTinh: Gender;
  ngaySinh: string;
  ngayVaoLam: string;
  soPhepNamConLai: number;
  soNguoiPhuThuoc: number;
  maPB: string;
  tenPB?: string;
  trangThai: EmployeeStatus;
  roles: Role[];
  emailDeliveryStatus?: 'SENT' | 'PENDING_RETRY';
}

export interface PaginatedEmployeesResponse {
  employees: EmployeeResponse[];
  pagination: PaginationMeta;
}
