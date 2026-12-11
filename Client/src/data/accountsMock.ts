import type { AccountRecord, AccountRole, AccountStatus } from '../types/account';

export const ACCOUNT_ROLE_OPTIONS: AccountRole[] = [
  'Nhân viên',
  'Quản lý',
  'Nhân sự',
  'Kế toán',
  'Quản trị viên',
];

export const ACCOUNT_STATUS_OPTIONS: Array<{
  value: AccountStatus;
  label: string;
}> = [
  { value: 'active', label: 'Đang hoạt động' },
  { value: 'locked', label: 'Đã khóa' },
];

export const MOCK_ACCOUNTS: AccountRecord[] = [
  {
    id: 'ACC-001',
    employeeCode: 'NV001',
    employeeName: 'User 1',
    phone: '0912345678',
    email: 'user1@company.com',
    department: 'Nhân sự',
    role: 'Quản lý',
    status: 'active',
    statusLabel: 'Đang hoạt động',
    updatedAt: '04/12/2026',
  },
  {
    id: 'ACC-002',
    employeeCode: 'NV002',
    employeeName: 'User 2',
    phone: '0912345679',
    email: 'user2@company.com',
    department: 'Kế toán',
    role: 'Nhân viên',
    status: 'active',
    statusLabel: 'Đang hoạt động',
    updatedAt: '04/12/2026',
  },
  {
    id: 'ACC-003',
    employeeCode: 'NV003',
    employeeName: 'User 3',
    phone: '0912345680',
    email: 'user3@company.com',
    department: 'Kỹ thuật',
    role: 'Nhân sự',
    status: 'locked',
    statusLabel: 'Đã khóa',
    updatedAt: '04/12/2026',
  },
  {
    id: 'ACC-004',
    employeeCode: 'NV004',
    employeeName: 'User 4',
    phone: '0912345681',
    email: 'user4@company.com',
    department: 'Kinh doanh',
    role: 'Nhân viên',
    status: 'active',
    statusLabel: 'Đang hoạt động',
    updatedAt: '04/12/2026',
  },
  {
    id: 'ACC-005',
    employeeCode: 'NV005',
    employeeName: 'User 5',
    phone: '0912345682',
    email: 'user5@company.com',
    department: 'Hành chính',
    role: 'Nhân viên',
    status: 'active',
    statusLabel: 'Đang hoạt động',
    updatedAt: '04/12/2026',
  },
];
