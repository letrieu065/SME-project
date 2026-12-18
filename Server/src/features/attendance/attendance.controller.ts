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

export const createAttendancePeriod = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const thang = Number(req.body?.thang);
    const nam = Number(req.body?.nam);
    const soCongChuan = req.body?.soCongChuan !== undefined ? Number(req.body.soCongChuan) : 22;

    if (!Number.isInteger(thang) || thang < 1 || thang > 12) {
      res.status(400).json({ success: false, message: 'Tháng phải là số nguyên từ 1 đến 12.' });
      return;
    }
    if (!Number.isInteger(nam) || nam < 2000 || nam > 2100) {
      res.status(400).json({ success: false, message: 'Năm không hợp lệ.' });
      return;
    }
    if (!Number.isFinite(soCongChuan) || soCongChuan <= 0 || soCongChuan > 31) {
      res.status(400).json({ success: false, message: 'Số công chuẩn phải lớn hơn 0 và không quá 31.' });
      return;
    }

    const period = await attendanceService.createAttendancePeriod(thang, nam, soCongChuan);
    sendSuccess(res, 201, `Khởi tạo kỳ công tháng ${thang}/${nam} thành công.`, period);
  } catch (error) {
    next(error);
  }
};

export const getAttendanceLogs = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const now = new Date();
    const thang = Number(req.query.thang) || now.getMonth() + 1;
    const nam = Number(req.query.nam) || now.getFullYear();
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const department = typeof req.query.department === 'string' ? req.query.department : 'all';
    const status = typeof req.query.status === 'string' ? req.query.status : 'all';
    const onlyErrors = req.query.onlyErrors === 'true';

    const result = await attendanceService.getCompanyAttendanceLogs({
      thang,
      nam,
      search,
      department,
      status,
      onlyErrors,
    });
    sendSuccess(res, 200, 'Lấy nhật ký chấm công thành công.', result);
  } catch (error) {
    next(error);
  }
};

export const adjustAttendanceLog = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = String(req.params.id || '');
    const { checkIn, checkOut, note } = req.body as {
      checkIn?: string;
      checkOut?: string;
      note?: string;
    };
    const updated = await attendanceService.adjustAttendanceLog(id, { checkIn, checkOut, note });
    sendSuccess(res, 200, 'Cập nhật bản ghi chấm công thành công.', updated);
  } catch (error) {
    next(error);
  }
};

export const getCompanyTimesheet = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const now = new Date();
    const thang = Number(req.query.thang) || now.getMonth() + 1;
    const nam = Number(req.query.nam) || now.getFullYear();
    const department = typeof req.query.department === 'string' ? req.query.department : 'all';

    const result = await attendanceService.getCompanyTimesheet({ thang, nam, department });
    sendSuccess(res, 200, 'Lấy bảng công tháng thành công.', result);
  } catch (error) {
    next(error);
  }
};
