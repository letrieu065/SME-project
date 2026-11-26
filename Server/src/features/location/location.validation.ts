/**
 * @file location.validation.ts
 * @description Xác thực dữ liệu phân hệ Địa điểm văn phòng GPS
 * @module features/location/validation
 */

import { UpdateLocationDto } from './location.types';
import { ValidationResult } from '../../types';

export const validateUpdateLocation = (data: any): ValidationResult<UpdateLocationDto> => {
  // TODO: Kiểm tra viDo, kinhDo, banKinhChoPhep > 0
  throw new Error('Method not implemented.');
};
