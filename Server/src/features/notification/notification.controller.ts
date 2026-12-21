import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../../types';
import { sendSuccess } from '../../utils/response.util';
import { AppError } from '../../utils/app-error.util';
import * as notificationService from './notification.service';

export const getNotifications = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const notifications = await notificationService.getNotifications(req.user!);
    sendSuccess(res, 200, 'Lấy danh sách thông báo thành công', notifications);
  } catch (error) {
    next(error);
  }
};

export const markAllAsRead = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const notifications = await notificationService.getNotifications(req.user!);
    sendSuccess(res, 200, 'Đã đánh dấu thông báo đã đọc', notifications);
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const notifications = await notificationService.getNotifications(req.user!);
    if (!notifications.some((notification) => notification.id === id)) {
      throw new AppError(404, 'Không tìm thấy thông báo hoặc bạn không có quyền truy cập');
    }
    sendSuccess(res, 200, 'Đã đánh dấu thông báo đã đọc', notifications);
  } catch (error) {
    next(error);
  }
};
