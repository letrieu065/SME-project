import {
  MOCK_EMPLOYEE_NOTIFICATIONS,
  MOCK_EMPLOYEE_OVERVIEW,
  MOCK_PERSONAL_ATTENDANCE_LOGS,
  MOCK_PERSONAL_PAYSLIPS,
  MOCK_PERSONAL_PROFILE,
  MOCK_PERSONAL_REQUESTS,
  MOCK_PERSONAL_SCHEDULE,
  MOCK_PERSONAL_TIMESHEET,
} from '../data/employeePortalMock';
import type { AttendanceLogRecord } from '../types/attendance';
import type { ApiResponse } from '../types/common';
import type {
  ChangePersonalPasswordPayload,
  EmployeeNotificationItem,
  EmployeePortalOverview,
  GpsCheckPayload,
  PersonalEmployeeProfile,
  PersonalPayslipItem,
  PersonalScheduleData,
  PersonalTimesheetData,
  TodayPersonalShift,
  UpdatePersonalContactPayload,
} from '../types/employeePortal';
import type {
  CreateRequestPayload,
  RequestRecord,
  RequestType,
} from '../types/request';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';

let overviewStore: EmployeePortalOverview = structuredClone(MOCK_EMPLOYEE_OVERVIEW);
let scheduleStore: PersonalScheduleData = structuredClone(MOCK_PERSONAL_SCHEDULE);
let logsStore: AttendanceLogRecord[] = structuredClone(MOCK_PERSONAL_ATTENDANCE_LOGS);
let timesheetStore: PersonalTimesheetData = structuredClone(MOCK_PERSONAL_TIMESHEET);
let requestsStore: RequestRecord[] = structuredClone(MOCK_PERSONAL_REQUESTS);
let profileStore: PersonalEmployeeProfile = structuredClone(MOCK_PERSONAL_PROFILE);
let notificationsStore: EmployeeNotificationItem[] = structuredClone(
  MOCK_EMPLOYEE_NOTIFICATIONS,
);

function formatCurrentTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatToday(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function mapRequestTypeLabel(type: RequestType): string {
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

export const employeePortalService = {
  async getOverview(): Promise<EmployeePortalOverview> {
    if (isMockMode) {
      const pendingCount = requestsStore.filter(
        (req) => req.status === 'pending',
      ).length;
      overviewStore = {
        ...overviewStore,
        pendingRequestsCount: pendingCount,
        remainingLeaveDays: profileStore.remainingLeaveDays,
      };
      return mockDelay(overviewStore, 240);
    }
    const res = await apiClient.get<ApiResponse<EmployeePortalOverview>>('/me/overview');
    return res.data;
  },

  async checkIn(payload: GpsCheckPayload): Promise<TodayPersonalShift> {
    if (isMockMode) {
      if (payload.simulateError) {
        throw new ApiClientError(
          'Không xác định được vị trí GPS hợp lệ. Vui lòng bật quyền vị trí và thử lại.',
          400,
          'GPS_UNAVAILABLE',
        );
      }
      const timeNow = formatCurrentTime();
      const nextShift: TodayPersonalShift = {
        ...overviewStore.todayShift,
        checkInTime: timeNow,
        state: 'working',
      };
      overviewStore = {
        ...overviewStore,
        todayShift: nextShift,
      };
      return mockDelay(nextShift, 340);
    }
    const res = await apiClient.post<ApiResponse<TodayPersonalShift>, GpsCheckPayload>(
      '/me/attendance/check-in',
      payload,
    );
    return res.data;
  },

  async checkOut(payload: GpsCheckPayload): Promise<TodayPersonalShift> {
    if (isMockMode) {
      if (payload.simulateError) {
        throw new ApiClientError(
          'Không xác định được vị trí GPS hợp lệ. Vui lòng bật quyền vị trí và thử lại.',
          400,
          'GPS_UNAVAILABLE',
        );
      }
      const timeNow = formatCurrentTime();
      const nextShift: TodayPersonalShift = {
        ...overviewStore.todayShift,
        checkOutTime: timeNow,
        state: 'completed',
      };
      overviewStore = {
        ...overviewStore,
        todayShift: nextShift,
        completedWorkDays: overviewStore.completedWorkDays + 1,
      };
      timesheetStore = {
        ...timesheetStore,
        totalDays: timesheetStore.totalDays + 1,
      };
      logsStore = [
        {
          id: `MY-LOG-${Date.now()}`,
          employeeId: profileStore.id,
          employeeCode: profileStore.code,
          employeeName: profileStore.fullName,
          department: profileStore.department,
          date: '08/12/2026',
          shiftCode: 'HC',
          checkIn: nextShift.checkInTime ?? '08:00',
          checkOut: timeNow,
          workHours: '8h 00',
          status: 'on_time',
          statusLabel: 'Đúng giờ',
        },
        ...logsStore,
      ];
      return mockDelay(nextShift, 340);
    }
    const res = await apiClient.post<ApiResponse<TodayPersonalShift>, GpsCheckPayload>(
      '/me/attendance/check-out',
      payload,
    );
    return res.data;
  },

  async getMySchedule(): Promise<PersonalScheduleData> {
    if (isMockMode) {
      return mockDelay(scheduleStore, 220);
    }
    const res = await apiClient.get<ApiResponse<PersonalScheduleData>>(
      '/me/attendance/schedule',
    );
    return res.data;
  },

  async getMyAttendanceLogs(): Promise<AttendanceLogRecord[]> {
    if (isMockMode) {
      return mockDelay(logsStore, 220);
    }
    const res = await apiClient.get<ApiResponse<AttendanceLogRecord[]>>(
      '/me/attendance/logs',
    );
    return res.data;
  },

  async getMyTimesheet(): Promise<PersonalTimesheetData> {
    if (isMockMode) {
      return mockDelay(timesheetStore, 220);
    }
    const res = await apiClient.get<ApiResponse<PersonalTimesheetData>>(
      '/me/attendance/timesheet',
    );
    return res.data;
  },

  async getMyRequests(): Promise<RequestRecord[]> {
    if (isMockMode) {
      return mockDelay(requestsStore, 240);
    }
    const res = await apiClient.get<ApiResponse<RequestRecord[]>>('/me/requests');
    return res.data;
  },

  async createMyRequest(payload: CreateRequestPayload): Promise<RequestRecord> {
    if (isMockMode) {
      const today = formatToday();
      const nextNum = requestsStore.length + 8;
      const code = `YC${String(nextNum).padStart(3, '0')}`;

      let timeDetail = payload.startDate;
      if (payload.type === 'leave' && payload.endDate) {
        timeDetail = `${payload.startDate} – ${payload.endDate}`;
      } else if (
        (payload.type === 'overtime' ||
          payload.type === 'attendance_explanation') &&
        payload.startTime
      ) {
        timeDetail = payload.endTime
          ? `${payload.startDate} · ${payload.startTime} – ${payload.endTime}`
          : `${payload.startDate} · ${payload.startTime}`;
      }

      const created: RequestRecord = {
        id: `MY-REQ-${Date.now()}`,
        code,
        employeeId: profileStore.id,
        employeeName: profileStore.fullName,
        isMine: true,
        type: payload.type,
        typeLabel: mapRequestTypeLabel(payload.type),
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
            detail: `${profileStore.fullName} · ${today}`,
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

      requestsStore = [created, ...requestsStore];
      return mockDelay(created, 320);
    }

    const res = await apiClient.post<ApiResponse<RequestRecord>, CreateRequestPayload>(
      '/me/requests',
      payload,
    );
    return res.data;
  },

  async getMyProfile(): Promise<PersonalEmployeeProfile> {
    if (isMockMode) {
      return mockDelay(profileStore, 220);
    }
    const res = await apiClient.get<ApiResponse<PersonalEmployeeProfile>>('/me/profile');
    return res.data;
  },

  async updateMyContact(
    payload: UpdatePersonalContactPayload,
  ): Promise<PersonalEmployeeProfile> {
    if (isMockMode) {
      if (!payload.phone.trim()) {
        throw new ApiClientError('Số điện thoại không được để trống.', 400);
      }
      profileStore = {
        ...profileStore,
        phone: payload.phone.trim(),
        address: payload.address.trim(),
      };
      return mockDelay(profileStore, 280);
    }
    const res = await apiClient.patch<
      ApiResponse<PersonalEmployeeProfile>,
      UpdatePersonalContactPayload
    >('/me/profile/contact', payload);
    return res.data;
  },

  async changeMyPassword(
    payload: ChangePersonalPasswordPayload,
  ): Promise<{ message: string }> {
    if (isMockMode) {
      if (!payload.currentPassword) {
        throw new ApiClientError('Vui lòng nhập mật khẩu hiện tại.', 400);
      }
      if (payload.newPassword.length < 6) {
        throw new ApiClientError(
          'Mật khẩu mới phải có tối thiểu 6 ký tự.',
          400,
        );
      }
      return mockDelay(
        { message: 'Đổi mật khẩu tài khoản thành công.' },
        320,
      );
    }
    const res = await apiClient.post<
      ApiResponse<{ message: string }>,
      ChangePersonalPasswordPayload
    >('/me/security/password', payload);
    return res.data;
  },

  async getMyPayslip(periodKey: string): Promise<PersonalPayslipItem> {
    if (isMockMode) {
      const found = MOCK_PERSONAL_PAYSLIPS[periodKey];
      if (!found) {
        throw new ApiClientError('Không tìm thấy kỳ phiếu lương.', 404);
      }
      return mockDelay(found, 240);
    }
    const res = await apiClient.get<ApiResponse<PersonalPayslipItem>>(
      `/me/payslips?period=${encodeURIComponent(periodKey)}`,
    );
    return res.data;
  },

  async getMyNotifications(): Promise<EmployeeNotificationItem[]> {
    if (isMockMode) {
      return mockDelay(notificationsStore, 220);
    }
    const res = await apiClient.get<ApiResponse<EmployeeNotificationItem[]>>(
      '/me/notifications',
    );
    return res.data;
  },

  async markNotificationRead(id: string): Promise<EmployeeNotificationItem[]> {
    if (isMockMode) {
      notificationsStore = notificationsStore.map((item) =>
        item.id === id ? { ...item, isRead: true } : item,
      );
      return mockDelay(notificationsStore, 150);
    }
    const res = await apiClient.patch<
      ApiResponse<EmployeeNotificationItem[]>,
      Record<string, never>
    >(`/me/notifications/${encodeURIComponent(id)}/read`, {});
    return res.data;
  },
};
