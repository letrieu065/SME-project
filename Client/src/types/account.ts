export type AccountRole =
  | 'Nhân viên'
  | 'Quản lý'
  | 'Nhân sự'
  | 'Kế toán'
  | 'Quản trị viên';

export type AccountStatus = 'active' | 'locked';

export interface AccountRecord {
  id: string;
  employeeCode: string;
  employeeName: string;
  phone: string;
  email: string;
  department: string;
  role: AccountRole;
  status: AccountStatus;
  statusLabel: string;
  updatedAt: string;
}

export interface AccountStats {
  total: number;
  active: number;
  locked: number;
}

export interface AccountFilterParams {
  search: string;
  role: AccountRole | 'all';
  status: AccountStatus | 'all';
}
