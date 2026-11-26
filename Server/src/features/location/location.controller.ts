/**
 * @file location.controller.ts
 * @description Controller điều phối yêu cầu cho phân hệ Địa điểm văn phòng
 * @module features/location/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as locationService from './location.service';
import { validateUpdateLocation } from './location.validation';
import { sendSuccess } from '../../utils/response.util';

export const getAllLocations = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Gọi locationService.getAllLocations()
  // TODO: Trả về sendSuccess(res, 200, "Lấy danh sách địa điểm thành công.", locations)
  throw new Error('Method not implemented.');
};

export const updateLocation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy locationId từ req.params.id, gọi locationService.updateLocation(locationId, req.body)
  // TODO: Trả về sendSuccess(res, 200, "Cập nhật địa điểm thành công.", updatedLocation)
  throw new Error('Method not implemented.');
};
