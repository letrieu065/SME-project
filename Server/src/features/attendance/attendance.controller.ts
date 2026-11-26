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
  // TODO: Lấy userId từ req.user!.sub, xác thực tọa độ, gọi attendanceService.checkIn
  // TODO: Trả về sendSuccess(...) mã 201 Created
  throw new Error('Method not implemented.');
};

export const checkOut = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy userId từ req.user!.sub, gọi attendanceService.checkOut
  // TODO: Trả về sendSuccess(...) mã 200 OK
  throw new Error('Method not implemented.');
};

export const getTodayAttendance = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy userId từ req.user!.sub, gọi attendanceService.getTodayAttendance
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};

export const getMyTimesheet = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy userId từ req.user!.sub, gọi attendanceService.getMyTimesheet
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};
