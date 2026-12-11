/**
 * @file attendance.controller.ts
 * @description Controller điều phối yêu cầu cho phân hệ Chấm công GPS
 * @module features/attendance/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as attendanceService from './attendance.service';
import { validateCoordinates, validateTimesheetQuery } from './attendance.validation';
import { sendSuccess } from '../../utils/response.util';

export const checkIn = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.sub;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập không hợp lệ.',
      });
      return;
    }

    const validation = validateCoordinates(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      const isAccuracyError = validation.errors.some((e) => e.field === 'accuracy');
      res.status(isAccuracyError ? 422 : 400).json({
        success: false,
        message: isAccuracyError
          ? 'Sai số GPS vượt quá ngưỡng cho phép.'
          : 'Dữ liệu tọa độ chấm công không hợp lệ.',
        errors: validation.errors,
      });
      return;
    }

    const record = await attendanceService.checkIn(userId, validation.sanitizedData);

    sendSuccess(res, 201, 'Chấm công vào ca (check-in) thành công.', record);
  } catch (error) {
    next(error);
  }
};

export const checkOut = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.sub;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập không hợp lệ.',
      });
      return;
    }

    const validation = validateCoordinates(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      const isAccuracyError = validation.errors.some((e) => e.field === 'accuracy');
      res.status(isAccuracyError ? 422 : 400).json({
        success: false,
        message: isAccuracyError
          ? 'Sai số GPS vượt quá ngưỡng cho phép.'
          : 'Dữ liệu tọa độ chấm công không hợp lệ.',
        errors: validation.errors,
      });
      return;
    }

    const record = await attendanceService.checkOut(userId, validation.sanitizedData);

    sendSuccess(res, 200, 'Chấm công ra ca (check-out) thành công.', record);
  } catch (error) {
    next(error);
  }
  throw new Error('Method not implemented.');
};

export const getTodayAttendance = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.sub;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập không hợp lệ.',
      });
      return;
    }

    const todayStatus = await attendanceService.getTodayAttendance(userId);

    sendSuccess(res, 200, 'Lấy trạng thái chấm công hôm nay thành công.', todayStatus);
  } catch (error) {
    next(error);
  }
  throw new Error('Method not implemented.');
};

export const getMyTimesheet = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.sub;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập không hợp lệ.',
      });
      return;
    }

    const validation = validateTimesheetQuery(req.query);
    if (!validation.isValid || !validation.sanitizedData) {
      res.status(400).json({
        success: false,
        message: 'Tham số tháng/năm không hợp lệ.',
        errors: validation.errors,
      });
      return;
    }

    const timesheet = await attendanceService.getMyTimesheet(userId, validation.sanitizedData);

    sendSuccess(res, 200, 'Lấy bảng công cá nhân thành công.', timesheet);
  } catch (error) {
    next(error);
  }
};
