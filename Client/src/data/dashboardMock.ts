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
      subtitle: 'Theo lịch ca',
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
  todayShift: {
    dateLabel: 'Thứ năm, 03/12/2026',
    shiftName: 'Ca hành chính',
    timeRange: '08:00 – 17:00',
    employeeCount: 24,
  },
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
  defaultSelectedDateIso: '2026-12-03',
  calendarSchedules: {
    '2026-12-03': {
      dateIso: '2026-12-03',
      displayDate: '03/12/2026',
      shiftTime: '08:00 – 17:00',
      employees: ['Nguyễn Minh Anh', 'Trần Gia Huy', 'Lê Thu Hà'],
    },
    '2026-12-04': {
      dateIso: '2026-12-04',
      displayDate: '04/12/2026',
      shiftTime: '08:00 – 17:00',
      employees: ['Phạm Quốc Bảo', 'Hoàng Thảo Vy', 'Vũ Đức Mạnh'],
    },
    '2026-12-07': {
      dateIso: '2026-12-07',
      displayDate: '07/12/2026',
      shiftTime: '08:00 – 17:00',
      employees: ['Nguyễn Minh Anh', 'Phạm Quốc Bảo', 'Đỗ Lan Phương'],
    },
    '2026-12-09': {
      dateIso: '2026-12-09',
      displayDate: '09/12/2026',
      shiftTime: '08:00 – 17:00',
      employees: ['User 1', 'User 2', 'User 3'],
    },
    '2026-12-10': {
      dateIso: '2026-12-10',
      displayDate: '10/12/2026',
      shiftTime: '08:00 – 17:00',
      employees: ['Trần Gia Huy', 'Lê Thu Hà', 'Hoàng Thảo Vy'],
    },
    '2026-12-11': {
      dateIso: '2026-12-11',
      displayDate: '11/12/2026',
      shiftTime: '08:30 – 17:30',
      employees: ['Vũ Đức Mạnh', 'Đỗ Lan Phương'],
    },
    '2026-12-13': {
      dateIso: '2026-12-13',
      displayDate: '13/12/2026',
      shiftTime: '09:00 – 13:00',
      employees: ['Nguyễn Minh Anh', 'Phạm Quốc Bảo'],
    },
    '2025-09-09': {
      dateIso: '2025-09-09',
      displayDate: '09/09/2025',
      shiftTime: '08:00 – 17:00',
      employees: ['User 1', 'User 2', 'User 3'],
    },
  },
};
