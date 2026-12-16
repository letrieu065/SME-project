/**
 * @file contract.validation.ts
 * @description Xác thực dữ liệu hợp đồng lao động
 * @module features/contract/validation
 */

import { z } from 'zod';
import { CreateContractDto, UpdateContractDto } from './contract.types';
import { ValidationResult, FieldError, ContractType } from '../../types';

const isValidDateString = (val: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const date = new Date(`${val}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(val);
};

const dateStringRule = (fieldName: string) =>
  z
    .string({ message: `${fieldName} không được để trống` })
    .trim()
    .refine(isValidDateString, {
      message: `${fieldName} phải đúng định dạng YYYY-MM-DD và là ngày hợp lệ`,
    });

// Tương thích với enum/union ContractType khai báo trong ../../types
const contractTypeRule = z.enum(
  ['THU_VIEC', 'XAC_DINH_THOI_HAN', 'KHONG_XAC_DINH_THOI_HAN'],
  { message: 'Loại hợp đồng không hợp lệ (THU_VIEC, XAC_DINH_THOI_HAN, KHONG_XAC_DINH_THOI_HAN)' }
);

const createContractSchema: z.ZodType<CreateContractDto> = z
  .object({
    maHopDong: z
      .string({ message: 'Mã hợp đồng không được để trống' })
      .trim()
      .min(1, 'Mã hợp đồng không được để trống')
      .max(20, 'Mã hợp đồng tối đa 20 ký tự'),
    maNV: z
      .string({ message: 'Mã nhân viên không được để trống' })
      .trim()
      .min(1, 'Mã nhân viên không được để trống')
      .max(20, 'Mã nhân viên tối đa 20 ký tự'),
    loai: contractTypeRule,
    ngayBatDau: dateStringRule('Ngày bắt đầu'),
    ngayKetThuc: dateStringRule('Ngày kết thúc').optional(),
    luongCoBan: z
      .number({ message: 'Lương cơ bản phải là số' })
      .min(0, 'Lương cơ bản phải lớn hơn hoặc bằng 0'),
    phuCap: z
      .number({ message: 'Phụ cấp phải là số' })
      .min(0, 'Phụ cấp phải lớn hơn hoặc bằng 0')
      .optional(),
  })
  .refine(
    (data) =>
      !data.ngayKetThuc ||
      new Date(`${data.ngayKetThuc}T00:00:00.000Z`) >=
        new Date(`${data.ngayBatDau}T00:00:00.000Z`),
    {
      message: 'Ngày kết thúc không được nhỏ hơn ngày bắt đầu',
      path: ['ngayKetThuc'],
    }
  );

const updateContractSchema: z.ZodType<UpdateContractDto> = z.object({
  loai: contractTypeRule.optional(),
  ngayKetThuc: dateStringRule('Ngày kết thúc').optional(),
  luongCoBan: z
    .number({ message: 'Lương cơ bản phải là số' })
    .min(0, 'Lương cơ bản phải lớn hơn hoặc bằng 0')
    .optional(),
  phuCap: z
    .number({ message: 'Phụ cấp phải là số' })
    .min(0, 'Phụ cấp phải lớn hơn hoặc bằng 0')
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

export const validateCreateContract = (data: unknown): ValidationResult<CreateContractDto> => {
  return parseWithSchema(createContractSchema, data);
};

export const validateUpdateContract = (data: unknown): ValidationResult<UpdateContractDto> => {
  return parseWithSchema(updateContractSchema, data);
};