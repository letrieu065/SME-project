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

interface ServerDepartmentResponse {
  maPB: string;
  tenPB: string;
  truongPhongMaNV?: string | null;
  tenTruongPhong?: string | null;
  moTa?: string | null;
  soNhanVien?: number;
}

function mapServerDepartment(d: ServerDepartmentResponse): DepartmentRecord {
  return {
    id: d.maPB,
    code: d.maPB,
    name: d.tenPB,
    managerName: d.tenTruongPhong ?? d.truongPhongMaNV ?? 'Chưa phân công',
    employeeCount: Number(d.soNhanVien ?? 0),
    description: d.moTa ?? '',
  };
}

let settingsStore: SettingsBundle = structuredClone(MOCK_SETTINGS_BUNDLE);

async function fetchServerDepartments(): Promise<DepartmentRecord[]> {
  const res = await apiClient.get<ApiResponse<ServerDepartmentResponse[]>>('/departments');
  return (res.data ?? []).map(mapServerDepartment);
}

export const settingsService = {
  async getSettingsBundle(): Promise<SettingsBundle> {
    if (isMockMode) {
      return mockDelay(settingsStore, 240);
    }

    const [departments, configRes, permissionsRes] = await Promise.all([
      fetchServerDepartments(),
      apiClient.get<ApiResponse<Record<string, string | number>>>('/system/configs'),
      apiClient.get<ApiResponse<PermissionFeatureRow[]>>('/system/configs/permissions'),
    ]);

    const cfg = configRes.data ?? {};
    return {
      company: {
        name: 'PTIT HRM SME',
        taxCode: '',
        phone: '',
        email: '',
        address: '',
        website: '',
        viDoCongTy: Number(cfg.viDoCongTy ?? 0),
        kinhDoCongTy: Number(cfg.kinhDoCongTy ?? 0),
      },
      departments,
      roles: structuredClone(MOCK_SETTINGS_BUNDLE.roles),
      permissions: permissionsRes.data?.length
        ? permissionsRes.data
        : structuredClone(MOCK_SETTINGS_BUNDLE.permissions),
      attendancePolicy: {
        workStartTime: String(cfg.gioBatDauCa ?? '08:00'),
        workEndTime: String(cfg.gioKetThucCa ?? '17:00'),
        lateGraceMinutes: Number(cfg.thoiGianChoPhepTrePhut ?? 15),
        earlyLeaveGraceMinutes: 0,
        requireGpsCheckin: true,
        shiftTemplates: [],
      },
      leavePolicy: {
        annualLeaveDays: Number(cfg.soNgayPhepNamMacDinh ?? 12),
        advanceNoticeDays: 1,
        allowCarryOver: false,
        maxCarryOverDays: 0,
        requireAttachmentForSickLeave: false,
      },
      payrollPolicy: {
        standardWorkDays: 22,
        payrollDayOfMonth: 5,
        overtimeWeekdayRate: Number(cfg.heSoLuongOT ?? 1.5),
        overtimeWeekendRate: 2,
        socialInsuranceRate: Math.round(Number(cfg.tyLeBaoHiemBatBuoc ?? 0.105) * 10000) / 100,
      },
      activityLogs: [],
    };
  },

  async changeMyPassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    if (isMockMode) {
      if (!payload.currentPassword) {
        throw new ApiClientError('Vui lòng nhập mật khẩu hiện tại.', 400);
      }
      if (payload.newPassword.length < 8) {
        throw new ApiClientError('Mật khẩu mới phải có tối thiểu 8 ký tự.', 400);
      }
      return mockDelay({ message: 'Đổi mật khẩu thành công.' }, 300);
    }
    const res = await apiClient.put<ApiResponse<null>, typeof payload>(
      '/auth/change-password',
      payload,
    );
    return { message: res.message ?? 'Đổi mật khẩu thành công.' };
  },

  async saveCompanyInfo(payload: CompanyInfoSettings): Promise<CompanyInfoSettings> {
    if (isMockMode) {
      settingsStore = { ...settingsStore, company: { ...payload } };
      return mockDelay(settingsStore.company, 260);
    }
    await apiClient.put('/system/configs', {
      viDoCongTy: payload.viDoCongTy,
      kinhDoCongTy: payload.kinhDoCongTy,
    });
    return payload;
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

    await apiClient.post<
      ApiResponse<ServerDepartmentResponse>,
      { maPB: string; tenPB: string; moTa?: string }
    >('/departments', {
      maPB: payload.code.trim().toUpperCase(),
      tenPB: payload.name.trim(),
      ...(payload.description.trim() ? { moTa: payload.description.trim() } : {}),
    });
    return fetchServerDepartments();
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

    await apiClient.put<
      ApiResponse<ServerDepartmentResponse>,
      { tenPB: string; moTa?: string }
    >(`/departments/${encodeURIComponent(id)}`, {
      tenPB: payload.name.trim(),
      ...(payload.description.trim() ? { moTa: payload.description.trim() } : {}),
    });
    return fetchServerDepartments();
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

    await apiClient.delete<ApiResponse<null>>(`/departments/${encodeURIComponent(id)}`);
    return fetchServerDepartments();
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
    const res = await apiClient.put<ApiResponse<PermissionFeatureRow[]>, PermissionFeatureRow[]>(
      '/system/configs/permissions',
      permissions,
    );
    return res.data ?? permissions;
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
    await apiClient.put<ApiResponse<Record<string, unknown>>, Record<string, unknown>>(
      '/system/configs',
      { thoiGianChoPhepTrePhut: policy.lateGraceMinutes },
    );
    return policy;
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
    void template;
    throw new ApiClientError(
      'Chức năng quản lý ca mẫu chưa được hỗ trợ trên Backend.',
      501,
      'NOT_IMPLEMENTED',
    );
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
    void id;
    throw new ApiClientError(
      'Chức năng xóa ca mẫu chưa được hỗ trợ trên Backend.',
      501,
      'NOT_IMPLEMENTED',
    );
  },

  async saveLeavePolicy(policy: LeavePolicySettings): Promise<LeavePolicySettings> {
    if (isMockMode) {
      settingsStore = { ...settingsStore, leavePolicy: { ...policy } };
      return mockDelay(settingsStore.leavePolicy, 240);
    }
    await apiClient.put<ApiResponse<Record<string, unknown>>, Record<string, unknown>>(
      '/system/configs',
      { soNgayPhepNamMacDinh: policy.annualLeaveDays },
    );
    return policy;
  },

  async savePayrollPolicy(
    policy: PayrollPolicySettings,
  ): Promise<PayrollPolicySettings> {
    if (isMockMode) {
      settingsStore = { ...settingsStore, payrollPolicy: { ...policy } };
      return mockDelay(settingsStore.payrollPolicy, 240);
    }
    await apiClient.put<ApiResponse<Record<string, unknown>>, Record<string, unknown>>(
      '/system/configs',
      {
        heSoLuongOT: policy.overtimeWeekdayRate,
        tyLeBaoHiemBatBuoc: Math.round((policy.socialInsuranceRate / 100) * 10000) / 10000,
      },
    );
    return policy;
  },
};
