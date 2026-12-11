import type {
  RequestRecord,
  RequestStatus,
  RequestType,
} from '../types/request';

export const REQUEST_TYPE_TABS: Array<{
  value: RequestType | 'all';
  label: string;
}> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'leave', label: 'Nghỉ phép' },
  { value: 'overtime', label: 'Làm thêm giờ' },
  { value: 'attendance_explanation', label: 'Giải trình công' },
  { value: 'other', label: 'Khác' },
];

export const REQUEST_STATUS_OPTIONS: Array<{
  value: RequestStatus;
  label: string;
}> = [
  { value: 'pending', label: 'Chờ duyệt' },
  { value: 'approved', label: 'Đã duyệt' },
  { value: 'rejected', label: 'Đã từ chối' },
];

export const LEAVE_TYPE_OPTIONS: string[] = [
  'Nghỉ phép năm',
  'Nghỉ ốm',
  'Nghỉ việc riêng',
  'Nghỉ không lương',
];

export const MOCK_REQUESTS: RequestRecord[] = [
  {
    id: 'REQ-001',
    code: 'YC001',
    employeeId: 'EMP-002',
    employeeName: 'User 2',
    isMine: false,
    type: 'leave',
    typeLabel: 'Nghỉ phép',
    submittedDate: '04/12/2026',
    status: 'pending',
    statusLabel: 'Chờ duyệt',
    summaryReason: 'Có việc gia đình',
    timeDetail: '08/12/2026 – 09/12/2026',
    extraDetailLabel: 'Loại phép',
    extraDetailValue: 'Nghỉ phép năm',
    approverName: 'Quản lý',
    timeline: [
      {
        id: 'tl-1',
        label: 'Yêu cầu đã gửi',
        detail: 'User 2 · 04/12/2026',
        tone: 'neutral',
      },
      {
        id: 'tl-2',
        label: 'Chờ duyệt',
        detail: 'Người phê duyệt: Quản lý',
        tone: 'pending',
      },
    ],
  },
  {
    id: 'REQ-002',
    code: 'YC002',
    employeeId: 'EMP-003',
    employeeName: 'User 3',
    isMine: false,
    type: 'overtime',
    typeLabel: 'Làm thêm giờ',
    submittedDate: '03/12/2026',
    status: 'pending',
    statusLabel: 'Chờ duyệt',
    summaryReason: 'Hoàn thành công việc',
    timeDetail: '03/12/2026 · 18:00 – 21:00',
    approverName: 'Quản lý',
    timeline: [
      {
        id: 'tl-1',
        label: 'Yêu cầu đã gửi',
        detail: 'User 3 · 03/12/2026',
        tone: 'neutral',
      },
      {
        id: 'tl-2',
        label: 'Chờ duyệt',
        detail: 'Người phê duyệt: Quản lý',
        tone: 'pending',
      },
    ],
  },
  {
    id: 'REQ-003',
    code: 'YC003',
    employeeId: 'EMP-004',
    employeeName: 'User 4',
    isMine: false,
    type: 'attendance_explanation',
    typeLabel: 'Giải trình công',
    submittedDate: '02/12/2026',
    status: 'approved',
    statusLabel: 'Đã duyệt',
    summaryReason: 'Quên check-out',
    timeDetail: '02/12/2026 · Giờ ra thực tế 17:30',
    approverName: 'Quản lý',
    timeline: [
      {
        id: 'tl-1',
        label: 'Yêu cầu đã gửi',
        detail: 'User 4 · 02/12/2026',
        tone: 'neutral',
      },
      {
        id: 'tl-2',
        label: 'Đã duyệt',
        detail: 'Quản lý đã phê duyệt · 02/12/2026',
        tone: 'approved',
      },
    ],
  },
  {
    id: 'REQ-004',
    code: 'YC004',
    employeeId: 'EMP-005',
    employeeName: 'User 5',
    isMine: false,
    type: 'leave',
    typeLabel: 'Nghỉ phép',
    submittedDate: '01/12/2026',
    status: 'rejected',
    statusLabel: 'Đã từ chối',
    summaryReason: 'Có việc cá nhân',
    timeDetail: '02/12/2026 – 03/12/2026',
    extraDetailLabel: 'Loại phép',
    extraDetailValue: 'Nghỉ việc riêng',
    approverName: 'Quản lý',
    reviewNote: 'Gửi đơn sát ngày trong thời gian cao điểm bàn giao.',
    timeline: [
      {
        id: 'tl-1',
        label: 'Yêu cầu đã gửi',
        detail: 'User 5 · 01/12/2026',
        tone: 'neutral',
      },
      {
        id: 'tl-2',
        label: 'Đã từ chối',
        detail: 'Quản lý từ chối · Lý do: Gửi đơn sát ngày trong thời gian cao điểm bàn giao.',
        tone: 'rejected',
      },
    ],
  },
  {
    id: 'REQ-005',
    code: 'YC005',
    employeeId: 'EMP-001',
    employeeName: 'User 1',
    isMine: true,
    type: 'overtime',
    typeLabel: 'Làm thêm giờ',
    submittedDate: '04/12/2026',
    status: 'pending',
    statusLabel: 'Chờ duyệt',
    summaryReason: 'Hỗ trợ dự án',
    timeDetail: '04/12/2026 · 17:30 – 20:00',
    approverName: 'Quản lý',
    timeline: [
      {
        id: 'tl-1',
        label: 'Yêu cầu đã gửi',
        detail: 'User 1 · 04/12/2026',
        tone: 'neutral',
      },
      {
        id: 'tl-2',
        label: 'Chờ duyệt',
        detail: 'Người phê duyệt: Quản lý',
        tone: 'pending',
      },
    ],
  },
  {
    id: 'REQ-006',
    code: 'YC006',
    employeeId: 'EMP-002',
    employeeName: 'User 2',
    isMine: false,
    type: 'other',
    typeLabel: 'Khác',
    submittedDate: '04/12/2026',
    status: 'pending',
    statusLabel: 'Chờ duyệt',
    summaryReason: 'Đề nghị cấp giấy xác nhận công tác',
    timeDetail: '04/12/2026',
    extraDetailLabel: 'Tiêu đề',
    extraDetailValue: 'Đề nghị cấp giấy xác nhận công tác',
    approverName: 'Quản lý',
    timeline: [
      {
        id: 'tl-1',
        label: 'Yêu cầu đã gửi',
        detail: 'User 2 · 04/12/2026',
        tone: 'neutral',
      },
      {
        id: 'tl-2',
        label: 'Chờ duyệt',
        detail: 'Người phê duyệt: Quản lý',
        tone: 'pending',
      },
    ],
  },
];
