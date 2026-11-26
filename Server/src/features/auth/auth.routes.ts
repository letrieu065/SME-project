/**
 * @file auth.routes.ts
 * @description Tuyến đường cho phân hệ Xác thực & Danh tính
 * @module features/auth/routes
 */

import { Router } from 'express';
import * as authController from './auth.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

// Endpoints Public
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// Endpoints Authenticated
router.post('/logout', authenticate, authController.logout);
router.put('/change-password', authenticate, authController.changePassword);
router.get('/me', authenticate, authController.getMe);

export default router;
