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

let mockAccountStore: AccountRecord[] = structuredClone(MOCK_ACCOUNTS);

function formatToday(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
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

    const params = new URLSearchParams();
    if (filters?.search) params.set('search', filters.search);
    if (filters?.role && filters.role !== 'all') params.set('role', filters.role);
    if (filters?.status && filters.status !== 'all') params.set('status', filters.status);

    const query = params.toString();
    const res = await apiClient.get<
      ApiResponse<{ items: AccountRecord[]; stats: AccountStats }>
    >(`/accounts${query ? `?${query}` : ''}`);
    return res.data;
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

    const res = await apiClient.patch<ApiResponse<AccountRecord>, { role: AccountRole }>(
      `/accounts/${encodeURIComponent(id)}/role`,
      { role },
    );
    return res.data;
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
      ApiResponse<{ message: string }>,
      { newPassword: string }
    >(`/accounts/${encodeURIComponent(id)}/reset-password`, { newPassword });
    return res.data;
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

    const res = await apiClient.patch<ApiResponse<AccountRecord>, { locked: boolean }>(
      `/accounts/${encodeURIComponent(id)}/status`,
      { locked: lock },
    );
    return res.data;
  },
};
