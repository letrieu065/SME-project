/**
 * @file department.service.ts
 * @description Tầng nghiệp vụ quản lý phòng ban và bổ nhiệm trưởng phòng
 * @module features/department/service
 */

import { CreateDepartmentDto, UpdateDepartmentDto, DepartmentResponse } from './department.types';

export const getAllDepartments = async (): Promise<DepartmentResponse[]> => {
  // TODO: Truy vấn danh sách phòng ban từ bảng PhongBan trong CSDL
  // TODO: JOIN với NhanVien lấy tên Trưởng phòng
  // TODO: Đếm số lượng nhân viên trong từng phòng ban
  throw new Error('Method not implemented.');
};

export const createDepartment = async (departmentData: CreateDepartmentDto): Promise<DepartmentResponse> => {
  // TODO: Kiểm tra tính duy nhất của maPB
  // TODO: Tạo bản ghi trong bảng PhongBan
  // TODO: Nếu có truongPhongMaNV -> gán vai trò MANAGER
  throw new Error('Method not implemented.');
};

export const updateDepartment = async (
  maPB: string,
  updateData: UpdateDepartmentDto
): Promise<DepartmentResponse> => {
  // TODO: Cập nhật thông tin phòng ban trong CSDL
  throw new Error('Method not implemented.');
};

export const deleteDepartment = async (maPB: string): Promise<{ message: string }> => {
  // TODO: Kiểm tra nếu phòng ban còn nhân viên -> throw 409 Conflict
  // TODO: Xóa bản ghi PhongBan
  throw new Error('Method not implemented.');
};
