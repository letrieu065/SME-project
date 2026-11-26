/**
 * @file systemConfig.controller.ts
 * @description Controller tiếp nhận yêu cầu cho phân hệ Cấu hình hệ thống
 * @module features/system-config/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as systemConfigService from './systemConfig.service';
import { sendSuccess } from '../../utils/response.util';

export const getSystemConfigs = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Gọi systemConfigService.getSystemConfigs()
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};

export const updateSystemConfigs = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Gọi systemConfigService.updateSystemConfigs(req.body)
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};
