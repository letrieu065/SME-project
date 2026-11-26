/**
 * @file location.routes.ts
 * @description Tuyến đường cho phân hệ Địa điểm chấm công GPS
 * @module features/location/routes
 */

import { Router } from 'express';
import * as locationController from './location.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorize(['HR', 'ADMIN']), locationController.getAllLocations);
router.put('/:id', authorize(['HR', 'ADMIN']), locationController.updateLocation);

export default router;
