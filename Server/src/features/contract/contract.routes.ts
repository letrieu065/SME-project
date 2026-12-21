/**
 * @file contract.routes.ts
 * @description Tuyến đường cho phân hệ Hợp đồng lao động
 * @module features/contract/routes
 */

import { Router } from 'express';
import * as contractController from './contract.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', contractController.getAllContracts);
router.post('/', authorize(['HR', 'ADMIN']), contractController.createContract);
router.put('/:id', authorize(['HR', 'ADMIN']), contractController.updateContract);

export default router;
