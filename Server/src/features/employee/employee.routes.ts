/**
 * @file employee.routes.ts
 * @description Tuyến đường cho phân hệ Quản trị Hồ sơ nhân sự
 * @module features/employee/routes
 */

import { Router } from 'express';
import * as employeeController from './employee.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

// Nhân viên tự cập nhật thông tin cá nhân
router.patch('/profile/me', employeeController.updateMyProfile);

// Quản lý xem danh sách nhân sự (HR, Admin xem tất cả; Manager xem phòng ban mình)
router.get('/', authorize(['HR', 'ADMIN', 'MANAGER', 'DIRECTOR']), employeeController.getAllEmployees);

// Tiếp nhận nhân sự mới
router.post('/', authorize(['HR', 'ADMIN']), employeeController.createEmployee);

// HR/Admin cập nhật hồ sơ nhân viên theo đúng mã trên URL.
router.patch('/:id', authorize(['HR', 'ADMIN']), employeeController.updateEmployee);

// Xem chi tiết hồ sơ
router.get('/:id', authorize(['HR', 'ADMIN', 'MANAGER', 'DIRECTOR', 'EMPLOYEE']), employeeController.getEmployeeById);

export default router;
