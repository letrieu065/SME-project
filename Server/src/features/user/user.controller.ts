/**
 * @file user.controller.ts
 * @description Controller tiếp nhận yêu cầu cho phân hệ Quản trị tài khoản
 * @module features/user/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as userService from './user.service';
import { validateUpdateUserStatus } from './user.validation';
import { sendSuccess } from '../../utils/response.util';
import { AppError } from '../../utils/app-error.util';

export const getAllUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const users = await userService.getAllUsers(req.query);
    sendSuccess(res, 200, 'Lấy danh sách tài khoản thành công', users);
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const validation = validateUpdateUserStatus(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Dữ liệu cập nhật trạng thái không hợp lệ', validation.errors);
    }

    const updatedUser = await userService.updateUserStatus(
      userId,
      validation.sanitizedData.status,
      req.user
    );
    sendSuccess(res, 200, 'Cập nhật trạng thái tài khoản thành công', updatedUser);
  } catch (error) {
    next(error);
  }
};

export const resetPasswordByAdmin = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const result = await userService.resetPasswordByAdmin(userId, req.user);
    sendSuccess(res, 200, result.message, result);
  } catch (error) {
    next(error);
  }
};
