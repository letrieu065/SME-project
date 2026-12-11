import { MOCK_DASHBOARD_OVERVIEW } from '../data/dashboardMock';
import type { ApiResponse } from '../types/common';
import type { CalendarShiftDetail, DashboardOverviewData } from '../types/dashboard';
import { apiClient, isMockMode, mockDelay } from './apiClient';

export const dashboardService = {
  async getDashboardOverview(): Promise<DashboardOverviewData> {
    if (isMockMode) {
      return mockDelay(MOCK_DASHBOARD_OVERVIEW, 380);
    }
    const res = await apiClient.get<ApiResponse<DashboardOverviewData>>('/dashboard/overview');
    return res.data;
  },

  async getCalendarScheduleByDate(dateIso: string): Promise<CalendarShiftDetail | null> {
    if (isMockMode) {
      const found = MOCK_DASHBOARD_OVERVIEW.calendarSchedules[dateIso] ?? null;
      return mockDelay(found, 180);
    }
    const res = await apiClient.get<ApiResponse<CalendarShiftDetail | null>>(
      `/dashboard/schedules?date=${encodeURIComponent(dateIso)}`,
    );
    return res.data;
  },
};
