export type PayrollPeriodStatus =
  | 'uncalculated'
  | 'pending_approval'
  | 'locked'
  | 'published';

export type PayrollAdjustmentType = 'bonus' | 'deduction';

export interface PayrollAdjustmentItem {
  id: string;
  title: string;
  type: PayrollAdjustmentType;
  amount: number;
  note?: string;
}

export interface PayrollEmployeeRow {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  workDaysLabel: string;
  lateSummary: string;
  baseSalary: number;
  allowance: number;
  overtimePay: number;
  insurance: number;
  tax: number;
  adjustments: PayrollAdjustmentItem[];
  adjustmentTotal: number;
  grossIncome: number;
  netSalary: number;
}

export interface PayrollPeriodData {
  periodKey: string;
  monthLabel: string;
  year: number;
  status: PayrollPeriodStatus;
  statusLabel: string;
  statusNote: string;
  warningCount: number;
  warningMessage: string;
  rows: PayrollEmployeeRow[];
}

export interface PayrollPeriodOption {
  key: string;
  label: string;
  attendanceStatus: 'MO' | 'DA_KHOA';
  payrollStatus: PayrollPeriodStatus;
}

export interface PayrollHistoryEntry {
  periodKey: string;
  monthLabel: string;
  year: number;
  employeeCount: number;
  totalNetSalary: number;
  status: PayrollPeriodStatus;
  statusLabel: string;
}

export interface PayrollDataIssue {
  id: string;
  employeeCode: string;
  employeeName: string;
  issue: string;
  severity: 'warning' | 'info';
}

export type AttendanceAuditStatus = 'CONG_LOI';

export type AuditPreviewMockScenario = 'with_errors' | 'clean';

export interface PayrollAuditPreviewRequest {
  periodKey: string;
  department?: string;
  mockScenario?: AuditPreviewMockScenario;
}

export interface PayrollAuditErrorItem {
  id: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  workDate: string;
  errorDetail: string;
  status: AttendanceAuditStatus;
  statusLabel: string;
}

export interface PayrollAuditPreviewResponse {
  periodKey: string;
  monthLabel: string;
  hasErrors: boolean;
  totalErrors: number;
  affectedEmployeeCount: number;
  items: PayrollAuditErrorItem[];
}
