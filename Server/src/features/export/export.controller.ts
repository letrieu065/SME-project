/**
 * @file export.controller.ts
 * @description Controller điều phối yêu cầu xuất tệp tin Excel và PDF
 * @module features/export/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as exportService from './export.service';
import { validateExportQuery, validatePayslipPdfParams } from './export.validation';
import { AppError } from '../../utils/app-error.util';

const EXCEL_CONTENT_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export const exportTimesheetExcel = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validation = validateExportQuery(req.query);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Tham số kỳ công không hợp lệ', validation.errors);
    }

    const { thang, nam } = validation.sanitizedData;
    const buffer = await exportService.exportTimesheetExcel({ thang, nam });

    res.setHeader('Content-Type', EXCEL_CONTENT_TYPE);
    res.setHeader('Content-Disposition', `attachment; filename="bang-cong-${thang}-${nam}.xlsx"`);
    res.status(200).send(buffer);
  } catch (error) {
    next(error);
  }
};

export const exportPayrollExcel = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validation = validateExportQuery(req.query);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Tham số kỳ lương không hợp lệ', validation.errors);
    }

    const { thang, nam } = validation.sanitizedData;
    const buffer = await exportService.exportPayrollExcel({ thang, nam });

    res.setHeader('Content-Type', EXCEL_CONTENT_TYPE);
    res.setHeader('Content-Disposition', `attachment; filename="bang-luong-${thang}-${nam}.xlsx"`);
    res.status(200).send(buffer);
  } catch (error) {
    next(error);
  }
};

export const exportPayslipPdf = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const rawMaNV = Array.isArray(req.params.maNV) ? req.params.maNV[0] : req.params.maNV;
    const rawKiLuong = typeof req.query.kiLuong === 'string' ? req.query.kiLuong : '';

    const validation = validatePayslipPdfParams(rawMaNV, rawKiLuong);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Tham số xuất phiếu lương không hợp lệ', validation.errors);
    }

    const { maNV, kiLuong } = validation.sanitizedData;
    const buffer = await exportService.exportPayslipPdf(maNV, kiLuong, req.user!);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="phieu-luong-${maNV}-${kiLuong}.pdf"`);
    res.status(200).send(buffer);
  } catch (error) {
    next(error);
  }
};
