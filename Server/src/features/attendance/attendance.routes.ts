/**
 * @file attendance.routes.ts
 * @description Tuyến đường cho phân hệ Chấm công GPS
 * @module features/attendance/routes
 */

import { Router } from 'express';
import * as attendanceController from './attendance.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { checkPeriodNotFrozen } from '../../middleware/freezeGuard.middleware';

const router = Router();

router.use(authenticate);

const getVnPeriod = () => {
  const vnNow = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return { thang: vnNow.getUTCMonth() + 1, nam: vnNow.getUTCFullYear() };
};

router.post(
  '/check-in',
  checkPeriodNotFrozen(() => getVnPeriod()),
  attendanceController.checkIn
);

router.post(
  '/check-out',
  checkPeriodNotFrozen(() => getVnPeriod()),
  attendanceController.checkOut
);

router.get('/today', attendanceController.getTodayAttendance);
router.get('/my-timesheet', attendanceController.getMyTimesheet);
router.get('/logs', authorize(['HR', 'ADMIN', 'ACCOUNTANT']), attendanceController.getAttendanceLogs);
router.patch('/logs/:id', authorize(['HR', 'ADMIN']), attendanceController.adjustAttendanceLog);
router.get('/timesheet', authorize(['HR', 'ADMIN', 'ACCOUNTANT']), attendanceController.getCompanyTimesheet);
router.post('/periods', authorize(['HR', 'ADMIN', 'ACCOUNTANT']), attendanceController.createAttendancePeriod);

export default router;
