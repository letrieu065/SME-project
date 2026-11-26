/**
 * @file export.controller.ts
 * @description Controller điều phối yêu cầu xuất tệp tin Excel và PDF
 * @module features/export/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as exportService from './export.service';

export const exportTimesheetExcel = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Gọi exportService.exportTimesheetExcel và stream về client
  throw new Error('Method not implemented.');
};

export const exportPayrollExcel = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Gọi exportService.exportPayrollExcel và stream về client
  throw new Error('Method not implemented.');
};

export const exportPayslipPdf = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Gọi exportService.exportPayslipPdf và stream về client
  throw new Error('Method not implemented.');
};
