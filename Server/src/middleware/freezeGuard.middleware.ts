/**
 * @file freezeGuard.middleware.ts
 * @description Middleware kiểm tra trạng thái đóng băng kỳ công (Attendance Freeze Guard) chống xung đột dữ liệu
 * @module middleware/freezeGuard
 */

import { Response, NextFunction, RequestHandler } from 'express';
import { AuthenticatedRequest } from '../types';
import prisma from '../config/prisma';
import { AppError } from '../utils/app-error.util';

/**
 * Middleware kiểm tra trạng thái kỳ công trước khi cho phép ghi/sửa dữ liệu chấm công hoặc nộp đơn.
 */
export const checkPeriodNotFrozen = (
  extractPeriodFn: (req: AuthenticatedRequest) => { thang: number; nam: number }
): RequestHandler => {
  return async (req: AuthenticatedRequest, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const { thang, nam } = extractPeriodFn(req);

      if (!Number.isInteger(thang) || !Number.isInteger(nam) || thang < 1 || thang > 12) {
        next();
        return;
      }

      const kiCong = await prisma.kiCong.findUnique({
        where: {
          thang_nam: { thang, nam },
        },
        select: { trangThai: true },
      });

      if (kiCong?.trangThai === 'DA_KHOA') {
        next(new AppError(409, 'Kỳ công đã bị đóng băng, không thể thao tác.'));
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
