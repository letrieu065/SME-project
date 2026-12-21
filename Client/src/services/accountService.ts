import { MOCK_ACCOUNTS } from '../data/accountsMock';
import type {
  AccountFilterParams,
  AccountRecord,
  AccountRole,
  AccountStats,
  AccountStatus,
} from '../types/account';
import type { ApiResponse } from '../types/common';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';

interface ServerUserAccountResponse {
  maNV: string;
  email: string;
  tenNV?: string;
  maPB?: string;
  trangThai: 'HOAT_DONG' | 'BI_KHOA';
  soLanDangNhapSai: number;
  roles?: Array<'EMPLOYEE' | 'MANAGER' | 'HR' | 'ACCOUNTANT' | 'ADMIN'>;
}

let mockAccountStore: AccountRecord[] = structuredClone(MOCK_ACCOUNTS);

function formatToday(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function mapServerUserToAccountRecord(u: ServerUserAccountResponse): AccountRecord {
  const isLocked = u.trangThai === 'BI_KHOA';
  const status: AccountStatus = isLocked ? 'locked' : 'active';
  let role: AccountRole = 'Nhân viên';
  if (u.roles?.includes('ADMIN')) {
    role = 'Quản trị viên';
  } else if (u.roles?.includes('HR')) {
    role = 'Nhân sự';
  } else if (u.roles?.includes('MANAGER')) {
    role = 'Quản lý';
  } else if (u.roles?.includes('ACCOUNTANT')) {
    role = 'Kế toán';
  }

  return {
    id: u.maNV,
    employeeCode: u.maNV,
    employeeName: u.tenNV ?? u.maNV,
    phone: u.email,
    email: u.email,
    department: u.maPB ?? '—',
    role,
    status,
    statusLabel: isLocked ? 'Đã khóa' : 'Đang hoạt động',
    updatedAt: formatToday(),
  };
}

function computeAccountStats(list: AccountRecord[]): AccountStats {
  return {
    total: list.length,
    active: list.filter((acc) => acc.status === 'active').length,
    locked: list.filter((acc) => acc.status === 'locked').length,
  };
}

export const accountService = {
  async getAccounts(
    filters?: Partial<AccountFilterParams>,
  ): Promise<{ items: AccountRecord[]; stats: AccountStats }> {
    if (isMockMode) {
      const search = (filters?.search ?? '').trim().toLowerCase();
      const role = filters?.role ?? 'all';
      const status = filters?.status ?? 'all';

      const filtered = mockAccountStore.filter((acc) => {
        if (search) {
          const matches =
            acc.employeeName.toLowerCase().includes(search) ||
            acc.employeeCode.toLowerCase().includes(search) ||
            acc.phone.toLowerCase().includes(search);
          if (!matches) return false;
        }
        if (role !== 'all' && acc.role !== role) return false;
        if (status !== 'all' && acc.status !== status) return false;
        return true;
      });

      return mockDelay(
        {
          items: filtered,
          stats: computeAccountStats(mockAccountStore),
        },
        260,
      );
    }

    const res = await apiClient.get<ApiResponse<ServerUserAccountResponse[]>>('/users?limit=100');
    const allMapped = (res.data ?? []).map(mapServerUserToAccountRecord);
    const search = (filters?.search ?? '').trim().toLowerCase();
    const role = filters?.role ?? 'all';
    const status = filters?.status ?? 'all';

    const filtered = allMapped.filter((acc) => {
      if (search) {
        const matches =
          acc.employeeName.toLowerCase().includes(search) ||
          acc.employeeCode.toLowerCase().includes(search) ||
          acc.phone.toLowerCase().includes(search);
        if (!matches) return false;
      }
      if (role !== 'all' && acc.role !== role) return false;
      if (status !== 'all' && acc.status !== status) return false;
      return true;
    });

    return {
      items: filtered,
      stats: computeAccountStats(allMapped),
    };
  },

  async updateAccountRole(id: string, role: AccountRole): Promise<AccountRecord> {
    if (isMockMode) {
      const target = mockAccountStore.find((acc) => acc.id === id);
      if (!target) {
        throw new ApiClientError('Không tìm thấy tài khoản.', 404, 'NOT_FOUND');
      }

      const updated: AccountRecord = {
        ...target,
        role,
        updatedAt: formatToday(),
      };
      mockAccountStore = mockAccountStore.map((acc) => (acc.id === id ? updated : acc));
      return mockDelay(updated, 300);
    }

    throw new ApiClientError(
      'Backend hiện quản lý vai trò trực tiếp trên hồ sơ nhân viên.',
      405,
      'METHOD_NOT_ALLOWED',
    );
  },

  async resetAccountPassword(
    id: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    if (isMockMode) {
      const target = mockAccountStore.find((acc) => acc.id === id);
      if (!target) {
        throw new ApiClientError('Không tìm thấy tài khoản.', 404, 'NOT_FOUND');
      }
      if (newPassword.length < 6) {
        throw new ApiClientError(
          'Mật khẩu mới phải có tối thiểu 6 ký tự.',
          400,
          'VALIDATION_ERROR',
        );
      }

      mockAccountStore = mockAccountStore.map((acc) =>
        acc.id === id ? { ...acc, updatedAt: formatToday() } : acc,
      );
      return mockDelay(
        {
          message: `Đã đặt lại mật khẩu cho tài khoản ${target.employeeName} (${target.employeeCode}).`,
        },
        320,
      );
    }

    const res = await apiClient.post<
      ApiResponse<{ message?: string }>,
      Record<string, never>
    >(`/users/${encodeURIComponent(id)}/reset-password-admin`, {});
    return {
      message: res.message ?? 'Đã đặt lại mật khẩu cho tài khoản.',
    };
  },

  async toggleAccountLock(id: string, lock: boolean): Promise<AccountRecord> {
    if (isMockMode) {
      const target = mockAccountStore.find((acc) => acc.id === id);
      if (!target) {
        throw new ApiClientError('Không tìm thấy tài khoản.', 404, 'NOT_FOUND');
      }

      const nextStatus: AccountStatus = lock ? 'locked' : 'active';
      const updated: AccountRecord = {
        ...target,
        status: nextStatus,
        statusLabel: lock ? 'Đã khóa' : 'Đang hoạt động',
        updatedAt: formatToday(),
      };
      mockAccountStore = mockAccountStore.map((acc) => (acc.id === id ? updated : acc));
      return mockDelay(updated, 300);
    }

    const res = await apiClient.patch<
      ApiResponse<ServerUserAccountResponse>,
      { status: 'HOAT_DONG' | 'BI_KHOA' }
    >(`/users/${encodeURIComponent(id)}/status`, {
      status: lock ? 'BI_KHOA' : 'HOAT_DONG',
    });
    return mapServerUserToAccountRecord(res.data);
  },
};
