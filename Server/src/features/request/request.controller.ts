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
import { AppError } from '../../utils/app-error.util';

export const createRequest = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validation = validateCreateRequest(req.body, req.file);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Dữ liệu đơn từ không hợp lệ', validation.errors);
    }

    const result = await requestService.createRequest(req.user!.sub, validation.sanitizedData, req.file);
    sendSuccess(res, 201, 'Gửi đơn từ thành công', result);
  } catch (error) {
    next(error);
  }
};

export const getPendingRequests = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await requestService.getPendingRequests(req.user!, req.query);
    sendSuccess(res, 200, 'Lấy danh sách đơn chờ duyệt thành công', result);
  } catch (error) {
    next(error);
  }
};

export const reviewRequest = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const requestId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const validation = validateReviewRequest(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Dữ liệu phê duyệt không hợp lệ', validation.errors);
    }

    const result = await requestService.reviewRequest(requestId, req.user!, validation.sanitizedData);
    sendSuccess(res, 200, 'Xử lý đơn từ thành công', result);
  } catch (error) {
    next(error);
  }
};

export const getMyRequests = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await requestService.getMyRequests(req.user!.sub);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};