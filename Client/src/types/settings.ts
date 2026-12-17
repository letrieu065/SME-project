import type { AccountRole } from './account';
import type { ShiftTemplate } from './attendance';

export type SettingsSectionKey =
  | 'account'
  | 'company'
  | 'departments'
  | 'permissions'
  | 'attendance_policy'
  | 'leave_policy'
  | 'payroll_policy'
  | 'activity_logs';

export interface CompanyInfoSettings {
  name: string;
  taxCode: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  viDoCongTy: number;
  kinhDoCongTy: number;
}

export interface DepartmentRecord {
  id: string;
  code: string;
  name: string;
  managerName: string;
  employeeCount: number;
  description: string;
}

export type PermissionLevel = 'full' | 'department' | 'none';

export type PermissionModuleName =
  | 'Nhân sự'
  | 'Yêu cầu'
  | 'Chấm công'
  | 'Tiền lương';

export interface PermissionFeatureRow {
  id: string;
  module: PermissionModuleName;
  featureName: string;
  levels: Record<AccountRole, PermissionLevel>;
}

export interface RoleSummaryItem {
  role: AccountRole;
  description: string;
  userCount: number;
}

export interface AttendancePolicySettings {
  workStartTime: string;
  workEndTime: string;
  lateGraceMinutes: number;
  earlyLeaveGraceMinutes: number;
  requireGpsCheckin: boolean;
  shiftTemplates: ShiftTemplate[];
}

export interface LeavePolicySettings {
  annualLeaveDays: number;
  advanceNoticeDays: number;
  allowCarryOver: boolean;
  maxCarryOverDays: number;
  requireAttachmentForSickLeave: boolean;
}

export interface PayrollPolicySettings {
  standardWorkDays: number;
  payrollDayOfMonth: number;
  overtimeWeekdayRate: number;
  overtimeWeekendRate: number;
  socialInsuranceRate: number;
}

export interface ActivityLogRecord {
  id: string;
  timestamp: string;
  actorName: string;
  actionTitle: string;
  actionType: 'create' | 'update' | 'lock' | 'approve';
  module: string;
  detail: string;
}

export interface SettingsBundle {
  company: CompanyInfoSettings;
  departments: DepartmentRecord[];
  roles: RoleSummaryItem[];
  permissions: PermissionFeatureRow[];
  attendancePolicy: AttendancePolicySettings;
  leavePolicy: LeavePolicySettings;
  payrollPolicy: PayrollPolicySettings;
  activityLogs: ActivityLogRecord[];
}
