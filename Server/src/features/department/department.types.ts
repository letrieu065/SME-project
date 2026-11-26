/**
 * @file department.types.ts
 * @description Định nghĩa các kiểu dữ liệu cho phân hệ Cơ cấu tổ chức (Department)
 * @module features/department/types
 */

export interface CreateDepartmentDto {
  maPB: string;
  tenPB: string;
  truongPhongMaNV?: string;
  moTa?: string;
}

export interface UpdateDepartmentDto {
  tenPB?: string;
  truongPhongMaNV?: string;
  moTa?: string;
}

export interface DepartmentResponse {
  maPB: string;
  tenPB: string;
  truongPhongMaNV?: string | null;
  tenTruongPhong?: string | null;
  moTa?: string | null;
  soNhanVien?: number;
}
