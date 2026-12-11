/**
 * @file department.controller.ts
 * @description Controller tiếp nhận yêu cầu cho phân hệ Phòng ban
 * @module features/department/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as departmentService from './department.service';
import { validateCreateDepartment, validateUpdateDepartment } from './department.validation';
import { sendSuccess } from '../../utils/response.util';

export const getAllDepartments = async (
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const departments = await departmentService.getAllDepartments();
    sendSuccess(res, 200, 'Lấy danh sách phòng ban thành công.', departments);
  } catch (error) {
    next(error);
  }
};

export const createDepartment = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validation = validateCreateDepartment(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      res.status(400).json({
        success: false,
        message: 'Dữ liệu tạo phòng ban không hợp lệ.',
        errors: validation.errors,
      });
      return;
    }

    const newDepartment = await departmentService.createDepartment(validation.sanitizedData);

    sendSuccess(res, 201, 'Tạo mới phòng ban thành công.', newDepartment);
  } catch (error) {
    next(error);
  }
};

export const updateDepartment = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const maPB = rawId?.trim();

    if (!maPB) {
      res.status(400).json({
        success: false,
        message: 'Mã phòng ban trên đường dẫn không hợp lệ.',
      });
      return;
    }

    const validation = validateUpdateDepartment(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      res.status(400).json({
        success: false,
        message: 'Dữ liệu cập nhật phòng ban không hợp lệ.',
        errors: validation.errors,
      });
      return;
    }

    const updatedDepartment = await departmentService.updateDepartment(
      maPB,
      validation.sanitizedData
    );

    sendSuccess(res, 200, 'Cập nhật phòng ban thành công.', updatedDepartment);
  } catch (error) {
    next(error);
  }
};

export const deleteDepartment = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const maPB = rawId?.trim();

    if (!maPB) {
      res.status(400).json({
        success: false,
        message: 'Mã phòng ban trên đường dẫn không hợp lệ.',
      });
      return;
    }

    await departmentService.deleteDepartment(maPB);

    sendSuccess(res, 200, 'Xóa phòng ban thành công.');
  } catch (error) {
    next(error);
  }
};