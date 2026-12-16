/**
 * @file validate.middleware.ts
 * @description Middleware kiểm tra tính hợp lệ dữ liệu đầu vào và lọc Whitelist phòng chống Mass Assignment
 * @module middleware/validate
 */

import { Response, NextFunction, RequestHandler } from 'express';
import { AuthenticatedRequest, ValidationResult } from '../types';
import { AppError } from '../utils/app-error.util';

/**
 * Middleware xác thực dữ liệu Request Body theo schema và loại bỏ các trường không được phép (Whitelist).
 */
export const validateBody = <T = any>(
  validatorFn: (data: any) => ValidationResult<T>
): RequestHandler => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    const result = validatorFn(req.body);

    if (!result.isValid) {
      next(new AppError(400, 'Dữ liệu đầu vào không hợp lệ.', result.errors));
      return;
    }

    if (result.sanitizedData !== undefined) {
      req.body = result.sanitizedData;
    }

    next();
  };
};

/**
 * Middleware xác thực các tham số truy vấn trên URL (Query Parameters).
 */
export const validateQuery = <T = any>(
  validatorFn: (query: any) => ValidationResult<T>
): RequestHandler => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    const result = validatorFn(req.query);

    if (!result.isValid) {
      next(new AppError(400, 'Tham số truy vấn không hợp lệ.', result.errors));
      return;
    }

    if (result.sanitizedData !== undefined) {
      Object.defineProperty(req, 'query', {
        value: result.sanitizedData,
        writable: true,
        enumerable: true,
        configurable: true,
      });
    }

    next();
  };
};

/**
 * Middleware xác thực các tham số đường dẫn (Route Params - ví dụ: :id, :maNV).
 */
export const validateParams = (
  validatorFn: (params: any) => ValidationResult
): RequestHandler => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    const result = validatorFn(req.params);

    if (!result.isValid) {
      next(new AppError(400, 'Tham số đường dẫn không hợp lệ.', result.errors));
      return;
    }

    if (result.sanitizedData) {
      Object.assign(req.params, result.sanitizedData);
    }

    next();
  };
};
