export type DashboardKpiIcon = 'users' | 'clock' | 'unmarked' | 'requests';

export interface DashboardKpiItem {
  id: string;
  icon: DashboardKpiIcon;
  label: string;
  value: number;
  subtitle: string;
}

export type PendingRequestStatus = 'pending' | 'approved' | 'rejected';

export interface PendingRequestItem {
  id: string;
  employeeName: string;
  requestType: string;
  submittedDate: string;
  status: PendingRequestStatus;
  statusLabel: string;
}

export interface TodayShiftInfo {
  dateLabel: string;
  shiftName: string;
  timeRange: string;
  employeeCount: number;
}

export type AttendanceQualityKey = 'on_time' | 'late' | 'unchecked';

export interface AttendanceQualityItem {
  key: AttendanceQualityKey;
  label: string;
  count: number;
  colorHex: string;
}

export interface CalendarShiftDetail {
  dateIso: string;
  displayDate: string;
  shiftTime: string;
  employees: string[];
}

export interface DashboardOverviewData {
  kpis: DashboardKpiItem[];
  pendingRequests: PendingRequestItem[];
  todayShift: TodayShiftInfo | null;
  attendanceQuality: AttendanceQualityItem[];
  calendarSchedules: Record<string, CalendarShiftDetail>;
  defaultSelectedDateIso: string;
}
