/**
 * @file user.validation.ts
 * @description Xác thực dữ liệu phân hệ Quản trị tài khoản
 * @module features/user/validation
 */

import { UpdateUserStatusDto } from './user.types';
import { ValidationResult } from '../../types';

export const validateUpdateUserStatus = (data: any): ValidationResult<UpdateUserStatusDto> => {
  // TODO: Kiểm tra status phải thuộc ['HOAT_DONG', 'BI_KHOA']
  throw new Error('Method not implemented.');
};
