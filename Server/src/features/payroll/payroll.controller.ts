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

export const auditAttendancePreview = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Gọi payrollService.auditAttendancePreview(req.body)
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};

export const freezeAttendancePeriod = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Gọi payrollService.freezeAttendancePeriod(req.body)
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};

export const calculatePayroll = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Gọi payrollService.calculatePayroll(req.body)
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};

export const getMyPayslip = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy userId từ req.user!.sub, kiLuong từ req.query.kiLuong, gọi payrollService.getMyPayslip
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};
