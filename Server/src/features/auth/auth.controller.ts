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
  try {
    const validation = validateLoginInput(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      res.status(400).json({
        success: false,
        message: 'Dữ liệu đăng nhập không hợp lệ.',
        errors: validation.errors,
      });
      return;
    }

    const result = await authService.login(validation.sanitizedData);

    sendSuccess(res, 200, 'Đăng nhập thành công.', result);
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const maNV = req.user?.sub;
    if (!maNV) {
      res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập không hợp lệ.',
      });
      return;
    }

    await authService.logout(maNV);

    sendSuccess(res, 200, 'Đăng xuất thành công.');
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validation = validateForgotPasswordInput(req.body);
      if (!validation.isValid || !validation.sanitizedData) {
        res.status(400).json({
          success: false,
          message: 'Email không hợp lệ.',
          errors: validation.errors,
        });
        return;
      }
    await authService.forgotPassword(validation.sanitizedData.email);
    sendSuccess(
        res,
        200,
        'Nếu email tồn tại, hướng dẫn đặt lại mật khẩu đã được gửi.'
      );
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validation = validateResetPasswordInput(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      res.status(400).json({
        success: false,
        message: 'Dữ liệu đặt lại mật khẩu không hợp lệ.',
        errors: validation.errors,
      });
      return;
    }

    await authService.resetPassword(validation.sanitizedData);

    sendSuccess(res, 200, 'Đặt lại mật khẩu thành công.');
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.sub;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập không hợp lệ.',
      });
      return;
    }

    const validation = validateChangePasswordInput(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      res.status(400).json({
        success: false,
        message: 'Dữ liệu đổi mật khẩu không hợp lệ.',
        errors: validation.errors,
      });
      return;
    }

    await authService.changePassword(userId, validation.sanitizedData);

    sendSuccess(res, 200, 'Đổi mật khẩu thành công.');
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.sub;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập không hợp lệ.',
      });
      return;
    }

    const userProfile = await authService.getMe(userId);

    sendSuccess(
      res,
      200,
      'Lấy thông tin phiên làm việc thành công.',
      userProfile
    );
  } catch (error) {
    next(error);
  }
};
