import { WEEK_DAYS } from './attendanceMock';
import { MOCK_EMPLOYEES } from './employeesMock';
import type { AttendanceLogRecord, TimesheetDayCell } from '../types/attendance';
import type {
  EmployeeNotificationItem,
  EmployeePortalOverview,
  PersonalEmployeeProfile,
  PersonalPayslipItem,
  PersonalScheduleData,
  PersonalTimesheetData,
} from '../types/employeePortal';
import type { RequestRecord } from '../types/request';

export const MOCK_EMPLOYEE_OVERVIEW: EmployeePortalOverview = {
  todayShift: {
    shiftName: 'Ca hành chính',
    dateLabel: 'Thứ Ba, 08/12/2026',
    locationName: 'Văn phòng công ty',
    timeRange: '08:00 – 17:00',
    checkInTime: null,
    checkOutTime: null,
    state: 'not_checked_in',
  },
  employeeCode: 'NV001',
  employeeName: 'User 1',
  department: 'Phòng Nhân sự',
  employmentStatusLabel: 'Đang làm việc',
  completedWorkDays: 4,
  remainingLeaveDays: 12,
  pendingRequestsCount: 2,
};

export const MOCK_PERSONAL_SCHEDULE: PersonalScheduleData = {
  weekLabel: 'Tuần 49 · 30/11 – 06/12/2026',
  weekDays: WEEK_DAYS,
  assignments: {
    '2026-11-30': {
      dayKey: '2026-11-30',
      type: 'shift',
      shiftCode: 'HC',
      timeRange: '08:00 – 17:00',
    },
    '2026-12-01': {
      dayKey: '2026-12-01',
      type: 'shift',
      shiftCode: 'HC',
      timeRange: '08:00 – 17:00',
    },
    '2026-12-02': {
      dayKey: '2026-12-02',
      type: 'shift',
      shiftCode: 'HC',
      timeRange: '08:00 – 17:00',
    },
    '2026-12-03': {
      dayKey: '2026-12-03',
      type: 'shift',
      shiftCode: 'HC',
      timeRange: '08:00 – 17:00',
    },
    '2026-12-04': {
      dayKey: '2026-12-04',
      type: 'shift',
      shiftCode: 'HC',
      timeRange: '08:00 – 17:00',
    },
    '2026-12-05': { dayKey: '2026-12-05', type: 'empty' },
    '2026-12-06': { dayKey: '2026-12-06', type: 'empty' },
  },
};

export const MOCK_PERSONAL_ATTENDANCE_LOGS: AttendanceLogRecord[] = [
  {
    id: 'MY-LOG-04',
    employeeId: 'EMP-001',
    employeeCode: 'NV001',
    employeeName: 'User 1',
    department: 'Nhân sự',
    date: '04/12/2026',
    shiftCode: 'HC',
    checkIn: '08:00',
    checkOut: '17:00',
    workHours: '8h 00',
    status: 'on_time',
    statusLabel: 'Đúng giờ',
  },
  {
    id: 'MY-LOG-03',
    employeeId: 'EMP-001',
    employeeCode: 'NV001',
    employeeName: 'User 1',
    department: 'Nhân sự',
    date: '03/12/2026',
    shiftCode: 'HC',
    checkIn: '08:00',
    checkOut: '17:00',
    workHours: '8h 00',
    status: 'on_time',
    statusLabel: 'Đúng giờ',
  },
  {
    id: 'MY-LOG-02',
    employeeId: 'EMP-001',
    employeeCode: 'NV001',
    employeeName: 'User 1',
    department: 'Nhân sự',
    date: '02/12/2026',
    shiftCode: 'HC',
    checkIn: '08:00',
    checkOut: '17:00',
    workHours: '8h 00',
    status: 'on_time',
    statusLabel: 'Đúng giờ',
  },
  {
    id: 'MY-LOG-01',
    employeeId: 'EMP-001',
    employeeCode: 'NV001',
    employeeName: 'User 1',
    department: 'Nhân sự',
    date: '01/12/2026',
    shiftCode: 'HC',
    checkIn: '08:00',
    checkOut: '17:00',
    workHours: '8h 00',
    status: 'on_time',
    statusLabel: 'Đúng giờ',
  },
];

const PERSONAL_MONTH_DAYS: TimesheetDayCell[] = Array.from(
  { length: 31 },
  (_, index) => {
    const day = index + 1;
    if (day <= 4) {
      return {
        day,
        status: 'full',
        daySymbol: '1',
        hoursText: '8h',
        checkIn: '08:00',
        checkOut: '17:00',
      };
    }
    return {
      day,
      status: 'empty',
      daySymbol: '—',
      hoursText: '—',
      checkIn: '—',
      checkOut: '—',
    };
  },
);

export const MOCK_PERSONAL_TIMESHEET: PersonalTimesheetData = {
  monthLabel: 'Tháng 12/2026',
  statusLabel: 'Chưa chốt công',
  totalDays: 4,
  totalHoursLabel: '32h',
  approvedOtLabel: '0h',
  days: PERSONAL_MONTH_DAYS,
};

export const MOCK_PERSONAL_REQUESTS: RequestRecord[] = [
  {
    id: 'MY-REQ-005',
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
    id: 'MY-REQ-007',
    code: 'YC007',
    employeeId: 'EMP-001',
    employeeName: 'User 1',
    isMine: true,
    type: 'leave',
    typeLabel: 'Nghỉ phép',
    submittedDate: '05/12/2026',
    status: 'pending',
    statusLabel: 'Chờ duyệt',
    summaryReason: 'Có việc cá nhân',
    timeDetail: '10/12/2026 – 11/12/2026',
    extraDetailLabel: 'Loại phép',
    extraDetailValue: 'Nghỉ phép năm',
    approverName: 'Quản lý',
    timeline: [
      {
        id: 'tl-1',
        label: 'Yêu cầu đã gửi',
        detail: 'User 1 · 05/12/2026',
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

export const MOCK_PERSONAL_PROFILE: PersonalEmployeeProfile = {
  ...MOCK_EMPLOYEES[0],
  phone: '0900000001',
  email: 'user1@company.com',
  remainingLeaveDays: 12,
};

export const MOCK_PERSONAL_PAYSLIPS: Record<string, PersonalPayslipItem> = {
  '2026-11': {
    periodKey: '2026-11',
    monthLabel: 'Tháng 11/2026',
    isPublished: true,
    employeeName: 'User 1',
    employeeCode: 'NV001',
    department: 'Nhân sự',
    workDaysLabel: '21 / 21',
    baseSalary: 10000000,
    allowance: 500000,
    overtimePay: 300000,
    bonusIncome: 0,
    grossIncome: 10800000,
    insurance: 1050000,
    tax: 0,
    advanceDeduction: 0,
    netSalary: 9750000,
  },
  '2026-12': {
    periodKey: '2026-12',
    monthLabel: 'Tháng 12/2026',
    isPublished: false,
    employeeName: 'User 1',
    employeeCode: 'NV001',
    department: 'Nhân sự',
    workDaysLabel: '0 / 21',
    baseSalary: 0,
    allowance: 0,
    overtimePay: 0,
    bonusIncome: 0,
    grossIncome: 0,
    insurance: 0,
    tax: 0,
    advanceDeduction: 0,
    netSalary: 0,
  },
};

export const MOCK_EMPLOYEE_NOTIFICATIONS: EmployeeNotificationItem[] = [
  {
    id: 'EMP-NTF-001',
    title: 'Phiếu lương tháng 11 đã phát hành',
    date: '05/12/2026',
    description: 'Xem chi tiết phiếu lương của bạn.',
    targetRoute: '/employee/payslips',
    isRead: false,
  },
  {
    id: 'EMP-NTF-002',
    title: 'Đã tiếp nhận yêu cầu nghỉ phép',
    date: '05/12/2026',
    description: 'YC007 đang chờ duyệt.',
    targetRoute: '/employee/requests',
    isRead: false,
  },
];
