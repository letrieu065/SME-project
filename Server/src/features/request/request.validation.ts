/**
 * @file request.validation.ts
 * @description Xác thực dữ liệu nộp đơn và duyệt đơn
 * @module features/request/validation
 */

import { CreateRequestDto, ReviewRequestDto } from './request.types';
import { ValidationResult } from '../../types';

export const validateCreateRequest = (data: any, file?: any): ValidationResult<CreateRequestDto> => {
  // TODO: Kiểm tra loai đơn, ngày bắt đầu/kết thúc, file minh chứng cho NGHI_OM, soGioOT cho LAM_THEM_GIO_OT
  throw new Error('Method not implemented.');
};

export const validateReviewRequest = (data: any): ValidationResult<ReviewRequestDto> => {
  // TODO: Kiểm tra action 'APPROVE' | 'REJECT', nếu REJECT bắt buộc có lyDoTuChoi
  throw new Error('Method not implemented.');
};
