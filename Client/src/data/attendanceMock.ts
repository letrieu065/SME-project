import type {
  AttendanceLogRecord,
  EmployeeTimesheetRow,
  EmployeeWeeklySchedule,
  ShiftAssignmentCell,
  ShiftTemplate,
  TimesheetData,
  TimesheetDayCell,
  WeekDayColumn,
} from '../types/attendance';

export const WEEK_DAYS: WeekDayColumn[] = [
  { key: '2026-11-30', label: 'T2 30/11', isWeekend: false },
  { key: '2026-12-01', label: 'T3 01/12', isWeekend: false },
  { key: '2026-12-02', label: 'T4 02/12', isWeekend: false },
  { key: '2026-12-03', label: 'T5 03/12', isWeekend: false },
  { key: '2026-12-04', label: 'T6 04/12', isWeekend: false },
  { key: '2026-12-05', label: 'T7 05/12', isWeekend: true },
  { key: '2026-12-06', label: 'CN 06/12', isWeekend: true },
];

export const MOCK_SHIFT_TEMPLATES: ShiftTemplate[] = [
  {
    id: 'SHF-001',
    code: 'HC',
    name: 'Ca hành chính',
    startTime: '08:00',
    endTime: '17:00',
  },
  {
    id: 'SHF-002',
    code: 'CS',
    name: 'Ca sáng',
    startTime: '06:00',
    endTime: '14:00',
  },
  {
    id: 'SHF-003',
    code: 'CC',
    name: 'Ca chiều',
    startTime: '14:00',
    endTime: '22:00',
  },
];

function buildStandardWeek(
  leaveDayKey?: string,
): Record<string, ShiftAssignmentCell> {
  const cells: Record<string, ShiftAssignmentCell> = {};
  for (const day of WEEK_DAYS) {
    if (day.isWeekend) {
      cells[day.key] = { dayKey: day.key, type: 'empty' };
    } else if (leaveDayKey === day.key) {
      cells[day.key] = {
        dayKey: day.key,
        type: 'leave',
        shiftCode: 'Nghỉ phép',
        label: 'Nghỉ',
      };
    } else {
      cells[day.key] = {
        dayKey: day.key,
        type: 'shift',
        shiftCode: 'HC',
        timeRange: '08:00 – 17:00',
      };
    }
  }
  return cells;
}

export const MOCK_WEEKLY_SCHEDULES: EmployeeWeeklySchedule[] = [
  {
    employeeId: 'EMP-001',
    employeeCode: 'NV001',
    employeeName: 'User 1',
    department: 'Nhân sự',
    cells: buildStandardWeek(),
  },
  {
    employeeId: 'EMP-002',
    employeeCode: 'NV002',
    employeeName: 'User 2',
    department: 'Kế toán',
    cells: buildStandardWeek('2026-12-02'),
  },
  {
    employeeId: 'EMP-003',
    employeeCode: 'NV003',
    employeeName: 'User 3',
    department: 'Kỹ thuật',
    cells: buildStandardWeek(),
  },
  {
    employeeId: 'EMP-004',
    employeeCode: 'NV004',
    employeeName: 'User 4',
    department: 'Kinh doanh',
    cells: buildStandardWeek(),
  },
  {
    employeeId: 'EMP-005',
    employeeCode: 'NV005',
    employeeName: 'User 5',
    department: 'Hành chính',
    cells: buildStandardWeek(),
  },
];

export const MOCK_ATTENDANCE_LOGS: AttendanceLogRecord[] = [
  {
    id: 'LOG-001',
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
    id: 'LOG-002',
    employeeId: 'EMP-002',
    employeeCode: 'NV002',
    employeeName: 'User 2',
    department: 'Kế toán',
    date: '04/12/2026',
    shiftCode: 'HC',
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
    shiftCode: 'HC',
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
    shiftCode: 'HC',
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
    shiftCode: 'HC',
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
