/**
 * @file response.util.ts
 * @description Hàm tiện ích định dạng phản hồi chuẩn Unified Envelope Response viết bằng TypeScript
 * @module utils/response
 */

import { Response } from 'express';
import { SuccessEnvelope, PaginatedEnvelope, ErrorEnvelope, PaginationMeta, FieldError } from '../types';

/**
 * Đóng gói và gửi phản hồi thành công chuẩn Unified Envelope Response.
 *
 * @template T - Kiểu dữ liệu của payload trả về
 * @param res - Express Response object
 * @param statusCode - HTTP Status Code (200, 201, 204)
 * @param message - Thông điệp kết quả
 * @param data - Dữ liệu kết quả trả về
 * @returns Express Response
 */
export const sendSuccess = <T = any>(
  res: Response,
  statusCode: number = 200,
  message: string = 'Thành công',
  data: T | null = null
): Response => {
  // TODO: Chuẩn bị payload SuccessEnvelope<T> { success: true, statusCode, message, data, timestamp: new Date().toISOString() }
  // TODO: Gửi phản hồi JSON qua res.status(statusCode).json(payload)
  throw new Error('Method not implemented.');
};

/**
 * Đóng gói và gửi phản hồi dạng phân trang chuẩn (Paginated Response).
 *
 * @template T - Kiểu dữ liệu phần tử trong mảng danh sách
 * @param res - Express Response object
 * @param statusCode - HTTP Status Code (200)
 * @param message - Thông điệp kết quả
 * @param data - Danh sách các bản ghi của trang hiện tại
 * @param pagination - Thông tin phân trang { page, limit, totalRecords, totalPages }
 * @returns Express Response
 */
export const sendPaginated = <T = any>(
  res: Response,
  statusCode: number = 200,
  message: string = 'Lấy dữ liệu thành công',
  data: T[] = [],
  pagination: PaginationMeta = { page: 1, limit: 20, totalRecords: 0, totalPages: 0 }
): Response => {
  // TODO: Chuẩn bị payload PaginatedEnvelope<T> { success: true, statusCode, message, data, pagination, timestamp: new Date().toISOString() }
  // TODO: Gửi phản hồi JSON qua res.status(statusCode).json(payload)
  throw new Error('Method not implemented.');
};

/**
 * Đóng gói và gửi phản hồi thất bại chuẩn Unified Envelope Response.
 *
 * @param res - Express Response object
 * @param statusCode - HTTP Status Code (400, 401, 403, 404, 409, 422, 500)
 * @param errorCode - Mã lỗi nghiệp vụ (ví dụ: GPS_OUT_OF_BOUNDS, PERIOD_LOCKED, UNAUTHORIZED)
 * @param message - Thông báo lỗi mô tả người dùng
 * @param errors - Mảng chi tiết các trường vi phạm [{ field, message }]
 * @returns Express Response
 */
export const sendError = (
  res: Response,
  statusCode: number = 500,
  errorCode: string = 'INTERNAL_ERROR',
  message: string = 'Lỗi hệ thống',
  errors: FieldError[] = []
): Response => {
  // TODO: Chuẩn bị payload ErrorEnvelope { success: false, statusCode, errorCode, message, errors, timestamp: new Date().toISOString() }
  // TODO: Gửi phản hồi JSON qua res.status(statusCode).json(payload)
  throw new Error('Method not implemented.');
};
