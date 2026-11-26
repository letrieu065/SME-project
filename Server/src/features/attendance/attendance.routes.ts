/**
 * @file attendance.routes.ts
 * @description Tuyến đường cho phân hệ Chấm công GPS
 * @module features/attendance/routes
 */

import { Router } from 'express';
import * as attendanceController from './attendance.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { checkPeriodNotFrozen } from '../../middleware/freezeGuard.middleware';

const router = Router();

router.use(authenticate);

router.post(
  '/check-in',
  checkPeriodNotFrozen(() => ({ thang: new Date().getMonth() + 1, nam: new Date().getFullYear() })),
  attendanceController.checkIn
);

router.post(
  '/check-out',
  checkPeriodNotFrozen(() => ({ thang: new Date().getMonth() + 1, nam: new Date().getFullYear() })),
  attendanceController.checkOut
);

router.get('/today', attendanceController.getTodayAttendance);
router.get('/my-timesheet', attendanceController.getMyTimesheet);

export default router;
