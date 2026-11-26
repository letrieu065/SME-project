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

export const getAllDepartments = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Gọi departmentService.getAllDepartments()
  // TODO: Trả về sendSuccess(res, 200, "Lấy danh sách phòng ban thành công.", departments)
  throw new Error('Method not implemented.');
};

export const createDepartment = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Xác thực dữ liệu và gọi departmentService.createDepartment(req.body)
  // TODO: Trả về sendSuccess(res, 201, "Tạo mới phòng ban thành công.", newDepartment)
  throw new Error('Method not implemented.');
};

export const updateDepartment = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy maPB từ req.params.id, gọi departmentService.updateDepartment(maPB, req.body)
  // TODO: Trả về sendSuccess(res, 200, "Cập nhật phòng ban thành công.", updatedDepartment)
  throw new Error('Method not implemented.');
};

export const deleteDepartment = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy maPB từ req.params.id, gọi departmentService.deleteDepartment(maPB)
  // TODO: Trả về sendSuccess(res, 200, "Xóa phòng ban thành công.")
  throw new Error('Method not implemented.');
};
