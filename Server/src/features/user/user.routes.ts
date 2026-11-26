/**
 * @file user.routes.ts
 * @description Tuyến đường cho phân hệ Quản trị tài khoản
 * @module features/user/routes
 */

import { Router } from 'express';
import * as userController from './user.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);
router.use(authorize(['HR', 'ADMIN']));

router.get('/', userController.getAllUsers);
router.patch('/:id/status', userController.updateUserStatus);
router.post('/:id/reset-password-admin', userController.resetPasswordByAdmin);

export default router;
