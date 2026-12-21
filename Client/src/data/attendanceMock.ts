import type {
  AttendanceLogRecord,
  EmployeeTimesheetRow,
  TimesheetData,
  TimesheetDayCell,
} from '../types/attendance';

export const MOCK_ATTENDANCE_LOGS: AttendanceLogRecord[] = [
  {
    id: 'LOG-001',
    employeeId: 'EMP-001',
    employeeCode: 'NV001',
    employeeName: 'User 1',
    department: 'Nhân sự',
    date: '04/12/2026',
    checkIn: '08:00',
    checkOut: '17:00',
    workHours: '8h 00',
    status: 'on_time',
    statusLabel: 'Đúng giờ',
  },
  {
    id: 'LOG-002',
    employeeId: 'EMP-002',
    employeeCode: 'NV002',
    employeeName: 'User 2',
    department: 'Kế toán',
    date: '04/12/2026',
    checkIn: '08:15',
    checkOut: '17:00',
    workHours: '7h 45',
    status: 'late',
    statusLabel: 'Đi muộn',
  },
  {
    id: 'LOG-003',
    employeeId: 'EMP-003',
    employeeCode: 'NV003',
    employeeName: 'User 3',
    department: 'Kỹ thuật',
    date: '04/12/2026',
    checkIn: '08:00',
    checkOut: '—',
    workHours: '—',
    status: 'error',
    statusLabel: 'Công lỗi',
    note: 'Thiếu dữ liệu check-out cuối ca.',
  },
  {
    id: 'LOG-004',
    employeeId: 'EMP-004',
    employeeCode: 'NV004',
    employeeName: 'User 4',
    department: 'Kinh doanh',
    date: '04/12/2026',
    checkIn: '08:00',
    checkOut: '17:00',
    workHours: '8h 00',
    status: 'on_time',
    statusLabel: 'Đúng giờ',
  },
  {
    id: 'LOG-005',
    employeeId: 'EMP-005',
    employeeCode: 'NV005',
    employeeName: 'User 5',
    department: 'Hành chính',
    date: '04/12/2026',
    checkIn: '—',
    checkOut: '—',
    workHours: '—',
    status: 'leave',
    statusLabel: 'Nghỉ phép',
  },
];

function buildMonthDays(day4Cell: TimesheetDayCell): Record<number, TimesheetDayCell> {
  const days: Record<number, TimesheetDayCell> = {};
  for (let d = 1; d <= 31; d += 1) {
    if (d <= 3) {
      days[d] = {
        day: d,
        status: 'full',
        daySymbol: '1',
        hoursText: '8h',
        checkIn: '08:00',
        checkOut: '17:00',
      };
    } else if (d === 4) {
      days[d] = day4Cell;
    } else {
      days[d] = {
        day: d,
        status: 'empty',
        daySymbol: '—',
        hoursText: '—',
        checkIn: '—',
        checkOut: '—',
      };
    }
  }
  return days;
}

const INITIAL_TIMESHEET_ROWS: EmployeeTimesheetRow[] = [
  {
    employeeId: 'EMP-001',
    employeeCode: 'NV001',
    employeeName: 'User 1',
    department: 'Nhân sự',
    days: buildMonthDays({
      day: 4,
      status: 'full',
      daySymbol: '1',
      hoursText: '8h',
      checkIn: '08:00',
      checkOut: '17:00',
    }),
    totalDays: 4,
    totalHoursLabel: '32h',
    otLabel: '0h',
  },
  {
    employeeId: 'EMP-002',
    employeeCode: 'NV002',
    employeeName: 'User 2',
    department: 'Kế toán',
    days: buildMonthDays({
      day: 4,
      status: 'late',
      daySymbol: 'L',
      hoursText: '7.75',
      checkIn: '08:15',
      checkOut: '17:00',
    }),
    totalDays: 4,
    totalHoursLabel: '31h45',
    otLabel: '0h',
  },
  {
    employeeId: 'EMP-003',
    employeeCode: 'NV003',
    employeeName: 'User 3',
    department: 'Kỹ thuật',
    days: buildMonthDays({
      day: 4,
      status: 'error',
      daySymbol: 'X',
      hoursText: 'X',
      checkIn: '08:00',
      checkOut: '—',
    }),
    totalDays: 3,
    totalHoursLabel: '24h',
    otLabel: '2h',
  },
  {
    employeeId: 'EMP-004',
    employeeCode: 'NV004',
    employeeName: 'User 4',
    department: 'Kinh doanh',
    days: buildMonthDays({
      day: 4,
      status: 'full',
      daySymbol: '1',
      hoursText: '8h',
      checkIn: '08:00',
      checkOut: '17:00',
    }),
    totalDays: 4,
    totalHoursLabel: '32h',
    otLabel: '0h',
  },
  {
    employeeId: 'EMP-005',
    employeeCode: 'NV005',
    employeeName: 'User 5',
    department: 'Hành chính',
    days: buildMonthDays({
      day: 4,
      status: 'leave',
      daySymbol: 'P',
      hoursText: '0h',
      checkIn: '—',
      checkOut: '—',
    }),
    totalDays: 4,
    totalHoursLabel: '24h',
    otLabel: '0h',
  },
];

export const MOCK_TIMESHEET_DATA: TimesheetData = {
  monthLabel: 'Tháng 12/2026',
  isLocked: false,
  unresolvedErrorCount: 1,
  rows: INITIAL_TIMESHEET_ROWS,
};
