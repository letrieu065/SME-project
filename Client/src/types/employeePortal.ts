import type {
  AttendanceLogRecord,
  ShiftAssignmentCell,
  TimesheetDayCell,
  WeekDayColumn,
} from './attendance';
import type { EmployeeRecord } from './employee';

export type ShiftWorkState = 'not_checked_in' | 'working' | 'completed';

export interface TodayPersonalShift {
  shiftName: string;
  dateLabel: string;
  locationName: string;
  timeRange: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  state: ShiftWorkState;
  attendanceStatus?: 'HOP_LE' | 'SAI_VI_TRI' | 'CONG_LOI' | 'NGHI_CO_PHEP' | 'VANG_KHONG_PHEP';
}

export interface GpsCheckPayload {
  latitude: number;
  longitude: number;
  accuracy?: number;
  locationLabel: string;
  simulateError?: boolean;
}

export interface EmployeePortalOverview {
  todayShift: TodayPersonalShift;
  employeeCode: string;
  employeeName: string;
  department: string;
  employmentStatusLabel: string;
  completedWorkDays: number;
  remainingLeaveDays: number;
  pendingRequestsCount: number;
}

export interface PersonalScheduleData {
  weekLabel: string;
  weekDays: WeekDayColumn[];
  assignments: Record<string, ShiftAssignmentCell>;
}

export interface PersonalTimesheetData {
  monthLabel: string;
  statusLabel: string;
  totalDays: number;
  totalHoursLabel: string;
  approvedOtLabel: string;
  days: TimesheetDayCell[];
}

export interface PersonalPayslipItem {
  periodKey: string;
  monthLabel: string;
  isPublished: boolean;
  employeeName: string;
  employeeCode: string;
  department: string;
  workDaysLabel: string;
  baseSalary: number;
  allowance: number;
  overtimePay: number;
  bonusIncome: number;
  grossIncome: number;
  insurance: number;
  tax: number;
  advanceDeduction: number;
  netSalary: number;
}

export interface EmployeeNotificationItem {
  id: string;
  title: string;
  date: string;
  description: string;
  targetRoute: string;
  isRead: boolean;
}

export interface UpdatePersonalContactPayload {
  phone: string;
  address: string;
}

export interface ChangePersonalPasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export type PersonalAttendanceHistory = AttendanceLogRecord[];

export type PersonalEmployeeProfile = EmployeeRecord;
