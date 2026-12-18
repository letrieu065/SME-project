/**
 * @file payroll.routes.ts
 * @description Tuyến đường cho phân hệ Đối soát công, Đóng băng kỳ công và Tính lương lũy tiến
 * @module features/payroll/routes
 */

import { Router } from 'express';
import * as payrollController from './payroll.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/payslips/my-payslip', payrollController.getMyPayslip);
router.get('/periods/:periodKey', authorize(['HR', 'ADMIN', 'DIRECTOR']), payrollController.getPayrollPeriod);
router.post('/periods/:periodKey/publish', authorize(['HR', 'DIRECTOR']), payrollController.publishPayrollPeriod);
router.post('/audit-preview', authorize(['HR', 'ADMIN']), payrollController.auditAttendancePreview);
router.post('/freeze', authorize(['HR']), payrollController.freezeAttendancePeriod);
router.post('/calculate', authorize(['HR']), payrollController.calculatePayroll);

export default router;
