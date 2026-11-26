/**
 * @file department.routes.ts
 * @description Tuyến đường cho phân hệ Cơ cấu tổ chức
 * @module features/department/routes
 */

import { Router } from 'express';
import * as departmentController from './department.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', departmentController.getAllDepartments);
router.post('/', authorize(['HR', 'ADMIN']), departmentController.createDepartment);
router.put('/:id', authorize(['HR', 'ADMIN']), departmentController.updateDepartment);
router.delete('/:id', authorize(['ADMIN']), departmentController.deleteDepartment);

export default router;
