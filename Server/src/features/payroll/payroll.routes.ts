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

router.get('/payslips/my-periods', payrollController.getMyPayrollPeriods);
router.get('/payslips/my-payslip', payrollController.getMyPayslip);
router.get('/periods', authorize(['HR', 'ADMIN', 'ACCOUNTANT']), payrollController.getPayrollPeriods);
router.get('/periods/:periodKey', authorize(['HR', 'ADMIN', 'ACCOUNTANT']), payrollController.getPayrollPeriod);
router.post('/periods/:periodKey/publish', authorize(['ACCOUNTANT']), payrollController.publishPayrollPeriod);
router.post('/audit-preview', authorize(['HR', 'ADMIN', 'ACCOUNTANT']), payrollController.auditAttendancePreview);
router.post('/freeze', authorize(['HR', 'ACCOUNTANT']), payrollController.freezeAttendancePeriod);
router.post('/calculate', authorize(['HR', 'ACCOUNTANT']), payrollController.calculatePayroll);

export default router;
