/**
 * @file systemConfig.controller.ts
 * @description Controller tiếp nhận yêu cầu cho phân hệ Cấu hình hệ thống
 * @module features/system-config/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as systemConfigService from './systemConfig.service';
import { validatePermissions, validateSystemConfigs } from './systemConfig.validation';
import { sendSuccess } from '../../utils/response.util';
import { AppError } from '../../utils/app-error.util';

export const getSystemConfigs = async (_req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const configs = await systemConfigService.getSystemConfigs();
    sendSuccess(res, 200, 'Lấy cấu hình hệ thống thành công', configs);
  } catch (error) {
    next(error);
  }
};

export const updateSystemConfigs = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validation = validateSystemConfigs(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Dữ liệu cấu hình hệ thống không hợp lệ', validation.errors);
    }

    const updatedConfigs = await systemConfigService.updateSystemConfigs(validation.sanitizedData);
    sendSuccess(res, 200, 'Cập nhật cấu hình hệ thống thành công', updatedConfigs);
  } catch (error) {
    next(error);
  }
};

export const getPermissions = async (_req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const permissions = await systemConfigService.getPermissions();
    sendSuccess(res, 200, 'Lấy ma trận phân quyền thành công', permissions);
  } catch (error) {
    next(error);
  }
};

export const updatePermissions = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validation = validatePermissions(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Dữ liệu phân quyền không hợp lệ', validation.errors);
    }
    const permissions = await systemConfigService.updatePermissions(validation.sanitizedData);
    sendSuccess(res, 200, 'Lưu ma trận phân quyền thành công', permissions);
  } catch (error) {
    next(error);
  }
};
