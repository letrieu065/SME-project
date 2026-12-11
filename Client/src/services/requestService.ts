import { MOCK_REQUESTS } from '../data/requestsMock';
import type { ApiResponse } from '../types/common';
import type {
  CreateRequestPayload,
  RequestFilterParams,
  RequestRecord,
  RequestStats,
  RequestStatus,
  RequestType,
  ReviewRequestPayload,
} from '../types/request';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';

export interface ServerRequestResponse {
  maDon: string;
  maNV: string;
  tenNV?: string;
  maPB?: string;
  loai:
    | 'NGHI_PHEP_NAM'
    | 'NGHI_OM'
    | 'XIN_DI_MUON_VE_SOM'
    | 'LAM_THEM_GIO_OT'
    | 'GIAI_TRINH_QUEN_CHAM_CONG';
  ngayBatDau: string;
  ngayKetThuc: string;
  buoiNghi?: 'CA_NGAY' | 'BUOI_SANG' | 'BUOI_CHIEU';
  soNgayNghi?: number;
  soGioOT?: number;
  lyDo: string;
  anhMinhChung?: string | null;
  trangThai: 'CHO_DUYET' | 'DA_DUYET' | 'TU_CHOI';
  nguoiDuyetMaNV?: string | null;
  lyDoTuChoi?: string | null;
  ngayGui: string;
  ngayDuyet?: string | null;
}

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

function formatDateVi(iso: string): string {
  if (!iso) return '';
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(iso)) return iso;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export function toIsoDateStr(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return new Date().toISOString().slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (match) return `${match[3]}-${match[2]}-${match[1]}`;
  const d = new Date(trimmed);
  return Number.isNaN(d.getTime()) ? new Date().toISOString().slice(0, 10) : d.toISOString().slice(0, 10);
}

function mapServerRequestTypeToUi(loai: ServerRequestResponse['loai']): RequestType {
  switch (loai) {
    case 'LAM_THEM_GIO_OT':
      return 'overtime';
    case 'GIAI_TRINH_QUEN_CHAM_CONG':
      return 'attendance_explanation';
    case 'XIN_DI_MUON_VE_SOM':
    case 'NGHI_PHEP_NAM':
    case 'NGHI_OM':
    default:
      return 'leave';
  }
}

function mapServerRequestTypeLabel(loai: ServerRequestResponse['loai']): string {
  switch (loai) {
    case 'NGHI_PHEP_NAM':
      return 'Nghỉ phép năm';
    case 'NGHI_OM':
      return 'Nghỉ ốm';
    case 'XIN_DI_MUON_VE_SOM':
      return 'Xin đi muộn / về sớm';
    case 'LAM_THEM_GIO_OT':
      return 'Làm thêm giờ (OT)';
    case 'GIAI_TRINH_QUEN_CHAM_CONG':
      return 'Giải trình quên chấm công';
  }
}

function mapServerRequestStatusToUi(s: ServerRequestResponse['trangThai']): RequestStatus {
  if (s === 'DA_DUYET') return 'approved';
  if (s === 'TU_CHOI') return 'rejected';
  return 'pending';
}

export function mapServerRequestToRecord(
  req: ServerRequestResponse,
  currentUserId?: string,
): RequestRecord {
  const status = mapServerRequestStatusToUi(req.trangThai);
  const statusLabel =
    status === 'approved' ? 'Đã duyệt' : status === 'rejected' ? 'Đã từ chối' : 'Chờ duyệt';
  const startVi = formatDateVi(req.ngayBatDau);
  const endVi = formatDateVi(req.ngayKetThuc);
  const submittedVi = formatDateVi(req.ngayGui);
  const reviewedVi = req.ngayDuyet ? formatDateVi(req.ngayDuyet) : '';

  return {
    id: req.maDon,
    code: req.maDon,
    employeeId: req.maNV,
    employeeName: req.tenNV ?? req.maNV,
    department: req.maPB,
    isMine: Boolean(currentUserId && req.maNV === currentUserId),
    type: mapServerRequestTypeToUi(req.loai),
    typeLabel: mapServerRequestTypeLabel(req.loai),
    submittedDate: submittedVi,
    status,
    statusLabel,
    summaryReason: req.lyDo,
    timeDetail: startVi === endVi ? startVi : `${startVi} – ${endVi}`,
    extraDetailLabel: req.soGioOT ? 'Số giờ OT' : req.buoiNghi ? 'Buổi nghỉ' : undefined,
    extraDetailValue: req.soGioOT
      ? `${req.soGioOT} giờ`
      : req.buoiNghi === 'BUOI_SANG'
        ? 'Buổi sáng'
        : req.buoiNghi === 'BUOI_CHIEU'
          ? 'Buổi chiều'
          : req.buoiNghi === 'CA_NGAY'
            ? 'Cả ngày'
            : undefined,
    attachmentName: req.anhMinhChung ?? undefined,
    approverName: req.nguoiDuyetMaNV ?? 'Quản lý',
    reviewNote: req.lyDoTuChoi ?? undefined,
    timeline: [
      {
        id: 'tl-1',
        label: 'Yêu cầu đã gửi',
        detail: `${req.tenNV ?? req.maNV} · ${submittedVi}`,
        tone: 'neutral',
      },
      {
        id: 'tl-2',
        label: statusLabel,
        detail:
          status === 'pending'
            ? 'Đang chờ phê duyệt'
            : status === 'approved'
              ? `${req.nguoiDuyetMaNV ?? 'Quản lý'} đã duyệt${reviewedVi ? ` · ${reviewedVi}` : ''}`
              : `${req.nguoiDuyetMaNV ?? 'Quản lý'} từ chối${req.lyDoTuChoi ? ` · Lý do: ${req.lyDoTuChoi}` : ''}`,
        tone: status,
      },
    ],
  };
}

export function buildCreateRequestFormData(payload: CreateRequestPayload): FormData {
  const formData = new FormData();
  let serverLoai: ServerRequestResponse['loai'] = 'NGHI_PHEP_NAM';
  if (payload.type === 'overtime') {
    serverLoai = 'LAM_THEM_GIO_OT';
  } else if (payload.type === 'attendance_explanation') {
    serverLoai = 'GIAI_TRINH_QUEN_CHAM_CONG';
  } else if (payload.leaveType?.toLowerCase().includes('ốm')) {
    serverLoai = 'NGHI_OM';
  } else if (payload.leaveType?.toLowerCase().includes('muộn') || payload.leaveType?.toLowerCase().includes('sớm')) {
    serverLoai = 'XIN_DI_MUON_VE_SOM';
  }

  const startIso = toIsoDateStr(payload.startDate);
  const endIso = payload.endDate ? toIsoDateStr(payload.endDate) : startIso;

  formData.append('loai', serverLoai);
  formData.append('ngayBatDau', startIso);
  formData.append('ngayKetThuc', endIso);
  formData.append('lyDo', payload.reason.trim());
  if (payload.buoiNghi) {
    formData.append('buoiNghi', payload.buoiNghi);
  }
  if (payload.type === 'overtime' && payload.startTime && payload.endTime) {
    const [sh, sm] = payload.startTime.split(':').map(Number);
    const [eh, em] = payload.endTime.split(':').map(Number);
    if (!Number.isNaN(sh) && !Number.isNaN(eh)) {
      const hours = Math.max(0.5, Number(((eh * 60 + (em || 0) - (sh * 60 + (sm || 0))) / 60).toFixed(1)));
      formData.append('soGioOT', String(hours));
    }
  }
  if (payload.attachmentFile) {
    formData.append('anhMinhChung', payload.attachmentFile);
  }
  return formData;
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

    const res = await apiClient.get<ApiResponse<ServerRequestResponse[]>>('/requests/pending');
    const allMapped = (res.data ?? []).map((item) => mapServerRequestToRecord(item));
    const search = filters.search.trim().toLowerCase();
    const filtered = allMapped.filter((item) => {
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

    return {
      items: filtered,
      stats: computeStats(allMapped),
    };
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

    const formData = buildCreateRequestFormData(payload);
    const res = await apiClient.post<ApiResponse<ServerRequestResponse>, FormData>(
      '/requests',
      formData,
    );
    return mapServerRequestToRecord(res.data);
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

    const res = await apiClient.patch<
      ApiResponse<ServerRequestResponse>,
      { action: 'APPROVE' | 'REJECT'; lyDoTuChoi?: string }
    >(`/requests/${encodeURIComponent(payload.requestId)}/review`, {
      action: payload.decision === 'approved' ? 'APPROVE' : 'REJECT',
      ...(payload.note?.trim() ? { lyDoTuChoi: payload.note.trim() } : {}),
    });
    return mapServerRequestToRecord(res.data);
  },
};
