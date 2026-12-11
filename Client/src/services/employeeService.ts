import { MOCK_EMPLOYEES } from '../data/employeesMock';
import type { ApiResponse } from '../types/common';
import type {
  CreateEmployeePayload,
  EmployeeFilterParams,
  EmployeeRecord,
  EmployeeStats,
  EmployeeStatus,
  ResetEmployeePasswordPayload,
  UpdateEmployeePayload,
} from '../types/employee';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';

let mockEmployeeStore: EmployeeRecord[] = structuredClone(MOCK_EMPLOYEES);

function mapStatusLabel(status: EmployeeStatus): string {
  switch (status) {
    case 'active':
      return 'Hoạt động';
    case 'on_leave':
      return 'Đang nghỉ phép';
    case 'inactive':
      return 'Đã nghỉ việc';
  }
}

function buildInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) return 'NV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  const first = parts[0][0] ?? '';
  const last = parts[parts.length - 1][0] ?? '';
  return `${first}${last}`.toUpperCase();
}

function computeStats(list: EmployeeRecord[]): EmployeeStats {
  return {
    total: list.length,
    active: list.filter((emp) => emp.status === 'active').length,
    onLeave: list.filter((emp) => emp.status === 'on_leave').length,
    inactive: list.filter((emp) => emp.status === 'inactive').length,
  };
}

export const employeeService = {
  async getEmployees(
    filters?: Partial<EmployeeFilterParams>,
  ): Promise<{ items: EmployeeRecord[]; stats: EmployeeStats }> {
    if (isMockMode) {
      const search = (filters?.search ?? '').trim().toLowerCase();
      const status = filters?.status ?? 'all';
      const department = filters?.department ?? 'all';
      const jobTitle = filters?.jobTitle ?? 'all';
      const role = filters?.role ?? 'all';

      const filtered = mockEmployeeStore.filter((emp) => {
        if (search) {
          const matchesSearch =
            emp.fullName.toLowerCase().includes(search) ||
            emp.code.toLowerCase().includes(search) ||
            emp.phone.toLowerCase().includes(search);
          if (!matchesSearch) return false;
        }
        if (status !== 'all' && emp.status !== status) return false;
        if (department !== 'all' && emp.department !== department) return false;
        if (jobTitle !== 'all' && emp.jobTitle !== jobTitle) return false;
        if (role !== 'all' && emp.role !== role) return false;
        return true;
      });

      return mockDelay(
        {
          items: filtered,
          stats: computeStats(mockEmployeeStore),
        },
        280,
      );
    }

    const params = new URLSearchParams();
    if (filters?.search) params.set('search', filters.search);
    if (filters?.status && filters.status !== 'all') params.set('status', filters.status);
    if (filters?.department && filters.department !== 'all') {
      params.set('department', filters.department);
    }
    if (filters?.jobTitle && filters.jobTitle !== 'all') {
      params.set('jobTitle', filters.jobTitle);
    }
    if (filters?.role && filters.role !== 'all') params.set('role', filters.role);

    const query = params.toString();
    const res = await apiClient.get<
      ApiResponse<{ items: EmployeeRecord[]; stats: EmployeeStats }>
    >(`/employees${query ? `?${query}` : ''}`);
    return res.data;
  },

  async getEmployeeById(id: string): Promise<EmployeeRecord | null> {
    if (isMockMode) {
      const found = mockEmployeeStore.find((emp) => emp.id === id) ?? null;
      return mockDelay(found, 240);
    }
    const res = await apiClient.get<ApiResponse<EmployeeRecord | null>>(
      `/employees/${encodeURIComponent(id)}`,
    );
    return res.data;
  },

  async createEmployee(payload: CreateEmployeePayload): Promise<EmployeeRecord> {
    if (isMockMode) {
      const duplicateCode = mockEmployeeStore.some(
        (emp) => emp.code.toLowerCase() === payload.code.trim().toLowerCase(),
      );
      if (duplicateCode) {
        throw new ApiClientError(
          `Mã nhân viên "${payload.code.trim()}" đã tồn tại trong hệ thống.`,
          409,
          'DUPLICATE_CODE',
        );
      }

      const newEmployee: EmployeeRecord = {
        id: `EMP-${String(mockEmployeeStore.length + 1).padStart(3, '0')}`,
        code: payload.code.trim().toUpperCase(),
        initials: buildInitials(payload.fullName),
        fullName: payload.fullName.trim(),
        phone: payload.phone.trim(),
        email: payload.email.trim(),
        role: payload.role,
        department: payload.department || 'Nhân sự',
        jobTitle: payload.jobTitle || 'Nhân viên',
        joinDate: payload.joinDate || new Date().toLocaleDateString('vi-VN'),
        status: 'active',
        statusLabel: 'Hoạt động',
        dateOfBirth: '',
        gender: 'Nam',
        address: '',
        citizenId: '',
        remainingLeaveDays: 12,
        contracts: [],
      };

      mockEmployeeStore = [newEmployee, ...mockEmployeeStore];
      return mockDelay(newEmployee, 360);
    }

    const res = await apiClient.post<ApiResponse<EmployeeRecord>, CreateEmployeePayload>(
      '/employees',
      payload,
    );
    return res.data;
  },

  async updateEmployee(
    id: string,
    payload: UpdateEmployeePayload,
  ): Promise<EmployeeRecord> {
    if (isMockMode) {
      const targetIndex = mockEmployeeStore.findIndex((emp) => emp.id === id);
      if (targetIndex === -1) {
        throw new ApiClientError('Không tìm thấy hồ sơ nhân viên.', 404, 'NOT_FOUND');
      }

      const current = mockEmployeeStore[targetIndex];
      const nextStatus = payload.status ?? current.status;
      const nextFullName = payload.fullName?.trim() || current.fullName;

      const updated: EmployeeRecord = {
        ...current,
        ...payload,
        fullName: nextFullName,
        initials: buildInitials(nextFullName),
        status: nextStatus,
        statusLabel: mapStatusLabel(nextStatus),
      };

      mockEmployeeStore = mockEmployeeStore.map((emp) =>
        emp.id === id ? updated : emp,
      );
      return mockDelay(updated, 320);
    }

    const res = await apiClient.patch<ApiResponse<EmployeeRecord>, UpdateEmployeePayload>(
      `/employees/${encodeURIComponent(id)}`,
      payload,
    );
    return res.data;
  },

  async resetEmployeePassword(
    payload: ResetEmployeePasswordPayload,
  ): Promise<{ message: string }> {
    if (isMockMode) {
      const target = mockEmployeeStore.find((emp) => emp.id === payload.employeeId);
      if (!target) {
        throw new ApiClientError('Không tìm thấy nhân viên.', 404, 'NOT_FOUND');
      }
      if (payload.newPassword.length < 6) {
        throw new ApiClientError(
          'Mật khẩu mới phải có tối thiểu 6 ký tự.',
          400,
          'VALIDATION_ERROR',
        );
      }
      return mockDelay(
        {
          message: `Đã đặt lại mật khẩu cho ${target.fullName} (${target.code}).`,
        },
        360,
      );
    }

    const res = await apiClient.post<
      ApiResponse<{ message: string }>,
      { newPassword: string }
    >(`/employees/${encodeURIComponent(payload.employeeId)}/reset-password`, {
      newPassword: payload.newPassword,
    });
    return res.data;
  },
};
