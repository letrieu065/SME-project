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

export const getAllContracts = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Gọi contractService.getAllContracts(req.query, req.user!)
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};

export const createContract = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Xác thực dữ liệu và gọi contractService.createContract(req.body)
  // TODO: Trả về sendSuccess(...) mã 201 Created
  throw new Error('Method not implemented.');
};

export const updateContract = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  // TODO: Lấy contractId từ req.params.id, gọi contractService.updateContract(contractId, req.body)
  // TODO: Trả về sendSuccess(...)
  throw new Error('Method not implemented.');
};
