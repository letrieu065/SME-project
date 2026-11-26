/**
 * @file department.validation.ts
 * @description Xác thực dữ liệu phân hệ Cơ cấu tổ chức
 * @module features/department/validation
 */

import { CreateDepartmentDto, UpdateDepartmentDto } from './department.types';
import { ValidationResult } from '../../types';

export const validateCreateDepartment = (data: any): ValidationResult<CreateDepartmentDto> => {
  // TODO: Kiểm tra maPB, tenPB
  throw new Error('Method not implemented.');
};

export const validateUpdateDepartment = (data: any): ValidationResult<UpdateDepartmentDto> => {
  // TODO: Kiểm tra các trường cập nhật
  throw new Error('Method not implemented.');
};
