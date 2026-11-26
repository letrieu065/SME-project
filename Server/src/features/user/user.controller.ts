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

export const getAllUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Gọi userService.getAllUsers(req.query)
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};

export const updateUserStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy userId từ req.params.id, gọi userService.updateUserStatus
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};

export const resetPasswordByAdmin = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy userId từ req.params.id, gọi userService.resetPasswordByAdmin
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};
