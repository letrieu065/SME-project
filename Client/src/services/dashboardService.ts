import { MOCK_DASHBOARD_OVERVIEW } from '../data/dashboardMock';
import type { CalendarShiftDetail, DashboardOverviewData } from '../types/dashboard';
import { isMockMode, mockDelay } from './apiClient';
import { employeeService } from './employeeService';
import { requestService } from './requestService';

export const dashboardService = {
  async getDashboardOverview(): Promise<DashboardOverviewData> {
    if (isMockMode) {
      return mockDelay(MOCK_DASHBOARD_OVERVIEW, 380);
    }

    const [empRes, reqRes] = await Promise.all([
      employeeService.getEmployees(),
      requestService.getRequests({ scope: 'all', search: '', type: 'all', status: 'all' }),
    ]);

    const todayIso = new Date().toISOString().slice(0, 10);

    return {
      kpis: [
        {
          id: 'kpi-employees',
          label: 'Tổng nhân sự',
          value: empRes.stats.total,
          subtitle: `${empRes.stats.active} đang làm việc`,
          icon: 'users',
        },
        {
          id: 'kpi-requests',
          label: 'Đơn chờ duyệt',
          value: reqRes.stats.pending,
          subtitle: `${reqRes.stats.approved} đã duyệt`,
          icon: 'requests',
        },
      ],
      pendingRequests: reqRes.items
        .filter((r) => r.status === 'pending')
        .slice(0, 5)
        .map((r) => ({
          id: r.id,
          employeeName: r.employeeName,
          requestType: r.typeLabel,
          submittedDate: r.submittedDate,
          status: 'pending',
          statusLabel: r.statusLabel,
        })),
      todayShift: {
        dateLabel: new Date().toLocaleDateString('vi-VN', {
          weekday: 'long',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        }),
        shiftName: 'Ca hành chính',
        timeRange: '08:00 - 17:30',
        employeeCount: empRes.stats.active,
      },
      attendanceQuality: [],
      defaultSelectedDateIso: todayIso,
      calendarSchedules: {},
    };
  },

  async getCalendarScheduleByDate(dateIso: string): Promise<CalendarShiftDetail | null> {
    if (isMockMode) {
      const found = MOCK_DASHBOARD_OVERVIEW.calendarSchedules[dateIso] ?? null;
      return mockDelay(found, 180);
    }
    void dateIso;
    return null;
  },
};
