export type AttendanceLogStatus = 'on_time' | 'late' | 'error' | 'leave';

export interface AttendanceLogRecord {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  date: string;
  checkIn: string;
  checkOut: string;
  workHours: string;
  status: AttendanceLogStatus;
  statusLabel: string;
  note?: string;
}

export interface AttendanceLogStats {
  total: number;
  onTime: number;
  errors: number;
}

export type TimesheetCellStatus = 'full' | 'late' | 'error' | 'leave' | 'empty';

export interface TimesheetDayCell {
  day: number;
  id?: string;
  status: TimesheetCellStatus;
  daySymbol: string;
  hoursText: string;
  checkIn: string;
  checkOut: string;
}

export interface EmployeeTimesheetRow {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  days: Record<number, TimesheetDayCell>;
  totalDays: number;
  totalHoursLabel: string;
  otLabel: string;
}

export interface TimesheetData {
  monthLabel: string;
  daysInMonth?: number;
  isLocked: boolean;
  unresolvedErrorCount: number;
  rows: EmployeeTimesheetRow[];
}
