/**
 * @file export.routes.ts
 * @description Tuyến đường cho phân hệ Kết xuất báo cáo Excel và PDF
 * @module features/export/routes
 */

import { Router } from 'express';
import * as exportController from './export.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/timesheet-excel', authorize(['HR', 'ADMIN']), exportController.exportTimesheetExcel);
router.get('/payroll-excel', authorize(['HR', 'ADMIN']), exportController.exportPayrollExcel);
router.get('/payslip-pdf/:maNV', exportController.exportPayslipPdf);

export default router;
