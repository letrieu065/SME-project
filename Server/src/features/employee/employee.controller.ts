/**
 * @file employee.controller.ts
 * @description Controller điều phối yêu cầu cho phân hệ Hồ sơ nhân sự
 * @module features/employee/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as employeeService from './employee.service';
import { validateCreateEmployee, validateUpdateEmployee, validateUpdateMyProfile, validateGetEmployeesQuery } from './employee.validation';
import { sendSuccess, sendPaginated } from '../../utils/response.util';
import { AppError } from '../../utils/app-error.util';

export const getAllEmployees = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validation = validateGetEmployeesQuery(req.query);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Tham số truy vấn không hợp lệ', validation.errors);
    }

    const result = await employeeService.getAllEmployees(validation.sanitizedData, req.user!);
    sendPaginated(res, 200, 'Lấy danh sách nhân sự thành công', result.employees, result.pagination);
  } catch (error) {
    next(error);
  }
};

export const getEmployeeById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const maNV = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const employee = await employeeService.getEmployeeById(maNV, req.user!);
    sendSuccess(res, 200, 'Lấy thông tin nhân sự thành công', employee);
  } catch (error) {
    next(error);
  }
};

export const createEmployee = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validation = validateCreateEmployee(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Dữ liệu nhân sự không hợp lệ', validation.errors);
    }

    const newEmployee = await employeeService.createEmployee(validation.sanitizedData, req.user!);
    sendSuccess(res, 201, 'Tiếp nhận nhân sự thành công', newEmployee);
  } catch (error) {
    next(error);
  }
};

export const updateEmployee = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const maNV = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const validation = validateUpdateEmployee(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Dữ liệu cập nhật nhân viên không hợp lệ', validation.errors);
    }

    const updated = await employeeService.updateEmployee(maNV, validation.sanitizedData, req.user!);
    sendSuccess(res, 200, 'Cập nhật hồ sơ nhân viên thành công', updated);
  } catch (error) {
    next(error);
  }
};

export const updateMyProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.sub;
    const validation = validateUpdateMyProfile(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      throw new AppError(400, 'Dữ liệu cập nhật không hợp lệ', validation.errors);
    }

    const updatedEmployee = await employeeService.updateMyProfile(userId, validation.sanitizedData);
    sendSuccess(res, 200, 'Cập nhật hồ sơ cá nhân thành công', updatedEmployee);
  } catch (error) {
    next(error);
  }
};
