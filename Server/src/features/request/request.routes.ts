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
  checkPeriodNotFrozen((req) => {
    const rawDate = req.body?.ngayBatDau;
    const parsed =
      typeof rawDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawDate.trim())
        ? new Date(`${rawDate.trim()}T00:00:00+07:00`)
        : null;
    if (!parsed || Number.isNaN(parsed.getTime())) {
      const vnNow = new Date(Date.now() + 7 * 60 * 60 * 1000);
      return { thang: vnNow.getUTCMonth() + 1, nam: vnNow.getUTCFullYear() };
    }
    return { thang: parsed.getUTCMonth() + 1, nam: parsed.getUTCFullYear() };
  }),
  requestController.createRequest
);

router.get('/my', requestController.getMyRequests)
router.get('/pending', authorize(['MANAGER', 'HR', 'ADMIN', 'DIRECTOR']), requestController.getPendingRequests);
router.patch('/:id/review', authorize(['MANAGER', 'HR', 'ADMIN', 'DIRECTOR']), requestController.reviewRequest);

export default router;
