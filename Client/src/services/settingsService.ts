import { MOCK_SETTINGS_BUNDLE } from '../data/settingsMock';
import type { ShiftTemplate } from '../types/attendance';
import type { ApiResponse } from '../types/common';
import type {
  AttendancePolicySettings,
  CompanyInfoSettings,
  DepartmentRecord,
  LeavePolicySettings,
  PayrollPolicySettings,
  PermissionFeatureRow,
  SettingsBundle,
} from '../types/settings';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';

let settingsStore: SettingsBundle = structuredClone(MOCK_SETTINGS_BUNDLE);

export const settingsService = {
  async getSettingsBundle(): Promise<SettingsBundle> {
    if (isMockMode) {
      return mockDelay(settingsStore, 240);
    }
    const res = await apiClient.get<ApiResponse<SettingsBundle>>('/settings');
    return res.data;
  },

  async changeMyPassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    if (isMockMode) {
      if (!payload.currentPassword) {
        throw new ApiClientError('Vui lòng nhập mật khẩu hiện tại.', 400);
      }
      if (payload.newPassword.length < 6) {
        throw new ApiClientError('Mật khẩu mới phải có tối thiểu 6 ký tự.', 400);
      }
      return mockDelay({ message: 'Đổi mật khẩu thành công.' }, 300);
    }
    const res = await apiClient.post<
      ApiResponse<{ message: string }>,
      typeof payload
    >('/settings/account/change-password', payload);
    return res.data;
  },

  async saveCompanyInfo(payload: CompanyInfoSettings): Promise<CompanyInfoSettings> {
    if (isMockMode) {
      settingsStore = { ...settingsStore, company: { ...payload } };
      return mockDelay(settingsStore.company, 260);
    }
    const res = await apiClient.put<
      ApiResponse<CompanyInfoSettings>,
      CompanyInfoSettings
    >('/settings/company', payload);
    return res.data;
  },

  async createDepartment(payload: {
    code: string;
    name: string;
    managerName: string;
    description: string;
  }): Promise<DepartmentRecord[]> {
    if (isMockMode) {
      const code = payload.code.trim().toUpperCase();
      if (settingsStore.departments.some((d) => d.code === code)) {
        throw new ApiClientError(`Mã phòng ban "${code}" đã tồn tại.`, 409);
      }
      const created: DepartmentRecord = {
        id: `DEP-${String(settingsStore.departments.length + 1).padStart(3, '0')}`,
        code,
        name: payload.name.trim(),
        managerName: payload.managerName.trim() || 'Chưa phân công',
        employeeCount: 0,
        description: payload.description.trim(),
      };
      settingsStore = {
        ...settingsStore,
        departments: [...settingsStore.departments, created],
      };
      return mockDelay(settingsStore.departments, 260);
    }
    const res = await apiClient.post<ApiResponse<DepartmentRecord[]>, typeof payload>(
      '/settings/departments',
      payload,
    );
    return res.data;
  },

  async updateDepartment(
    id: string,
    payload: {
      code: string;
      name: string;
      managerName: string;
      description: string;
    },
  ): Promise<DepartmentRecord[]> {
    if (isMockMode) {
      settingsStore = {
        ...settingsStore,
        departments: settingsStore.departments.map((d) =>
          d.id === id
            ? {
                ...d,
                code: payload.code.trim().toUpperCase(),
                name: payload.name.trim(),
                managerName: payload.managerName.trim(),
                description: payload.description.trim(),
              }
            : d,
        ),
      };
      return mockDelay(settingsStore.departments, 240);
    }
    const res = await apiClient.patch<ApiResponse<DepartmentRecord[]>, typeof payload>(
      `/settings/departments/${encodeURIComponent(id)}`,
      payload,
    );
    return res.data;
  },

  async deleteDepartment(id: string): Promise<DepartmentRecord[]> {
    if (isMockMode) {
      const target = settingsStore.departments.find((d) => d.id === id);
      if (!target) {
        throw new ApiClientError('Không tìm thấy phòng ban.', 404);
      }
      if (target.employeeCount > 0) {
        throw new ApiClientError(
          `Phòng "${target.name}" đang có ${target.employeeCount} nhân viên, không thể xóa.`,
          400,
        );
      }
      settingsStore = {
        ...settingsStore,
        departments: settingsStore.departments.filter((d) => d.id !== id),
      };
      return mockDelay(settingsStore.departments, 240);
    }
    const res = await apiClient.delete<ApiResponse<DepartmentRecord[]>>(
      `/settings/departments/${encodeURIComponent(id)}`,
    );
    return res.data;
  },

  async savePermissions(
    permissions: PermissionFeatureRow[],
  ): Promise<PermissionFeatureRow[]> {
    if (isMockMode) {
      settingsStore = {
        ...settingsStore,
        permissions: structuredClone(permissions),
      };
      return mockDelay(settingsStore.permissions, 240);
    }
    const res = await apiClient.put<
      ApiResponse<PermissionFeatureRow[]>,
      PermissionFeatureRow[]
    >('/settings/permissions', permissions);
    return res.data;
  },

  async saveAttendancePolicy(
    policy: AttendancePolicySettings,
  ): Promise<AttendancePolicySettings> {
    if (isMockMode) {
      settingsStore = {
        ...settingsStore,
        attendancePolicy: structuredClone(policy),
      };
      return mockDelay(settingsStore.attendancePolicy, 240);
    }
    const res = await apiClient.put<
      ApiResponse<AttendancePolicySettings>,
      AttendancePolicySettings
    >('/settings/policies/attendance', policy);
    return res.data;
  },

  async saveShiftTemplate(
    template: Omit<ShiftTemplate, 'id'> & { id?: string },
  ): Promise<ShiftTemplate[]> {
    if (isMockMode) {
      const list = settingsStore.attendancePolicy.shiftTemplates;
      let nextList: ShiftTemplate[];
      if (template.id) {
        nextList = list.map((s) =>
          s.id === template.id ? { ...s, ...template, id: s.id } : s,
        );
      } else {
        const newShift: ShiftTemplate = {
          id: `SHF-${Date.now()}`,
          code: template.code.trim().toUpperCase(),
          name: template.name.trim(),
          startTime: template.startTime.trim(),
          endTime: template.endTime.trim(),
        };
        nextList = [...list, newShift];
      }
      settingsStore = {
        ...settingsStore,
        attendancePolicy: {
          ...settingsStore.attendancePolicy,
          shiftTemplates: nextList,
        },
      };
      return mockDelay(nextList, 220);
    }
    const res = await apiClient.post<ApiResponse<ShiftTemplate[]>, typeof template>(
      '/settings/policies/shifts',
      template,
    );
    return res.data;
  },

  async deleteShiftTemplate(id: string): Promise<ShiftTemplate[]> {
    if (isMockMode) {
      const nextList = settingsStore.attendancePolicy.shiftTemplates.filter(
        (s) => s.id !== id,
      );
      settingsStore = {
        ...settingsStore,
        attendancePolicy: {
          ...settingsStore.attendancePolicy,
          shiftTemplates: nextList,
        },
      };
      return mockDelay(nextList, 220);
    }
    const res = await apiClient.delete<ApiResponse<ShiftTemplate[]>>(
      `/settings/policies/shifts/${encodeURIComponent(id)}`,
    );
    return res.data;
  },

  async saveLeavePolicy(policy: LeavePolicySettings): Promise<LeavePolicySettings> {
    if (isMockMode) {
      settingsStore = { ...settingsStore, leavePolicy: { ...policy } };
      return mockDelay(settingsStore.leavePolicy, 240);
    }
    const res = await apiClient.put<
      ApiResponse<LeavePolicySettings>,
      LeavePolicySettings
    >('/settings/policies/leave', policy);
    return res.data;
  },

  async savePayrollPolicy(
    policy: PayrollPolicySettings,
  ): Promise<PayrollPolicySettings> {
    if (isMockMode) {
      settingsStore = { ...settingsStore, payrollPolicy: { ...policy } };
      return mockDelay(settingsStore.payrollPolicy, 240);
    }
    const res = await apiClient.put<
      ApiResponse<PayrollPolicySettings>,
      PayrollPolicySettings
    >('/settings/policies/payroll', policy);
    return res.data;
  },
};
