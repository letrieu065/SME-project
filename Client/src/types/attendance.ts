export interface ShiftTemplate {
  id: string;
  code: string;
  name: string;
  startTime: string;
  endTime: string;
}

export interface WeekDayColumn {
  key: string;
  label: string;
  isWeekend: boolean;
}

export type ShiftCellType = 'shift' | 'leave' | 'empty';

export interface ShiftAssignmentCell {
  dayKey: string;
  type: ShiftCellType;
  shiftCode?: string;
  timeRange?: string;
  label?: string;
}

export interface EmployeeWeeklySchedule {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  cells: Record<string, ShiftAssignmentCell>;
}

export type AttendanceLogStatus = 'on_time' | 'late' | 'error' | 'leave';

export interface AttendanceLogRecord {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  date: string;
  shiftCode: string;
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
  isLocked: boolean;
  unresolvedErrorCount: number;
  rows: EmployeeTimesheetRow[];
}
