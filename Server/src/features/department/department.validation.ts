/**
 * @file department.validation.ts
 * @description Xác thực dữ liệu phân hệ Cơ cấu tổ chức
 * @module features/department/validation
 */

import { z } from 'zod';
import { CreateDepartmentDto, UpdateDepartmentDto } from './department.types';
import { ValidationResult, FieldError } from '../../types';

const createDepartmentSchema: z.ZodType<CreateDepartmentDto> = z.object({
  maPB: z
    .string({ message: 'Mã phòng ban không được để trống' })
    .trim()
    .toUpperCase()
    .min(1, 'Mã phòng ban không được để trống')
    .max(20, 'Mã phòng ban tối đa 20 ký tự'),
  tenPB: z
    .string({ message: 'Tên phòng ban không được để trống' })
    .trim()
    .min(1, 'Tên phòng ban không được để trống')
    .max(100, 'Tên phòng ban tối đa 100 ký tự'),
  truongPhongMaNV: z
    .string({ message: 'Mã trưởng phòng phải là chuỗi ký tự' })
    .trim()
    .min(1, 'Mã trưởng phòng không được rỗng')
    .max(20, 'Mã trưởng phòng tối đa 20 ký tự')
    .optional(),
  moTa: z
    .string({ message: 'Mô tả phòng ban phải là chuỗi ký tự' })
    .trim()
    .max(500, 'Mô tả phòng ban tối đa 500 ký tự')
    .optional(),
});

const updateDepartmentSchema: z.ZodType<UpdateDepartmentDto> = z.object({
  tenPB: z
    .string({ message: 'Tên phòng ban phải là chuỗi ký tự' })
    .trim()
    .min(1, 'Tên phòng ban không được để trống')
    .max(100, 'Tên phòng ban tối đa 100 ký tự')
    .optional(),
  truongPhongMaNV: z
    .string({ message: 'Mã trưởng phòng phải là chuỗi ký tự' })
    .trim()
    .min(1, 'Mã trưởng phòng không được rỗng')
    .max(20, 'Mã trưởng phòng tối đa 20 ký tự')
    .optional(),
  moTa: z
    .string({ message: 'Mô tả phòng ban phải là chuỗi ký tự' })
    .trim()
    .max(500, 'Mô tả phòng ban tối đa 500 ký tự')
    .optional(),
});

function parseWithSchema<T>(schema: z.ZodType<T>, data: unknown): ValidationResult<T> {
  const result = schema.safeParse(data);

  if (!result.success) {
    const errors: FieldError[] = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return { isValid: false, errors };
  }

  return {
    isValid: true,
    sanitizedData: result.data,
    errors: [],
  };
}

export const validateCreateDepartment = (
  data: unknown
): ValidationResult<CreateDepartmentDto> => {
  return parseWithSchema(createDepartmentSchema, data);
};

export const validateUpdateDepartment = (
  data: unknown
): ValidationResult<UpdateDepartmentDto> => {
  return parseWithSchema(updateDepartmentSchema, data);
};