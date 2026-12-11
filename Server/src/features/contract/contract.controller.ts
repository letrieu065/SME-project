/**
 * @file contract.controller.ts
 * @description Controller điều phối yêu cầu cho phân hệ Hợp đồng lao động
 * @module features/contract/controller
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
import * as contractService from './contract.service';
import { validateCreateContract, validateUpdateContract } from './contract.validation';
import { sendSuccess } from '../../utils/response.util';

export const getAllContracts = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập không hợp lệ.',
      });
      return;
    }

    const contracts = await contractService.getAllContracts(req.query, req.user);

    sendSuccess(res, 200, 'Lấy danh sách hợp đồng thành công.', contracts);
  } catch (error) {
    next(error);
  }
};

export const createContract = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validation = validateCreateContract(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      res.status(400).json({
        success: false,
        message: 'Dữ liệu tạo hợp đồng không hợp lệ.',
        errors: validation.errors,
      });
      return;
    }

    const contract = await contractService.createContract(validation.sanitizedData);

    sendSuccess(res, 201, 'Tạo hợp đồng lao động thành công.', contract);
  } catch (error) {
    next(error);
  }
};

export const updateContract = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const contractId = rawId?.trim();

    if (!contractId) {
      res.status(400).json({
        success: false,
        message: 'Mã hợp đồng trên đường dẫn không hợp lệ.',
      });
      return;
    }

    const validation = validateUpdateContract(req.body);
    if (!validation.isValid || !validation.sanitizedData) {
      res.status(400).json({
        success: false,
        message: 'Dữ liệu cập nhật hợp đồng không hợp lệ.',
        errors: validation.errors,
      });
      return;
    }

    const updatedContract = await contractService.updateContract(
      contractId,
      validation.sanitizedData
    );

    sendSuccess(res, 200, 'Cập nhật hợp đồng lao động thành công.', updatedContract);
  } catch (error) {
    next(error);
  }
};