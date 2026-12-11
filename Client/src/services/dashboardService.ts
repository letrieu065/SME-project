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
      employeeService.getEmployees().catch(() => ({
        items: [],
        stats: { total: 0, active: 0, onLeave: 0, inactive: 0 },
      })),
      requestService
        .getRequests({ scope: 'all', search: '', type: 'all', status: 'all' })
        .catch(() => ({
          items: [],
          stats: { pending: 0, approved: 0, rejected: 0 },
        })),
    ]);

    return {
      ...structuredClone(MOCK_DASHBOARD_OVERVIEW),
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
        ...MOCK_DASHBOARD_OVERVIEW.kpis.slice(2),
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
    };
  },

  async getCalendarScheduleByDate(dateIso: string): Promise<CalendarShiftDetail | null> {
    if (isMockMode) {
      const found = MOCK_DASHBOARD_OVERVIEW.calendarSchedules[dateIso] ?? null;
      return mockDelay(found, 180);
    }
    return MOCK_DASHBOARD_OVERVIEW.calendarSchedules[dateIso] ?? null;
  },
};
