import type { DashboardOverviewData } from '../types/dashboard';

export const MOCK_DASHBOARD_OVERVIEW: DashboardOverviewData = {
  kpis: [
    {
      id: 'kpi-staff',
      icon: 'users',
      label: 'Nhân viên bộ phận',
      value: 24,
      subtitle: 'Đang làm việc',
    },
    {
      id: 'kpi-present',
      icon: 'clock',
      label: 'Có mặt hôm nay',
      value: 20,
      subtitle: 'Theo giờ làm việc',
    },
    {
      id: 'kpi-unmarked',
      icon: 'unmarked',
      label: 'Chưa chấm công',
      value: 4,
      subtitle: 'Cần kiểm tra',
    },
    {
      id: 'kpi-pending',
      icon: 'requests',
      label: 'Đơn chờ duyệt',
      value: 3,
      subtitle: 'Cần xử lý',
    },
  ],
  pendingRequests: [
    {
      id: 'YC001',
      employeeName: 'Nguyễn Minh Anh',
      requestType: 'Nghỉ phép',
      submittedDate: '03/12/2026',
      status: 'pending',
      statusLabel: 'Chờ duyệt',
    },
    {
      id: 'YC002',
      employeeName: 'Trần Gia Huy',
      requestType: 'Giải trình công',
      submittedDate: '03/12/2026',
      status: 'pending',
      statusLabel: 'Chờ duyệt',
    },
    {
      id: 'YC003',
      employeeName: 'Lê Thu Hà',
      requestType: 'Nghỉ phép',
      submittedDate: '02/12/2026',
      status: 'pending',
      statusLabel: 'Chờ duyệt',
    },
  ],
  attendanceQuality: [
    {
      key: 'on_time',
      label: 'Đúng giờ',
      count: 18,
      colorHex: '#49a5c1',
    },
    {
      key: 'late',
      label: 'Đi muộn',
      count: 2,
      colorHex: '#e6a23c',
    },
    {
      key: 'unchecked',
      label: 'Chưa chấm công',
      count: 4,
      colorHex: '#aab8c6',
    },
  ],
};
