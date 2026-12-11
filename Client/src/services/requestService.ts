import { MOCK_REQUESTS } from '../data/requestsMock';
import type { ApiResponse } from '../types/common';
import type {
  CreateRequestPayload,
  RequestFilterParams,
  RequestRecord,
  RequestStats,
  RequestType,
  ReviewRequestPayload,
} from '../types/request';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';

let mockRequestStore: RequestRecord[] = structuredClone(MOCK_REQUESTS);

function mapTypeLabel(type: RequestType): string {
  switch (type) {
    case 'leave':
      return 'Nghỉ phép';
    case 'overtime':
      return 'Làm thêm giờ';
    case 'attendance_explanation':
      return 'Giải trình công';
    case 'other':
      return 'Khác';
  }
}

function formatToday(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function computeStats(list: RequestRecord[]): RequestStats {
  return {
    pending: list.filter((r) => r.status === 'pending').length,
    approved: list.filter((r) => r.status === 'approved').length,
    rejected: list.filter((r) => r.status === 'rejected').length,
  };
}

export const requestService = {
  async getRequests(
    filters: RequestFilterParams,
  ): Promise<{ items: RequestRecord[]; stats: RequestStats }> {
    if (isMockMode) {
      const scopedList =
        filters.scope === 'mine'
          ? mockRequestStore.filter((r) => r.isMine)
          : mockRequestStore;

      const search = filters.search.trim().toLowerCase();
      const filtered = scopedList.filter((item) => {
        if (search) {
          const matches =
            item.employeeName.toLowerCase().includes(search) ||
            item.code.toLowerCase().includes(search) ||
            item.summaryReason.toLowerCase().includes(search);
          if (!matches) return false;
        }
        if (filters.type !== 'all' && item.type !== filters.type) return false;
        if (filters.status !== 'all' && item.status !== filters.status) return false;
        return true;
      });

      return mockDelay(
        {
          items: filtered,
          stats: computeStats(scopedList),
        },
        240,
      );
    }

    const params = new URLSearchParams();
    params.set('scope', filters.scope);
    if (filters.search) params.set('search', filters.search);
    if (filters.type !== 'all') params.set('type', filters.type);
    if (filters.status !== 'all') params.set('status', filters.status);

    const res = await apiClient.get<
      ApiResponse<{ items: RequestRecord[]; stats: RequestStats }>
    >(`/requests?${params.toString()}`);
    return res.data;
  },

  async createRequest(
    payload: CreateRequestPayload,
    currentUserName: string,
  ): Promise<RequestRecord> {
    if (isMockMode) {
      const today = formatToday();
      const nextIndex = mockRequestStore.length + 1;
      const code = `YC${String(nextIndex).padStart(3, '0')}`;

      let timeDetail = payload.startDate;
      if (payload.type === 'leave' && payload.endDate) {
        timeDetail = `${payload.startDate} – ${payload.endDate}`;
      } else if (
        (payload.type === 'overtime' || payload.type === 'attendance_explanation') &&
        payload.startTime
      ) {
        timeDetail = payload.endTime
          ? `${payload.startDate} · ${payload.startTime} – ${payload.endTime}`
          : `${payload.startDate} · ${payload.startTime}`;
      }

      const newRequest: RequestRecord = {
        id: `REQ-${String(nextIndex).padStart(3, '0')}`,
        code,
        employeeId: 'EMP-001',
        employeeName: currentUserName,
        isMine: true,
        type: payload.type,
        typeLabel: mapTypeLabel(payload.type),
        submittedDate: today,
        status: 'pending',
        statusLabel: 'Chờ duyệt',
        summaryReason: payload.reason.trim(),
        timeDetail,
        extraDetailLabel:
          payload.type === 'leave'
            ? 'Loại phép'
            : payload.type === 'other'
              ? 'Tiêu đề'
              : undefined,
        extraDetailValue:
          payload.type === 'leave'
            ? payload.leaveType
            : payload.type === 'other'
              ? payload.customTitle?.trim()
              : undefined,
        attachmentName: payload.attachmentName,
        approverName: 'Quản lý',
        timeline: [
          {
            id: 'tl-1',
            label: 'Yêu cầu đã gửi',
            detail: `${currentUserName} · ${today}`,
            tone: 'neutral',
          },
          {
            id: 'tl-2',
            label: 'Chờ duyệt',
            detail: 'Người phê duyệt: Quản lý',
            tone: 'pending',
          },
        ],
      };

      mockRequestStore = [newRequest, ...mockRequestStore];
      return mockDelay(newRequest, 320);
    }

    const res = await apiClient.post<ApiResponse<RequestRecord>, CreateRequestPayload>(
      '/requests',
      payload,
    );
    return res.data;
  },

  async reviewRequest(payload: ReviewRequestPayload): Promise<RequestRecord> {
    if (isMockMode) {
      const target = mockRequestStore.find((r) => r.id === payload.requestId);
      if (!target) {
        throw new ApiClientError('Không tìm thấy yêu cầu.', 404, 'NOT_FOUND');
      }
      if (payload.decision === 'rejected' && !payload.note?.trim()) {
        throw new ApiClientError(
          'Vui lòng nhập lý do từ chối.',
          400,
          'VALIDATION_ERROR',
        );
      }

      const today = formatToday();
      const isApproved = payload.decision === 'approved';
      const noteText = payload.note?.trim();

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
              ? `Quản lý đã phê duyệt · ${today}${noteText ? ` (${noteText})` : ''}`
              : `Quản lý từ chối · ${today} · Lý do: ${noteText ?? ''}`,
            tone: isApproved ? 'approved' : 'rejected',
          },
        ],
      };

      mockRequestStore = mockRequestStore.map((r) =>
        r.id === payload.requestId ? updated : r,
      );
      return mockDelay(updated, 300);
    }

    const res = await apiClient.post<
      ApiResponse<RequestRecord>,
      { decision: 'approved' | 'rejected'; note?: string }
    >(`/requests/${encodeURIComponent(payload.requestId)}/review`, {
      decision: payload.decision,
      note: payload.note,
    });
    return res.data;
  },
};
