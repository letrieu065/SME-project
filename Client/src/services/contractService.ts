import { MOCK_CONTRACTS } from '../data/contractsMock';
import { MOCK_EMPLOYEES } from '../data/employeesMock';
import type { ApiResponse } from '../types/common';
import type {
  ContractFilterParams,
  ContractRecord,
  ContractStats,
  ContractStatus,
  CreateContractPayload,
  UpdateContractPayload,
} from '../types/contract';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';

let mockContractStore: ContractRecord[] = structuredClone(MOCK_CONTRACTS);

function mapContractStatusLabel(status: ContractStatus): string {
  switch (status) {
    case 'active':
      return 'Đang hiệu lực';
    case 'pending':
      return 'Chưa hiệu lực';
    case 'expired':
      return 'Đã hết hạn';
  }
}

function computeContractStats(list: ContractRecord[]): ContractStats {
  return {
    active: list.filter((c) => c.status === 'active').length,
    pending: list.filter((c) => c.status === 'pending').length,
    expired: list.filter((c) => c.status === 'expired').length,
  };
}

export const contractService = {
  async getContracts(
    filters?: Partial<ContractFilterParams>,
  ): Promise<{ items: ContractRecord[]; stats: ContractStats }> {
    if (isMockMode) {
      const search = (filters?.search ?? '').trim().toLowerCase();
      const type = filters?.type ?? 'all';
      const status = filters?.status ?? 'all';
      const department = filters?.department ?? 'all';

      const filtered = mockContractStore.filter((item) => {
        if (search) {
          const matches =
            item.code.toLowerCase().includes(search) ||
            item.employeeName.toLowerCase().includes(search);
          if (!matches) return false;
        }
        if (type !== 'all' && item.type !== type) return false;
        if (status !== 'all' && item.status !== status) return false;
        if (department !== 'all' && item.department !== department) return false;
        return true;
      });

      return mockDelay(
        {
          items: filtered,
          stats: computeContractStats(mockContractStore),
        },
        260,
      );
    }

    const params = new URLSearchParams();
    if (filters?.search) params.set('search', filters.search);
    if (filters?.type && filters.type !== 'all') params.set('type', filters.type);
    if (filters?.status && filters.status !== 'all') params.set('status', filters.status);
    if (filters?.department && filters.department !== 'all') {
      params.set('department', filters.department);
    }

    const query = params.toString();
    const res = await apiClient.get<
      ApiResponse<{ items: ContractRecord[]; stats: ContractStats }>
    >(`/contracts${query ? `?${query}` : ''}`);
    return res.data;
  },

  async createContract(payload: CreateContractPayload): Promise<ContractRecord> {
    if (isMockMode) {
      const duplicate = mockContractStore.some(
        (c) => c.code.toLowerCase() === payload.code.trim().toLowerCase(),
      );
      if (duplicate) {
        throw new ApiClientError(
          `Mã hợp đồng "${payload.code.trim()}" đã tồn tại.`,
          409,
          'DUPLICATE_CONTRACT_CODE',
        );
      }

      const employee = MOCK_EMPLOYEES.find((emp) => emp.id === payload.employeeId);
      const newContract: ContractRecord = {
        id: `CTR-${String(mockContractStore.length + 1).padStart(3, '0')}`,
        code: payload.code.trim().toUpperCase(),
        employeeId: payload.employeeId,
        employeeName: employee?.fullName ?? 'Nhân viên',
        department: employee?.department ?? 'Nhân sự',
        type: payload.type,
        startDate: payload.startDate.trim(),
        endDate:
          payload.type === 'Không xác định thời hạn' || !payload.endDate.trim()
            ? '—'
            : payload.endDate.trim(),
        status: 'active',
        statusLabel: 'Đang hiệu lực',
        baseSalary: payload.baseSalary,
        allowance: payload.allowance,
        notes: payload.notes.trim(),
      };

      mockContractStore = [newContract, ...mockContractStore];
      return mockDelay(newContract, 340);
    }

    const res = await apiClient.post<ApiResponse<ContractRecord>, CreateContractPayload>(
      '/contracts',
      payload,
    );
    return res.data;
  },

  async updateContract(
    id: string,
    payload: UpdateContractPayload,
  ): Promise<ContractRecord> {
    if (isMockMode) {
      const index = mockContractStore.findIndex((c) => c.id === id);
      if (index === -1) {
        throw new ApiClientError('Không tìm thấy hợp đồng.', 404, 'NOT_FOUND');
      }

      const current = mockContractStore[index];
      const nextStatus = payload.status ?? current.status;
      const nextType = payload.type ?? current.type;
      const nextEndDate =
        nextType === 'Không xác định thời hạn'
          ? '—'
          : (payload.endDate ?? current.endDate);

      const employee = payload.employeeId
        ? MOCK_EMPLOYEES.find((emp) => emp.id === payload.employeeId)
        : undefined;

      const updated: ContractRecord = {
        ...current,
        ...payload,
        code: payload.code?.trim().toUpperCase() ?? current.code,
        employeeName: employee ? employee.fullName : current.employeeName,
        department: employee ? employee.department : current.department,
        type: nextType,
        endDate: nextEndDate || '—',
        status: nextStatus,
        statusLabel: mapContractStatusLabel(nextStatus),
      };

      mockContractStore = mockContractStore.map((item) =>
        item.id === id ? updated : item,
      );
      return mockDelay(updated, 300);
    }

    const res = await apiClient.patch<ApiResponse<ContractRecord>, UpdateContractPayload>(
      `/contracts/${encodeURIComponent(id)}`,
      payload,
    );
    return res.data;
  },

  async deleteContract(id: string): Promise<void> {
    if (isMockMode) {
      const exists = mockContractStore.some((c) => c.id === id);
      if (!exists) {
        throw new ApiClientError('Không tìm thấy hợp đồng để xóa.', 404, 'NOT_FOUND');
      }
      mockContractStore = mockContractStore.filter((c) => c.id !== id);
      await mockDelay(undefined, 280);
      return;
    }

    await apiClient.delete<ApiResponse<null>>(`/contracts/${encodeURIComponent(id)}`);
  },
};
