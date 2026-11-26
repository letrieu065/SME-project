/**
 * @file request.controller.ts
 * @description Controller tiếp nhận yêu cầu cho phân hệ Đơn từ & Phê duyệt quy trình
 * @module features/request/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as requestService from './request.service';
import { validateCreateRequest, validateReviewRequest } from './request.validation';
import { sendSuccess } from '../../utils/response.util';

export const createRequest = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy userId từ req.user!.sub, gọi requestService.createRequest
  // TODO: Trả về sendSuccess(...) mã 201 Created
  throw new Error('Method not implemented.');
};

export const getPendingRequests = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Gọi requestService.getPendingRequests(req.user!, req.query)
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};

export const reviewRequest = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy requestId từ req.params.id, gọi requestService.reviewRequest
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};
