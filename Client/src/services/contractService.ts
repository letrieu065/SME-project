import { MOCK_CONTRACTS } from '../data/contractsMock';
import { MOCK_EMPLOYEES } from '../data/employeesMock';
import type { ApiResponse } from '../types/common';
import type {
  ContractFilterParams,
  ContractRecord,
  ContractStats,
  ContractStatus,
  ContractType,
  CreateContractPayload,
  UpdateContractPayload,
} from '../types/contract';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';

interface ServerContractResponse {
  maHopDong: string;
  maNV: string;
  tenNV?: string;
  tenPB?: string;
  loai: 'THU_VIEC' | 'XAC_DINH_THOI_HAN' | 'KHONG_XAC_DINH_THOI_HAN';
  ngayBatDau: string;
  ngayKetThuc?: string | null;
  luongCoBan: number;
  phuCap: number;
  trangThai?: 'HIEU_LUC' | 'HET_HAN' | 'DA_HUY';
}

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

function formatDateVi(isoOrDate: string): string {
  if (!isoOrDate) return '—';
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(isoOrDate)) return isoOrDate;
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function toIsoDate(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || trimmed === '—') return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (match) return `${match[3]}-${match[2]}-${match[1]}`;
  const d = new Date(trimmed);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

function mapServerContractTypeToUi(loai: ServerContractResponse['loai']): ContractType {
  switch (loai) {
    case 'THU_VIEC':
      return 'Thử việc';
    case 'KHONG_XAC_DINH_THOI_HAN':
      return 'Không xác định thời hạn';
    default:
      return 'Xác định thời hạn';
  }
}

function mapUiContractTypeToServer(type: ContractType): ServerContractResponse['loai'] {
  if (type === 'Thử việc') return 'THU_VIEC';
  if (type === 'Không xác định thời hạn') return 'KHONG_XAC_DINH_THOI_HAN';
  return 'XAC_DINH_THOI_HAN';
}

function mapServerContractToRecord(c: ServerContractResponse): ContractRecord {
  const status: ContractStatus =
    c.trangThai === 'HET_HAN' || c.trangThai === 'DA_HUY' ? 'expired' : 'active';
  return {
    id: c.maHopDong,
    code: c.maHopDong,
    employeeId: c.maNV,
    employeeName: c.tenNV ?? c.maNV,
    department: c.tenPB ?? '—',
    type: mapServerContractTypeToUi(c.loai),
    startDate: formatDateVi(c.ngayBatDau),
    endDate: c.ngayKetThuc ? formatDateVi(c.ngayKetThuc) : '—',
    status,
    statusLabel:
      c.trangThai === 'DA_HUY' ? 'Đã hủy' : mapContractStatusLabel(status),
    baseSalary: Number(c.luongCoBan ?? 0),
    allowance: Number(c.phuCap ?? 0),
    notes: '',
  };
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

    const res = await apiClient.get<ApiResponse<ServerContractResponse[]>>('/contracts');
    const allMapped = (res.data ?? []).map(mapServerContractToRecord);
    const search = (filters?.search ?? '').trim().toLowerCase();
    const type = filters?.type ?? 'all';
    const status = filters?.status ?? 'all';
    const department = filters?.department ?? 'all';

    const filtered = allMapped.filter((item) => {
      if (search) {
        const matches =
          item.code.toLowerCase().includes(search) ||
          item.employeeName.toLowerCase().includes(search) ||
          item.employeeId.toLowerCase().includes(search);
        if (!matches) return false;
      }
      if (type !== 'all' && item.type !== type) return false;
      if (status !== 'all' && item.status !== status) return false;
      if (department !== 'all' && item.department !== department) return false;
      return true;
    });

    return {
      items: filtered,
      stats: computeContractStats(allMapped),
    };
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

    const endDateIso =
      payload.type === 'Không xác định thời hạn' ? '' : toIsoDate(payload.endDate);
    const serverBody = {
      maHopDong: payload.code.trim().toUpperCase(),
      maNV: payload.employeeId.trim(),
      loai: mapUiContractTypeToServer(payload.type),
      ngayBatDau: toIsoDate(payload.startDate),
      ...(endDateIso ? { ngayKetThuc: endDateIso } : {}),
      luongCoBan: Number(payload.baseSalary),
      phuCap: Number(payload.allowance ?? 0),
    };

    const res = await apiClient.post<ApiResponse<ServerContractResponse>, typeof serverBody>(
      '/contracts',
      serverBody,
    );
    return mapServerContractToRecord(res.data);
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

    const endDateIso =
      payload.endDate && payload.type !== 'Không xác định thời hạn'
        ? toIsoDate(payload.endDate)
        : '';
    const serverBody: Record<string, unknown> = {
      ...(payload.type ? { loai: mapUiContractTypeToServer(payload.type) } : {}),
      ...(endDateIso ? { ngayKetThuc: endDateIso } : {}),
      ...(payload.baseSalary !== undefined ? { luongCoBan: Number(payload.baseSalary) } : {}),
      ...(payload.allowance !== undefined ? { phuCap: Number(payload.allowance) } : {}),
    };

    const res = await apiClient.put<ApiResponse<ServerContractResponse>, typeof serverBody>(
      `/contracts/${encodeURIComponent(id)}`,
      serverBody,
    );
    return mapServerContractToRecord(res.data);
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

    throw new ApiClientError(
      'Hệ thống không cho phép xóa hợp đồng lao động để bảo toàn dữ liệu pháp lý.',
      405,
      'METHOD_NOT_ALLOWED',
    );
  },
};
