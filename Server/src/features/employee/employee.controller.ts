/**
 * @file employee.controller.ts
 * @description Controller điều phối yêu cầu cho phân hệ Hồ sơ nhân sự
 * @module features/employee/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as employeeService from './employee.service';
import { validateCreateEmployee, validateUpdateMyProfile, validateGetEmployeesQuery } from './employee.validation';
import { sendSuccess, sendPaginated } from '../../utils/response.util';

export const getAllEmployees = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Xác thực query bằng validateGetEmployeesQuery(req.query)
  // TODO: Gọi employeeService.getAllEmployees(sanitizedQuery, req.user!)
  // TODO: Trả về sendPaginated(...)
  throw new Error('Method not implemented.');
};

export const getEmployeeById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy maNV từ req.params.id, gọi employeeService.getEmployeeById(maNV, req.user!)
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};

export const createEmployee = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Xác thực dữ liệu và gọi employeeService.createEmployee(req.body)
  // TODO: Trả về sendSuccess(...) mã 201 Created
  throw new Error('Method not implemented.');
};

export const updateMyProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy userId từ req.user!.sub, lọc dữ liệu Whitelist, gọi employeeService.updateMyProfile
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};
