/**
 * @file v1.routes.ts
 * @description Bộ định tuyến tổng hợp toàn bộ các phân hệ API phiên bản 1 (/api/v1) viết bằng TypeScript
 * @module api/v1
 */

import { Router } from 'express';

// Import các router phân hệ từ features
import authRoutes from '../features/auth/auth.routes';
import departmentRoutes from '../features/department/department.routes';
import employeeRoutes from '../features/employee/employee.routes';
import contractRoutes from '../features/contract/contract.routes';
import userRoutes from '../features/user/user.routes';
import attendanceRoutes from '../features/attendance/attendance.routes';
import requestRoutes from '../features/request/request.routes';
import payrollRoutes from '../features/payroll/payroll.routes';
import exportRoutes from '../features/export/export.routes';
import systemConfigRoutes from '../features/system-config/systemConfig.routes';
import notificationRoutes from '../features/notification/notification.routes';

const router = Router();

// Gắn kết từng phân hệ theo chuẩn đường dẫn RESTful trong API_CHUC_NANG.md
router.use('/auth', authRoutes);
router.use('/departments', departmentRoutes);
router.use('/employees', employeeRoutes);
router.use('/contracts', contractRoutes);
router.use('/users', userRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/requests', requestRoutes);
router.use('/payroll', payrollRoutes);
router.use('/exports', exportRoutes);
router.use('/system/configs', systemConfigRoutes);
router.use('/notifications', notificationRoutes);
router.use('/me/notifications', notificationRoutes);

export default router;
