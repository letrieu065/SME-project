/**
 * @file systemConfig.routes.ts
 * @description Tuyến đường cho phân hệ Cấu hình động hệ thống
 * @module features/system-config/routes
 */

import { Router } from 'express';
import * as systemConfigController from './systemConfig.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);
router.use(authorize(['HR', 'ADMIN']));

router.get('/', systemConfigController.getSystemConfigs);
router.put('/', systemConfigController.updateSystemConfigs);
router.get('/permissions', systemConfigController.getPermissions);
router.put('/permissions', systemConfigController.updatePermissions);

export default router;
