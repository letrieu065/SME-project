/**
 * @file payroll.controller.ts
 * @description Controller tiếp nhận yêu cầu cho phân hệ Đối soát công, Chốt công và Tính lương
 * @module features/payroll/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as payrollService from './payroll.service';
import { validatePeriod, validateMyPayslipQuery } from './payroll.validation';
import { sendSuccess } from '../../utils/response.util';
import { AppError } from '../../utils/app-error.util';

export const auditAttendancePreview = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validation = validatePeriod(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Dữ liệu kỳ công không hợp lệ', validation.errors);
    }

    const result = await payrollService.auditAttendancePreview(validation.sanitizedData);
    sendSuccess(res, 200, 'Đối soát dữ liệu chấm công thành công', result);
  } catch (error) {
    next(error);
  }
};

export const freezeAttendancePeriod = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validation = validatePeriod(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Dữ liệu kỳ công không hợp lệ', validation.errors);
    }

    const result = await payrollService.freezeAttendancePeriod(validation.sanitizedData, req.user?.sub);
    sendSuccess(res, 200, result.message, result);
  } catch (error) {
    next(error);
  }
};

export const calculatePayroll = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validation = validatePeriod(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Dữ liệu kỳ lương không hợp lệ', validation.errors);
    }

    const result = await payrollService.calculatePayroll(validation.sanitizedData, req.user?.sub);
    sendSuccess(res, 200, 'Tính lương kỳ công thành công', result);
  } catch (error) {
    next(error);
  }
};

export const getMyPayslip = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validation = validateMyPayslipQuery(req.query);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Tham số kỳ lương không hợp lệ', validation.errors);
    }

    const result = await payrollService.getMyPayslip(req.user!.sub, validation.sanitizedData.kiLuong);
    sendSuccess(res, 200, 'Lấy phiếu lương cá nhân thành công', result);
  } catch (error) {
    next(error);
  }
};

export const getMyPayrollPeriods = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await payrollService.getMyPayrollPeriods(req.user!.sub);
    sendSuccess(res, 200, 'Lấy danh sách kỳ phiếu lương thành công', result);
  } catch (error) {
    next(error);
  }
};

export const getPayrollPeriod = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const periodKey = String(req.params.periodKey || '');
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const department = typeof req.query.department === 'string' ? req.query.department : 'all';
    const result = await payrollService.getPayrollPeriod(periodKey, { search, department });
    sendSuccess(res, 200, 'Lấy bảng lương kỳ thành công', result);
  } catch (error) {
    next(error);
  }
};

export const getPayrollPeriods = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await payrollService.getPayrollPeriods();
    sendSuccess(res, 200, 'Lấy danh sách kỳ lương thành công', result);
  } catch (error) {
    next(error);
  }
};

export const publishPayrollPeriod = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const periodKey = String(req.params.periodKey || '');
    const result = await payrollService.publishPayrollPeriod(periodKey, req.user!.sub);
    sendSuccess(res, 200, 'Công bố bảng lương thành công', result);
  } catch (error) {
    next(error);
  }
};
