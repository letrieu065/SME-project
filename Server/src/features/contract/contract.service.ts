/**
 * @file contract.service.ts
 * @description Tầng nghiệp vụ quản lý hợp đồng lao động và mức lương cơ bản
 * @module features/contract/service
 */

import { CreateContractDto, UpdateContractDto, ContractResponse } from './contract.types';
import { JwtUserPayload } from '../../types';

export const getAllContracts = async (
  query: any,
  currentUser: JwtUserPayload
): Promise<ContractResponse[]> => {
  // TODO: HR/ADMIN xem tất cả; EMPLOYEE chỉ xem hợp đồng của mình (chống BOLA)
  throw new Error('Method not implemented.');
};

export const createContract = async (contractData: CreateContractDto): Promise<ContractResponse> => {
  // TODO: Kiểm tra maHopDong duy nhất và tạo bản ghi HopDong
  throw new Error('Method not implemented.');
};

export const updateContract = async (
  contractId: string,
  updateData: UpdateContractDto
): Promise<ContractResponse> => {
  // TODO: Cập nhật hợp đồng trong CSDL
  throw new Error('Method not implemented.');
};
