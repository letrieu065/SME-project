/**
 * @file contract.types.ts
 * @description Kiểu dữ liệu cho phân hệ Hợp đồng lao động
 * @module features/contract/types
 */

import { ContractType } from '../../types';

export interface CreateContractDto {
  maHopDong: string;
  maNV: string;
  loai: ContractType;
  ngayBatDau: string;
  ngayKetThuc?: string;
  luongCoBan: number;
  phuCap?: number;
}

export interface UpdateContractDto {
  loai?: ContractType;
  ngayKetThuc?: string;
  luongCoBan?: number;
  phuCap?: number;
}

export interface ContractResponse {
  maHopDong: string;
  maNV: string;
  tenNV?: string;
  loai: ContractType;
  ngayBatDau: string;
  ngayKetThuc?: string | null;
  luongCoBan: number;
  phuCap: number;
}
