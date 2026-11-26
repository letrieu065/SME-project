/**
 * @file auth.controller.ts
 * @description Controller tiếp nhận và điều phối HTTP Request cho phân hệ Xác thực (Auth)
 * @module features/auth/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as authService from './auth.service';
import {
  validateLoginInput,
  validateForgotPasswordInput,
  validateResetPasswordInput,
  validateChangePasswordInput,
} from './auth.validation';
import { sendSuccess } from '../../utils/response.util';

export const login = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Xác thực dữ liệu đầu vào bằng validateLoginInput(req.body)
  // TODO: Gọi authService.login(req.body)
  // TODO: Trả về sendSuccess(res, 200, "Đăng nhập thành công.", result)
  // TODO: Bắt ngoại lệ và chuyển tiếp qua next(error)
  throw new Error('Method not implemented.');
};

export const logout = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy userId từ req.user?.sub
  // TODO: Gọi authService.logout(userId)
  // TODO: Trả về sendSuccess(res, 200, "Đăng xuất thành công khỏi hệ thống.")
  // TODO: Chuyển tiếp ngoại lệ qua next(error)
  throw new Error('Method not implemented.');
};

export const forgotPassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Xác thực email đầu vào bằng validateForgotPasswordInput(req.body)
  // TODO: Gọi authService.forgotPassword(req.body.email)
  // TODO: Trả về sendSuccess(res, 200, "Nếu email tồn tại, hướng dẫn đặt lại mật khẩu đã được gửi.")
  // TODO: Bắt ngoại lệ qua next(error)
  throw new Error('Method not implemented.');
};

export const resetPassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Xác thực dữ liệu bằng validateResetPasswordInput(req.body)
  // TODO: Gọi authService.resetPassword(req.body)
  // TODO: Trả về sendSuccess(res, 200, "Đặt lại mật khẩu thành công.")
  // TODO: Chuyển tiếp lỗi qua next(error)
  throw new Error('Method not implemented.');
};

export const changePassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy userId từ req.user?.sub
  // TODO: Xác thực dữ liệu bằng validateChangePasswordInput(req.body)
  // TODO: Gọi authService.changePassword(userId, req.body)
  // TODO: Trả về sendSuccess(res, 200, "Đổi mật khẩu thành công.")
  // TODO: Bắt ngoại lệ qua next(error)
  throw new Error('Method not implemented.');
};

export const getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy userId từ req.user?.sub
  // TODO: Gọi authService.getMe(userId)
  // TODO: Trả về sendSuccess(res, 200, "Lấy thông tin phiên làm việc thành công.", userProfile)
  // TODO: Chuyển tiếp lỗi qua next(error)
  throw new Error('Method not implemented.');
};
