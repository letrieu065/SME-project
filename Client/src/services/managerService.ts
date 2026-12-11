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
import { employeeService } from './employeeService';
import {
  mapServerRequestToRecord,
  requestService,
  type ServerRequestResponse,
} from './requestService';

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

    const res = await apiClient.get<ApiResponse<ServerRequestResponse[]>>('/requests/pending');
    const mapped = (res.data ?? []).map((item) => mapServerRequestToRecord(item));
    const statusFilter = params?.status ?? 'pending';
    const items =
      statusFilter === 'all'
        ? mapped
        : mapped.filter((item) => item.status === statusFilter);

    return {
      department: params?.department?.trim() || mapped[0]?.department || 'Phòng ban',
      items,
      stats: computeRequestStats(mapped),
    };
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
              ? `Trưởng phòng đã phê duyệt · ${today}`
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

    return requestService.reviewRequest(payload);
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
      const items = !search
        ? scoped
        : scoped.filter(
            (emp) =>
              emp.fullName.toLowerCase().includes(search) ||
              emp.code.toLowerCase().includes(search),
          );

      return mockDelay(
        {
          department: departmentName,
          items,
          stats: computeEmployeeStats(scoped),
        },
        240,
      );
    }

    const result = await employeeService.getEmployees({
      search: params?.search,
    });
    return {
      department: params?.department?.trim() || result.items[0]?.department || 'Phòng ban',
      items: result.items,
      stats: result.stats,
    };
  },
};
