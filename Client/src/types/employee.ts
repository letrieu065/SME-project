export type EmployeeStatus = 'active' | 'on_leave' | 'inactive';

export type EmployeeRole = 'Quản lý' | 'Nhân sự' | 'Nhân viên' | 'Giám đốc' | 'Admin';

export type EmployeeGender = 'Nam' | 'Nữ' | 'Khác';

export type EmployeeProfileSection = 'all' | 'basic' | 'contact' | 'identity' | 'work';

export interface EmployeeContractSummary {
  id: string;
  code: string;
  type: string;
  startDate: string;
  endDate: string;
  status: string;
  baseSalary: string;
  notes: string;
}

export interface EmployeeRecord {
  id: string;
  code: string;
  initials: string;
  fullName: string;
  phone: string;
  email: string;
  role: EmployeeRole;
  maPB?: string;
  department: string;
  jobTitle: string;
  joinDate: string;
  status: EmployeeStatus;
  statusLabel: string;
  dateOfBirth: string;
  gender: EmployeeGender;
  address: string;
  citizenId: string;
  dependentsCount?: number;
  remainingLeaveDays: number;
  contracts: EmployeeContractSummary[];
  emailDeliveryStatus?: 'SENT' | 'PENDING_RETRY';
}

export interface EmployeeStats {
  total: number;
  active: number;
  onLeave: number;
  inactive: number;
}

export interface EmployeeFilterParams {
  search: string;
  status: EmployeeStatus | 'all';
  department: string;
  jobTitle: string;
  role: EmployeeRole | 'all';
}

export interface CreateEmployeePayload {
  fullName: string;
  code: string;
  email: string;
  phone: string;
  role: EmployeeRole;
  department: string;
  maPB?: string;
  jobTitle: string;
  joinDate: string;
  citizenId?: string;
  address?: string;
  gender?: EmployeeGender;
  dateOfBirth?: string;
  dependentsCount?: number;
}

export interface UpdateEmployeePayload {
  fullName?: string;
  dateOfBirth?: string;
  gender?: EmployeeGender;
  email?: string;
  phone?: string;
  address?: string;
  citizenId?: string;
  department?: string;
  jobTitle?: string;
  role?: EmployeeRole;
  joinDate?: string;
  status?: EmployeeStatus;
}

export interface ResetEmployeePasswordPayload {
  employeeId: string;
  newPassword: string;
}
