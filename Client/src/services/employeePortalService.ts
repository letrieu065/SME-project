import {
  MOCK_EMPLOYEE_NOTIFICATIONS,
  MOCK_EMPLOYEE_OVERVIEW,
  MOCK_PERSONAL_ATTENDANCE_LOGS,
  MOCK_PERSONAL_PAYSLIPS,
  MOCK_PERSONAL_PROFILE,
  MOCK_PERSONAL_REQUESTS,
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
  PersonalTimesheetData,
  TodayPersonalShift,
  UpdatePersonalContactPayload,
} from '../types/employeePortal';
import type { CreateRequestPayload, RequestRecord, RequestType } from '../types/request';
import type { PayrollPeriodOption } from '../types/payroll';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';
import { authService, readStoredSession } from './authService';
import {
  applyReadState,
  markNotificationAsRead,
} from './notificationReadState';
import { employeeService } from './employeeService';
import {
  buildCreateRequestFormData,
  mapServerRequestToRecord,
  type ServerRequestResponse,
} from './requestService';

interface ServerAttendanceRecord {
  maChamCong: string;
  ngayLamViec: string;
  checkinTime?: string | null;
  checkOutTime?: string | null;
  khoangCachCheckIn: number;
  khoangCachCheckOut?: number | null;
  trangThaiCheckIn?: 'HOP_LE' | 'SAI_VI_TRI' | 'CONG_LOI' | 'NGHI_CO_PHEP' | 'VANG_KHONG_PHEP';
  trangThaiCheckOut?: string | null;
  trangThai?: 'HOP_LE' | 'SAI_VI_TRI' | 'CONG_LOI' | 'NGHI_CO_PHEP' | 'VANG_KHONG_PHEP';
  soGioLamViec?: number;
  soCong?: number;
  ot?: number;
  isDiMuon: boolean;
  isVeSom?: boolean;
}

interface ServerAttendanceToday {
  trangThaiCa: 'CHUA_CHAM_CONG' | 'DANG_TRONG_CA' | 'DA_HOAN_THANH';
  banGhi?: ServerAttendanceRecord | null;
}

interface ServerMonthlyTimesheet {
  thang: number;
  nam: number;
  tongCongThucTe: number;
  soLanDiMuon: number;
  soLanVeSom: number;
  soNgayCongLoi: number;
  danhSachChiTiet: ServerAttendanceRecord[];
}

interface ServerPayslip {
  kiLuong: string;
  nhanVien: {
    maNV: string;
    ten: string;
    tenPB?: string;
    soNguoiPhuThuoc: number;
  };
  chiTietCong: {
    congChuan: number;
    congThucTe: number;
    gioOT: number;
  };
  thuNhap: {
    luongCoBan: number;
    phuCap: number;
    luongThoiGian: number;
    luongOT: number;
    tongThuNhapGross: number;
  };
  khoanKhauTru: {
    baoHiemBatBuoc: number;
    giamTruGiaCanh: number;
    thuNhapTinhThue: number;
    thueTNCN: number;
  };
  thucLinhNet: number;
}

let overviewStore: EmployeePortalOverview = structuredClone(MOCK_EMPLOYEE_OVERVIEW);
let logsStore: AttendanceLogRecord[] = structuredClone(MOCK_PERSONAL_ATTENDANCE_LOGS);
let timesheetStore: PersonalTimesheetData = structuredClone(MOCK_PERSONAL_TIMESHEET);
let requestsStore: RequestRecord[] = structuredClone(MOCK_PERSONAL_REQUESTS);
let profileStore: PersonalEmployeeProfile = structuredClone(MOCK_PERSONAL_PROFILE);
let notificationsStore: EmployeeNotificationItem[] = structuredClone(
  MOCK_EMPLOYEE_NOTIFICATIONS,
);

function formatToday(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatCurrentTime(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function formatTimeHm(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatDateVi(iso?: string | null): string {
  if (!iso) return formatToday();
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function mapServerTodayToShift(today: ServerAttendanceToday): TodayPersonalShift {
  const rec = today.banGhi;
  const state =
    today.trangThaiCa === 'DA_HOAN_THANH'
      ? 'completed'
      : today.trangThaiCa === 'DANG_TRONG_CA'
        ? 'working'
        : 'not_checked_in';
  return {
    shiftName: 'Ca hành chính',
    dateLabel: rec?.ngayLamViec ? formatDateVi(rec.ngayLamViec) : formatToday(),
    locationName: 'Văn phòng công ty',
    timeRange: '08:00 – 17:00',
    checkInTime: formatTimeHm(rec?.checkinTime),
    checkOutTime: formatTimeHm(rec?.checkOutTime),
    state,
    attendanceStatus: rec?.trangThai ?? rec?.trangThaiCheckIn,
  };
}

function mapServerAttendanceRecord(
  rec: ServerAttendanceRecord,
  employeeCode: string,
  employeeName: string,
  department: string,
): AttendanceLogRecord {
  const attendanceStatus = rec.trangThai ?? rec.trangThaiCheckIn;
  const status =
    attendanceStatus === 'NGHI_CO_PHEP'
      ? 'leave'
      : attendanceStatus === 'CONG_LOI' || attendanceStatus === 'SAI_VI_TRI' || attendanceStatus === 'VANG_KHONG_PHEP'
      ? 'error'
      : rec.isDiMuon
        ? 'late'
        : 'on_time';
  const statusLabel =
    status === 'error'
        ? attendanceStatus === 'SAI_VI_TRI'
        ? 'Sai vị trí'
          : attendanceStatus === 'VANG_KHONG_PHEP'
            ? 'Vắng không phép'
        : 'Công lỗi'
      : status === 'leave'
        ? 'Nghỉ có phép'
      : status === 'late'
        ? 'Đi muộn'
        : 'Đúng giờ';

  const hours = rec.soGioLamViec ?? 0;
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);

  return {
    id: rec.maChamCong,
    employeeId: employeeCode,
    employeeCode,
    employeeName,
    department,
    date: formatDateVi(rec.ngayLamViec),
    checkIn: formatTimeHm(rec.checkinTime) ?? '—',
    checkOut: formatTimeHm(rec.checkOutTime) ?? '—',
    workHours: hours > 0 ? `${h}h ${String(m).padStart(2, '0')}` : '—',
    status,
    statusLabel,
    note: `Khoảng cách check-in: ${Math.round(rec.khoangCachCheckIn)}m`,
  };
}

function mapRequestTypeLabel(type: RequestType): string {
  switch (type) {
    case 'leave':
      return 'Nghỉ phép';
    case 'overtime':
      return 'Làm thêm giờ';
    case 'attendance_explanation':
      return 'Giải trình công';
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

    const now = new Date();
    const thang = now.getMonth() + 1;
    const nam = now.getFullYear();

    const [todayRes, currentUser, timesheetRes] = await Promise.all([
      apiClient.get<ApiResponse<ServerAttendanceToday>>('/attendance/today'),
      authService.getCurrentUser().catch(() => readStoredSession()?.user ?? null),
      apiClient
        .get<ApiResponse<ServerMonthlyTimesheet>>(
          `/attendance/my-timesheet?thang=${thang}&nam=${nam}`,
        )
        .catch(() => null),
    ]);

    return {
      todayShift: mapServerTodayToShift(todayRes.data),
      employeeCode: currentUser?.employeeCode ?? currentUser?.id ?? 'NV',
      employeeName: currentUser?.fullName ?? 'Nhân viên',
      department: currentUser?.department ?? '—',
      employmentStatusLabel: 'Đang làm việc',
      completedWorkDays: Number(timesheetRes?.data?.tongCongThucTe ?? 0),
      remainingLeaveDays: Number(currentUser?.soPhepNamConLai ?? 12),
      pendingRequestsCount: 0,
    };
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

    const res = await apiClient.post<
      ApiResponse<ServerAttendanceRecord>,
      { latitude: number; longitude: number; accuracy: number }
    >('/attendance/check-in', {
      latitude: payload.latitude,
      longitude: payload.longitude,
      accuracy: payload.accuracy ?? 15,
    });

    return {
      shiftName: 'Ca hành chính',
      dateLabel: formatDateVi(res.data.ngayLamViec),
      locationName: payload.locationLabel || 'Văn phòng công ty',
      timeRange: '08:00 – 17:00',
      checkInTime: formatTimeHm(res.data.checkinTime),
      checkOutTime: formatTimeHm(res.data.checkOutTime),
      state: 'working',
      attendanceStatus: res.data.trangThai ?? res.data.trangThaiCheckIn,
    };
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
          date: formatToday(),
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

    const res = await apiClient.post<
      ApiResponse<ServerAttendanceRecord>,
      { latitude: number; longitude: number; accuracy: number }
    >('/attendance/check-out', {
      latitude: payload.latitude,
      longitude: payload.longitude,
      accuracy: payload.accuracy ?? 15,
    });

    return {
      shiftName: 'Ca hành chính',
      dateLabel: formatDateVi(res.data.ngayLamViec),
      locationName: payload.locationLabel || 'Văn phòng công ty',
      timeRange: '08:00 – 17:00',
      checkInTime: formatTimeHm(res.data.checkinTime),
      checkOutTime: formatTimeHm(res.data.checkOutTime),
      state: 'completed',
      attendanceStatus: res.data.trangThai ?? res.data.trangThaiCheckIn,
    };
  },

  async getMyAttendanceLogs(): Promise<AttendanceLogRecord[]> {
    if (isMockMode) {
      return mockDelay(logsStore, 220);
    }

    const now = new Date();
    const thang = now.getMonth() + 1;
    const nam = now.getFullYear();
    const session = readStoredSession();
    const res = await apiClient.get<ApiResponse<ServerMonthlyTimesheet>>(
      `/attendance/my-timesheet?thang=${thang}&nam=${nam}`,
    );
    const list = res.data?.danhSachChiTiet ?? [];
    return list.map((rec) =>
      mapServerAttendanceRecord(
        rec,
        session?.user.employeeCode ?? session?.user.id ?? 'NV',
        session?.user.fullName ?? 'Nhân viên',
        session?.user.department ?? '—',
      ),
    );
  },

  async getMyTimesheet(): Promise<PersonalTimesheetData> {
    if (isMockMode) {
      return mockDelay(timesheetStore, 220);
    }

    const now = new Date();
    const thang = now.getMonth() + 1;
    const nam = now.getFullYear();
    const res = await apiClient.get<ApiResponse<ServerMonthlyTimesheet>>(
      `/attendance/my-timesheet?thang=${thang}&nam=${nam}`,
    );
    const data = res.data;
    const totalHours = (data.danhSachChiTiet ?? []).reduce(
      (sum, item) => sum + Number(item.soGioLamViec ?? 0),
      0,
    );

    const days = (data.danhSachChiTiet ?? []).map((item) => {
      const d = new Date(item.ngayLamViec);
      const dayNum = Number.isNaN(d.getTime()) ? 1 : d.getDate();
      const status: PersonalTimesheetData['days'][number]['status'] =
        item.trangThai === 'CONG_LOI' || item.trangThai === 'SAI_VI_TRI' || item.trangThai === 'VANG_KHONG_PHEP'
          ? 'error'
          : item.trangThai === 'NGHI_CO_PHEP'
            ? 'leave'
            : item.isDiMuon
              ? 'late'
              : 'full';

      return {
        day: dayNum,
        status,
        daySymbol: status === 'error' ? '!' : status === 'leave' ? 'P' : status === 'late' ? 'L' : '1',
        hoursText: item.soGioLamViec ? `${item.soGioLamViec}h` : '0h',
        checkIn: formatTimeHm(item.checkinTime) ?? '—',
        checkOut: formatTimeHm(item.checkOutTime) ?? '—',
      };
    });

    return {
      monthLabel: `Tháng ${data.thang}/${data.nam}`,
      statusLabel: data.soNgayCongLoi > 0 ? `Có ${data.soNgayCongLoi} công lỗi` : 'Hợp lệ',
      totalDays: Number(data.tongCongThucTe ?? 0),
      totalHoursLabel: `${totalHours.toFixed(1)} giờ`,
      approvedOtLabel: `${(data.danhSachChiTiet ?? []).reduce((sum, item) => sum + Number(item.ot ?? 0), 0).toFixed(2)} giờ`,
      days,
    };
  },

  async getMyRequests(): Promise<RequestRecord[]> {
    if (isMockMode) {
      return mockDelay(requestsStore, 240);
    }
    const session = readStoredSession();
    const res = await apiClient.get<ApiResponse<ServerRequestResponse[]>>('/requests/my');
    const userId = session?.user.employeeCode ?? session?.user.id;
    return (res.data ?? []).map((item) => mapServerRequestToRecord(item, userId));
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
        extraDetailLabel: payload.type === 'leave' ? 'Loại phép' : undefined,
        extraDetailValue: payload.type === 'leave' ? payload.leaveType : undefined,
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

    const formData = buildCreateRequestFormData(payload);
    const res = await apiClient.post<ApiResponse<ServerRequestResponse>, FormData>(
      '/requests',
      formData,
    );
    const session = readStoredSession();
    return mapServerRequestToRecord(res.data, session?.user.employeeCode ?? session?.user.id);
  },

  async getMyProfile(): Promise<PersonalEmployeeProfile> {
    if (isMockMode) {
      return mockDelay(profileStore, 220);
    }
    const user = await authService.getCurrentUser();
    const maNV = user?.employeeCode ?? user?.id;
    if (!maNV) {
      throw new ApiClientError('Không xác định được mã nhân viên hiện tại.', 401);
    }
    const found = await employeeService.getEmployeeById(maNV);
    if (!found) {
      throw new ApiClientError('Không tìm thấy hồ sơ nhân viên.', 404);
    }
    return found;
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

    await apiClient.patch<
      ApiResponse<unknown>,
      { soDienThoai: string; diaChi: string }
    >('/employees/profile/me', {
      soDienThoai: payload.phone.trim(),
      diaChi: payload.address.trim(),
    });
    return this.getMyProfile();
  },

  async changeMyPassword(
    payload: ChangePersonalPasswordPayload,
  ): Promise<{ message: string }> {
    if (isMockMode) {
      if (!payload.currentPassword) {
        throw new ApiClientError('Vui lòng nhập mật khẩu hiện tại.', 400);
      }
      if (payload.newPassword.length < 8) {
        throw new ApiClientError(
          'Mật khẩu mới phải có tối thiểu 8 ký tự.',
          400,
        );
      }
      return mockDelay(
        { message: 'Đổi mật khẩu tài khoản thành công.' },
        320,
      );
    }

    const res = await apiClient.put<ApiResponse<null>, ChangePersonalPasswordPayload>(
      '/auth/change-password',
      payload,
    );
    return { message: res.message ?? 'Đổi mật khẩu tài khoản thành công.' };
  },

  async getMyPayslip(periodKey: string): Promise<PersonalPayslipItem> {
    if (isMockMode) {
      const found = MOCK_PERSONAL_PAYSLIPS[periodKey];
      if (!found) {
        throw new ApiClientError('Không tìm thấy kỳ phiếu lương.', 404);
      }
      return mockDelay(found, 240);
    }

    const [yearStr, monthStr] = periodKey.split('-');
    const monthLabel =
      yearStr && monthStr ? `Tháng ${Number(monthStr)}/${yearStr}` : periodKey;

    try {
      const res = await apiClient.get<ApiResponse<ServerPayslip>>(
        `/payroll/payslips/my-payslip?kiLuong=${encodeURIComponent(periodKey)}`,
      );
      const p = res.data;
      return {
        periodKey: p.kiLuong,
        monthLabel,
        isPublished: true,
        employeeName: p.nhanVien.ten,
        employeeCode: p.nhanVien.maNV,
        department: p.nhanVien.tenPB ?? '—',
        workDaysLabel: `${p.chiTietCong.congThucTe} / ${p.chiTietCong.congChuan} ngày`,
        baseSalary: Number(p.thuNhap.luongThoiGian ?? 0),
        allowance: Number(p.thuNhap.phuCap ?? 0),
        overtimePay: Number(p.thuNhap.luongOT ?? 0),
        bonusIncome: 0,
        grossIncome: Number(p.thuNhap.tongThuNhapGross ?? 0),
        insurance: Number(p.khoanKhauTru.baoHiemBatBuoc ?? 0),
        tax: Number(p.khoanKhauTru.thueTNCN ?? 0),
        advanceDeduction: 0,
        netSalary: Number(p.thucLinhNet ?? 0),
      };
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 404) {
        const session = readStoredSession();
        return {
          periodKey,
          monthLabel,
          isPublished: false,
          employeeName: session?.user.fullName ?? 'Nhân viên',
          employeeCode: session?.user.employeeCode ?? '',
          department: session?.user.department ?? '—',
          workDaysLabel: '—',
          baseSalary: 0,
          allowance: 0,
          overtimePay: 0,
          bonusIncome: 0,
          grossIncome: 0,
          insurance: 0,
          tax: 0,
          advanceDeduction: 0,
          netSalary: 0,
        };
      }
      throw error;
    }
  },

  async getMyPayrollPeriods(): Promise<PayrollPeriodOption[]> {
    if (isMockMode) {
      const periods = [
        {
          key: '2026-10',
          label: 'Tháng 10/2026',
          attendanceStatus: 'DA_KHOA' as const,
          payrollStatus: 'uncalculated' as const,
        },
        ...Object.values(MOCK_PERSONAL_PAYSLIPS).map((payslip) => ({
          key: payslip.periodKey,
          label: payslip.monthLabel,
          attendanceStatus: 'DA_KHOA' as const,
          payrollStatus: payslip.isPublished ? 'published' as const : 'uncalculated' as const,
        })),
      ];
      return mockDelay(
        Array.from(new Map(periods.map((period) => [period.key, period])).values())
          .sort((a, b) => b.key.localeCompare(a.key)),
        180,
      );
    }

    const res = await apiClient.get<ApiResponse<PayrollPeriodOption[]>>('/payroll/payslips/my-periods');
    return res.data;
  },

  async getMyNotifications(): Promise<EmployeeNotificationItem[]> {
    if (isMockMode) {
      return mockDelay(notificationsStore, 220);
    }
    const response = await apiClient.get<ApiResponse<EmployeeNotificationItem[]>>('/me/notifications');
    return applyReadState(response.data ?? []);
  },

  async markNotificationRead(id: string): Promise<EmployeeNotificationItem[]> {
    if (isMockMode) {
      notificationsStore = notificationsStore.map((item) =>
        item.id === id ? { ...item, isRead: true } : item,
      );
      return mockDelay(notificationsStore, 150);
    }
    await apiClient.patch<ApiResponse<EmployeeNotificationItem[]>, Record<string, never>>(
      `/me/notifications/${encodeURIComponent(id)}/read`,
      {},
    );
    markNotificationAsRead(id);
    return this.getMyNotifications();
  },
};
