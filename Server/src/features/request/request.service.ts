/**
 * @file request.service.ts
 * @description Tầng nghiệp vụ Động cơ Quản lý Đơn từ, Định tuyến phân cấp và Giao dịch trừ phép
 * @module features/request/service
 */

import { CreateRequestDto, ReviewRequestDto, RequestResponse } from './request.types';
import { JwtUserPayload, UploadedFile } from '../../types';

export const createRequest = async (
  userId: string,
  requestData: CreateRequestDto,
  file?: UploadedFile
): Promise<RequestResponse> => {
  // TODO: Kiểm tra quỹ phép nếu là NGHI_PHEP_NAM; nếu thiếu throw 422
  // TODO: Kiểm tra thời hạn nộp trước 3 ngày hoặc cờ isEmergency bù 24h
  // TODO: Lưu bản ghi Don vào CSDL với trạng thái CHO_DUYET
  throw new Error('Method not implemented.');
};

export const getPendingRequests = async (
  currentUser: JwtUserPayload,
  query: any
): Promise<RequestResponse[]> => {
  // TODO: MANAGER chỉ xem đơn cấp dưới phòng mình (không xem đơn của chính mình)
  // TODO: DIRECTOR / ADMIN xem đơn của cấp Trưởng phòng và HR
  throw new Error('Method not implemented.');
};

export const reviewRequest = async (
  requestId: string,
  currentUser: JwtUserPayload,
  reviewData: ReviewRequestDto
): Promise<RequestResponse> => {
  // TODO: Chạy ACID Transaction:
  // - Nếu REJECT: cập nhật TU_CHOI và lyDoTuChoi
  // - Nếu APPROVE: cập nhật DA_DUYET, nếu NGHI_PHEP_NAM trừ SoPhepNamConLai, nếu GIAI_TRINH cập nhật ChamCong thành HOP_LE
  throw new Error('Method not implemented.');
};
