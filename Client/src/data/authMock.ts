import type { AuthSession } from '../types/auth';

export const MOCK_AUTH_SESSION: AuthSession = {
  accessToken: 'mock-jwt-ptit-hrm-manager-token',
  user: {
    id: 'USR-001',
    fullName: 'User 1',
    email: 'admin@ptit.edu.vn',
    phone: '0912345678',
    roleLabel: 'Quản lý',
    organization: 'PTIT HRM',
    portalRole: 'HR',
    employeeCode: 'NV001',
    department: 'Nhân sự',
  },
};

export const MOCK_EMPLOYEE_AUTH_SESSION: AuthSession = {
  accessToken: 'mock-jwt-ptit-hrm-employee-token',
  user: {
    id: 'EMP-001',
    fullName: 'User 1',
    email: 'user1@company.com',
    phone: '0900000001',
    roleLabel: 'Nhân viên',
    organization: 'PTIT HRM',
    portalRole: 'EMPLOYEE',
    employeeCode: 'NV001',
    department: 'Nhân sự',
  },
};

export const MOCK_MANAGER_AUTH_SESSION: AuthSession = {
  accessToken: 'mock-jwt-ptit-hrm-manager-dept-token',
  user: {
    id: 'EMP-010',
    fullName: 'Trưởng phòng Kỹ thuật',
    email: 'manager@ptit.edu.vn',
    phone: '0912345688',
    roleLabel: 'Trưởng phòng',
    organization: 'PTIT HRM',
    portalRole: 'MANAGER',
    employeeCode: 'NV010',
    department: 'Kỹ thuật',
  },
};

export const MOCK_DIRECTOR_AUTH_SESSION: AuthSession = {
  accessToken: 'mock-jwt-ptit-hrm-director-token',
  user: {
    id: 'EMP-000',
    fullName: 'Giám đốc',
    email: 'director@ptit.edu.vn',
    phone: '0912345699',
    roleLabel: 'Giám đốc',
    organization: 'PTIT HRM',
    portalRole: 'DIRECTOR',
    employeeCode: 'NV000',
    department: 'Ban Giám đốc',
  },
};

export const MOCK_DEMO_CREDENTIALS = {
  identifier: 'admin@ptit.edu.vn',
  password: 'Password@123',
};

export const MOCK_EMPLOYEE_DEMO_CREDENTIALS = {
  identifier: 'user1@company.com',
  password: 'Password@123',
};

export const MOCK_MANAGER_DEMO_CREDENTIALS = {
  identifier: 'manager@ptit.edu.vn',
  password: 'Password@123',
};
