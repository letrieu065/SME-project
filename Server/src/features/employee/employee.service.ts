/**
 * @file employee.service.ts
 * @description Tầng nghiệp vụ quản lý hồ sơ nhân sự, tiếp nhận nhân sự qua Transaction và phân quyền dữ liệu
 * @module features/employee/service
 */

import {
  CreateEmployeeDto,
  UpdateMyProfileDto,
  GetEmployeesQueryDto,
  EmployeeResponse,
  PaginatedEmployeesResponse,
} from './employee.types';
import { JwtUserPayload } from '../../types';

export const getAllEmployees = async (
  queryParams: GetEmployeesQueryDto,
  currentUser: JwtUserPayload
): Promise<PaginatedEmployeesResponse> => {
  // TODO: HR/ADMIN xem tất cả; MANAGER tự động chèn where.maPB = currentUser.maPB
  // TODO: Lọc theo keyword, trangThai và phân trang
  throw new Error('Method not implemented.');
};

export const getEmployeeById = async (
  maNV: string,
  currentUser: JwtUserPayload
): Promise<EmployeeResponse> => {
  // TODO: Truy vấn hồ sơ nhân viên, kiểm tra quyền xem (BOLA)
  throw new Error('Method not implemented.');
};

export const createEmployee = async (employeeData: CreateEmployeeDto): Promise<EmployeeResponse> => {
  // TODO: Chạy ACID Transaction: Kiểm tra trùng lặp -> Tạo NhanVien -> Tạo TaiKhoan Bcrypt -> Gán Role
  throw new Error('Method not implemented.');
};

export const updateMyProfile = async (
  userId: string,
  sanitizedData: UpdateMyProfileDto
): Promise<EmployeeResponse> => {
  // TODO: Cập nhật các trường Whitelist vào bảng NhanVien
  throw new Error('Method not implemented.');
};
