/**
 * @file contract.validation.ts
 * @description Xác thực dữ liệu hợp đồng lao động
 * @module features/contract/validation
 */

import { CreateContractDto, UpdateContractDto } from './contract.types';
import { ValidationResult } from '../../types';

export const validateCreateContract = (data: any): ValidationResult<CreateContractDto> => {
  // TODO: Kiểm tra các trường bắt buộc, luongCoBan >= 0
  throw new Error('Method not implemented.');
};

export const validateUpdateContract = (data: any): ValidationResult<UpdateContractDto> => {
  // TODO: Kiểm tra các trường cập nhật hợp đồng
  throw new Error('Method not implemented.');
};
