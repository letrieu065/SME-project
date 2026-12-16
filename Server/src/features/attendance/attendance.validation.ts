/**
 * @file attendance.validation.ts
 * @description Xác thực dữ liệu GPS và tham số bảng công
 * @module features/attendance/validation
 */

import { z } from 'zod';
import { CheckInDto, TimesheetQueryDto } from './attendance.types';
import { ValidationResult, FieldError } from '../../types';

const coordinatesSchema: z.ZodType<CheckInDto> = z.object({
  latitude: z
    .number({ message: 'Vĩ độ (latitude) phải là số' })
    .min(-90, 'Vĩ độ không hợp lệ (từ -90 đến 90)')
    .max(90, 'Vĩ độ không hợp lệ (từ -90 đến 90)'),
  longitude: z
    .number({ message: 'Kinh độ (longitude) phải là số' })
    .min(-180, 'Kinh độ không hợp lệ (từ -180 đến 180)')
    .max(180, 'Kinh độ không hợp lệ (từ -180 đến 180)'),
  accuracy: z
    .number({ message: 'Sai số GPS (accuracy) phải là số' })
    .positive('Sai số GPS phải lớn hơn 0')
    .max(50, 'Tín hiệu GPS yếu (sai số vượt quá 50m). Vui lòng di chuyển ra khu vực thoáng hơn.'),
});

const timesheetQuerySchema: z.ZodType<TimesheetQueryDto> = z.object({
  thang: z.coerce
    .number({ message: 'Tháng phải là số nguyên' })
    .int('Tháng phải là số nguyên')
    .min(1, 'Tháng phải từ 1 đến 12')
    .max(12, 'Tháng phải từ 1 đến 12'),
  nam: z.coerce
    .number({ message: 'Năm phải là số nguyên' })
    .int('Năm phải là số nguyên')
    .min(2020, 'Năm không hợp lệ')
    .max(2100, 'Năm không hợp lệ'),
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

export const validateCoordinates = (data: unknown): ValidationResult<CheckInDto> => {
  return parseWithSchema(coordinatesSchema, data);
};

export const validateTimesheetQuery = (query: unknown): ValidationResult<TimesheetQueryDto> => {
  const raw = (query && typeof query === 'object' ? query : {}) as Record<string, unknown>;
  const vnNow = new Date(Date.now() + 7 * 60 * 60 * 1000);

  const normalizedQuery = {
    thang: raw.thang ?? vnNow.getUTCMonth() + 1,
    nam: raw.nam ?? vnNow.getUTCFullYear(),
  };

  return parseWithSchema(timesheetQuerySchema, normalizedQuery);
};
