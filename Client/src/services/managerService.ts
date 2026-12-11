import {
  MOCK_DEPARTMENT_EMPLOYEES,
  MOCK_DEPARTMENT_REQUESTS,
  MOCK_MANAGER_DEPARTMENT,
} from '../data/managerMock';
import type { ApiResponse } from '../types/common';
import type { EmployeeRecord, EmployeeStats } from '../types/employee';
import type {
  RequestRecord,
  RequestStats,
  RequestStatus,
  ReviewRequestPayload,
} from '../types/request';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';

export interface DepartmentRequestsResponse {
  department: string;
  items: RequestRecord[];
  stats: RequestStats;
}

export interface DepartmentEmployeesResponse {
  department: string;
  items: EmployeeRecord[];
  stats: EmployeeStats;
}

let mockDepartmentRequestStore: RequestRecord[] = structuredClone(
  MOCK_DEPARTMENT_REQUESTS,
);
const mockDepartmentEmployeeStore: EmployeeRecord[] = structuredClone(
  MOCK_DEPARTMENT_EMPLOYEES,
);

function formatToday(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function computeRequestStats(list: RequestRecord[]): RequestStats {
  return {
    pending: list.filter((item) => item.status === 'pending').length,
    approved: list.filter((item) => item.status === 'approved').length,
    rejected: list.filter((item) => item.status === 'rejected').length,
  };
}

function computeEmployeeStats(list: EmployeeRecord[]): EmployeeStats {
  return {
    total: list.length,
    active: list.filter((emp) => emp.status === 'active').length,
    onLeave: list.filter((emp) => emp.status === 'on_leave').length,
    inactive: list.filter((emp) => emp.status === 'inactive').length,
  };
}

export const managerService = {
  async getDepartmentRequests(params?: {
    status?: RequestStatus | 'all';
    department?: string;
  }): Promise<DepartmentRequestsResponse> {
    if (isMockMode) {
      const departmentName = params?.department?.trim() || MOCK_MANAGER_DEPARTMENT;
      const scoped = mockDepartmentRequestStore.filter(
        (item) => (item.department ?? MOCK_MANAGER_DEPARTMENT) === departmentName,
      );
      const statusFilter = params?.status ?? 'pending';
      const items =
        statusFilter === 'all'
          ? scoped
          : scoped.filter((item) => item.status === statusFilter);

      return mockDelay(
        {
          department: departmentName,
          items,
          stats: computeRequestStats(scoped),
        },
        240,
      );
    }

    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set('status', params.status);
    if (params?.department) searchParams.set('department', params.department);
    const query = searchParams.toString();

    const res = await apiClient.get<ApiResponse<DepartmentRequestsResponse>>(
      `/manager/requests${query ? `?${query}` : ''}`,
    );
    return res.data;
  },

  async reviewDepartmentRequest(payload: ReviewRequestPayload): Promise<RequestRecord> {
    if (isMockMode) {
      const target = mockDepartmentRequestStore.find(
        (item) => item.id === payload.requestId,
      );
      if (!target) {
        throw new ApiClientError('Không tìm thấy yêu cầu.', 404, 'NOT_FOUND');
      }

      const noteText = payload.note?.trim();
      if (payload.decision === 'rejected' && !noteText) {
        throw new ApiClientError(
          'Vui lòng nhập lý do từ chối yêu cầu.',
          400,
          'VALIDATION_ERROR',
        );
      }

      const today = formatToday();
      const isApproved = payload.decision === 'approved';
      const updated: RequestRecord = {
        ...target,
        status: payload.decision,
        statusLabel: isApproved ? 'Đã duyệt' : 'Đã từ chối',
        reviewNote: noteText,
        timeline: [
          target.timeline[0],
          {
            id: 'tl-2',
            label: isApproved ? 'Đã duyệt' : 'Đã từ chối',
            detail: isApproved
              ? `Trưởng phòng đã phê duyệt · ${today}${noteText ? ` (${noteText})` : ''}`
              : `Trưởng phòng từ chối · ${today} · Lý do: ${noteText ?? ''}`,
            tone: isApproved ? 'approved' : 'rejected',
          },
        ],
      };

      mockDepartmentRequestStore = mockDepartmentRequestStore.map((item) =>
        item.id === payload.requestId ? updated : item,
      );
      return mockDelay(updated, 280);
    }

    const res = await apiClient.post<
      ApiResponse<RequestRecord>,
      { decision: 'approved' | 'rejected'; note?: string }
    >(`/manager/requests/${encodeURIComponent(payload.requestId)}/review`, {
      decision: payload.decision,
      note: payload.note,
    });
    return res.data;
  },

  async getDepartmentEmployees(params?: {
    search?: string;
    department?: string;
  }): Promise<DepartmentEmployeesResponse> {
    if (isMockMode) {
      const departmentName = params?.department?.trim() || MOCK_MANAGER_DEPARTMENT;
      const scoped = mockDepartmentEmployeeStore.filter(
        (emp) => emp.department === departmentName,
      );
      const search = (params?.search ?? '').trim().toLowerCase();
      const filtered = search
        ? scoped.filter(
            (emp) =>
              emp.fullName.toLowerCase().includes(search) ||
              emp.code.toLowerCase().includes(search) ||
              emp.jobTitle.toLowerCase().includes(search) ||
              emp.email.toLowerCase().includes(search) ||
              emp.phone.toLowerCase().includes(search),
          )
        : scoped;

      return mockDelay(
        {
          department: departmentName,
          items: filtered,
          stats: computeEmployeeStats(scoped),
        },
        240,
      );
    }

    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set('search', params.search);
    if (params?.department) searchParams.set('department', params.department);
    const query = searchParams.toString();

    const res = await apiClient.get<ApiResponse<DepartmentEmployeesResponse>>(
      `/manager/employees${query ? `?${query}` : ''}`,
    );
    return res.data;
  },
};
