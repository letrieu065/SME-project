export type ContractType =
  | 'Xác định thời hạn'
  | 'Không xác định thời hạn'
  | 'Thử việc';

export type ContractStatus = 'active' | 'pending' | 'expired';

export interface ContractRecord {
  id: string;
  code: string;
  employeeId: string;
  employeeName: string;
  department: string;
  type: ContractType;
  startDate: string;
  endDate: string;
  status: ContractStatus;
  statusLabel: string;
  baseSalary: number;
  allowance: number;
  notes: string;
}

export interface ContractStats {
  active: number;
  pending: number;
  expired: number;
}

export interface ContractFilterParams {
  search: string;
  type: ContractType | 'all';
  status: ContractStatus | 'all';
  department: string;
}

export interface CreateContractPayload {
  employeeId: string;
  code: string;
  type: ContractType;
  startDate: string;
  endDate: string;
  baseSalary: number;
  allowance: number;
  notes: string;
}

export interface UpdateContractPayload {
  employeeId?: string;
  code?: string;
  type?: ContractType;
  startDate?: string;
  endDate?: string;
  status?: ContractStatus;
  baseSalary?: number;
  allowance?: number;
  notes?: string;
}
