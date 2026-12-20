export type RequestType =
  | 'leave'
  | 'overtime'
  | 'attendance_explanation';

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export type RequestScope = 'all' | 'mine';

export type TimelineTone = 'neutral' | 'pending' | 'approved' | 'rejected';

export interface RequestTimelineStep {
  id: string;
  label: string;
  detail: string;
  tone: TimelineTone;
}

export interface RequestRecord {
  id: string;
  code: string;
  employeeId: string;
  employeeName: string;
  department?: string;
  isMine: boolean;
  type: RequestType;
  typeLabel: string;
  submittedDate: string;
  status: RequestStatus;
  statusLabel: string;
  summaryReason: string;
  timeDetail: string;
  extraDetailLabel?: string;
  extraDetailValue?: string;
  attachmentName?: string;
  maChamCong?: string | null;
  approverName: string;
  reviewNote?: string;
  timeline: RequestTimelineStep[];
}

export interface RequestStats {
  pending: number;
  approved: number;
  rejected: number;
}

export interface RequestFilterParams {
  scope: RequestScope;
  search: string;
  type: RequestType | 'all';
  status: RequestStatus | 'all';
}

export interface CreateRequestPayload {
  type: RequestType;
  leaveType?: string;
  buoiNghi?: 'CA_NGAY' | 'BUOI_SANG' | 'BUOI_CHIEU';
  startDate: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  maChamCong?: string;
  reason: string;
  attachmentName?: string;
  attachmentFile?: File;
}

export interface ReviewRequestPayload {
  requestId: string;
  decision: 'approved' | 'rejected';
  note?: string;
}
