/**
 * @file request.routes.ts
 * @description Tuyến đường cho phân hệ Đơn từ & Phê duyệt quy trình
 * @module features/request/routes
 */

import { Router } from 'express';
import * as requestController from './request.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { uploadProofFile } from '../../middleware/upload.middleware';
import { checkPeriodNotFrozen } from '../../middleware/freezeGuard.middleware';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  uploadProofFile,
  checkPeriodNotFrozen((req) => ({
    thang: new Date(req.body.ngayBatDau).getMonth() + 1,
    nam: new Date(req.body.ngayBatDau).getFullYear(),
  })),
  requestController.createRequest
);

router.get('/pending', authorize(['MANAGER', 'HR', 'ADMIN', 'DIRECTOR']), requestController.getPendingRequests);
router.patch('/:id/review', authorize(['MANAGER', 'HR', 'ADMIN', 'DIRECTOR']), requestController.reviewRequest);

export default router;
