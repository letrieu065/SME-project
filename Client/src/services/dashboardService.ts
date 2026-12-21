import { MOCK_DASHBOARD_OVERVIEW } from '../data/dashboardMock';
import type { DashboardOverviewData } from '../types/dashboard';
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
      attendanceQuality: [],
    };
  },
};
