/**
 * @file response.util.ts
 * @description Hàm tiện ích định dạng phản hồi chuẩn Unified Envelope Response viết bằng TypeScript
 * @module utils/response
 */

import { Response } from 'express';
import { SuccessEnvelope, PaginatedEnvelope, ErrorEnvelope, PaginationMeta, FieldError } from '../types';

export const sendSuccess = <T = any>(
  res: Response,
  statusCode: number = 200,
  message: string = 'Thành công',
  data: T | null = null
): Response => {
  const payload: SuccessEnvelope<T | null> = {
    success: true,
    statusCode,
    message,
    data,
    timestamp: new Date().toISOString(),
  };
  return res.status(statusCode).json(payload);
};

export const sendPaginated = <T = any>(
  res: Response,
  statusCode: number = 200,
  message: string = 'Lấy dữ liệu thành công',
  data: T[] = [],
  pagination: PaginationMeta = { page: 1, limit: 20, totalRecords: 0, totalPages: 0 }
): Response => {
  const payload: PaginatedEnvelope<T> = {
    success: true,
    statusCode,
    message,
    data,
    pagination,
    timestamp: new Date().toISOString(),
  };
  return res.status(statusCode).json(payload);
};

export const sendError = (
  res: Response,
  statusCode: number = 500,
  errorCode: string = 'INTERNAL_ERROR',
  message: string = 'Lỗi hệ thống',
  errors: FieldError[] = []
): Response => {
  const payload: ErrorEnvelope = {
    success: false,
    statusCode,
    errorCode,
    message,
    errors,
    timestamp: new Date().toISOString(),
  };
  return res.status(statusCode).json(payload);
};
