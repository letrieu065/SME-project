import {
  INITIAL_NOVEMBER_ROWS,
  MOCK_AUDIT_PREVIEW_CLEAN,
  MOCK_AUDIT_PREVIEW_WITH_ERRORS,
  MOCK_PAYROLL_DATA_ISSUES,
  MOCK_PAYROLL_PERIODS,
} from '../data/payrollMock';
import type { ApiResponse } from '../types/common';
import type {
  PayrollAdjustmentItem,
  PayrollAdjustmentType,
  PayrollAuditPreviewRequest,
  PayrollAuditPreviewResponse,
  PayrollDataIssue,
  PayrollEmployeeRow,
  PayrollHistoryEntry,
  PayrollPeriodData,
  PayrollPeriodStatus,
} from '../types/payroll';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';

let payrollStore: Record<string, PayrollPeriodData> = structuredClone(MOCK_PAYROLL_PERIODS);

function mapStatusMeta(status: PayrollPeriodStatus): {
  label: string;
  note: string;
} {
  switch (status) {
    case 'uncalculated':
      return {
        label: 'Chưa tính lương',
        note: 'Kỳ lương chưa được tính từ dữ liệu chấm công.',
      };
    case 'pending_approval':
      return {
        label: 'Chờ duyệt',
        note: 'Đã tính từ dữ liệu công đã chốt',
      };
    case 'locked':
      return {
        label: 'Đã khóa',
        note: 'Bảng lương đã duyệt và khóa số liệu',
      };
    case 'published':
      return {
        label: 'Đã phát hành',
        note: 'Phiếu lương đã được phát hành đến nhân viên',
      };
  }
}

function recomputeEmployeeRow(row: PayrollEmployeeRow): PayrollEmployeeRow {
  const adjustmentTotal = row.adjustments.reduce(
    (sum, item) => sum + (item.type === 'bonus' ? item.amount : -item.amount),
    0,
  );
  const grossIncome =
    row.baseSalary + row.allowance + row.overtimePay + adjustmentTotal;
  const netSalary = Math.max(0, grossIncome - row.insurance - row.tax);
  return {
    ...row,
    adjustmentTotal,
    grossIncome,
    netSalary,
  };
}

export const payrollService = {
  async getPayrollPeriod(
    periodKey: string,
    filters?: { department?: string; search?: string },
  ): Promise<PayrollPeriodData> {
    if (isMockMode) {
      const period = payrollStore[periodKey];
      if (!period) {
        throw new ApiClientError('Không tìm thấy kỳ lương.', 404, 'NOT_FOUND');
      }
      const search = (filters?.search ?? '').trim().toLowerCase();
      const dept = filters?.department ?? 'all';

      const rows = period.rows.filter((row) => {
        if (dept !== 'all' && row.department !== dept) return false;
        if (search) {
          return (
            row.employeeName.toLowerCase().includes(search) ||
            row.employeeCode.toLowerCase().includes(search)
          );
        }
        return true;
      });

      return mockDelay({ ...period, rows }, 260);
    }

    const params = new URLSearchParams();
    if (filters?.department && filters.department !== 'all') {
      params.set('department', filters.department);
    }
    if (filters?.search) params.set('search', filters.search);
    const query = params.toString();
    const res = await apiClient.get<ApiResponse<PayrollPeriodData>>(
      `/payroll/periods/${encodeURIComponent(periodKey)}${query ? `?${query}` : ''}`,
    );
    return res.data;
  },

  async calculatePayroll(periodKey: string): Promise<PayrollPeriodData> {
    if (isMockMode) {
      const period = payrollStore[periodKey];
      if (!period) {
        throw new ApiClientError('Không tìm thấy kỳ lương.', 404);
      }
      const meta = mapStatusMeta('pending_approval');
      const rows =
        period.rows.length > 0
          ? period.rows
          : structuredClone(INITIAL_NOVEMBER_ROWS);

      const updated: PayrollPeriodData = {
        ...period,
        status: 'pending_approval',
        statusLabel: meta.label,
        statusNote: meta.note,
        rows,
      };
      payrollStore[periodKey] = updated;
      return mockDelay(updated, 380);
    }

    const res = await apiClient.post<ApiResponse<PayrollPeriodData>, Record<string, never>>(
      `/payroll/periods/${encodeURIComponent(periodKey)}/calculate`,
      {},
    );
    return res.data;
  },

  async lockPayroll(periodKey: string): Promise<PayrollPeriodData> {
    if (isMockMode) {
      const period = payrollStore[periodKey];
      if (!period) {
        throw new ApiClientError('Không tìm thấy kỳ lương.', 404);
      }
      const meta = mapStatusMeta('locked');
      const updated: PayrollPeriodData = {
        ...period,
        status: 'locked',
        statusLabel: meta.label,
        statusNote: meta.note,
        warningCount: 0,
        warningMessage: '',
      };
      payrollStore[periodKey] = updated;
      return mockDelay(updated, 300);
    }

    const res = await apiClient.post<ApiResponse<PayrollPeriodData>, Record<string, never>>(
      `/payroll/periods/${encodeURIComponent(periodKey)}/lock`,
      {},
    );
    return res.data;
  },

  async publishPayroll(periodKey: string): Promise<PayrollPeriodData> {
    if (isMockMode) {
      const period = payrollStore[periodKey];
      if (!period) {
        throw new ApiClientError('Không tìm thấy kỳ lương.', 404);
      }
      const meta = mapStatusMeta('published');
      const updated: PayrollPeriodData = {
        ...period,
        status: 'published',
        statusLabel: meta.label,
        statusNote: meta.note,
      };
      payrollStore[periodKey] = updated;
      return mockDelay(updated, 300);
    }

    const res = await apiClient.post<ApiResponse<PayrollPeriodData>, Record<string, never>>(
      `/payroll/periods/${encodeURIComponent(periodKey)}/publish`,
      {},
    );
    return res.data;
  },

  async saveAdjustment(
    periodKey: string,
    employeeId: string,
    payload: { id?: string; title: string; type: PayrollAdjustmentType; amount: number; note?: string },
  ): Promise<PayrollPeriodData> {
    if (isMockMode) {
      const period = payrollStore[periodKey];
      if (!period) {
        throw new ApiClientError('Không tìm thấy kỳ lương.', 404);
      }
      const nextRows = period.rows.map((row) => {
        if (row.employeeId !== employeeId) return row;
        let nextAdjustments: PayrollAdjustmentItem[];
        if (payload.id) {
          nextAdjustments = row.adjustments.map((adj) =>
            adj.id === payload.id
              ? {
                  id: adj.id,
                  title: payload.title,
                  type: payload.type,
                  amount: payload.amount,
                  note: payload.note,
                }
              : adj,
          );
        } else {
          const newItem: PayrollAdjustmentItem = {
            id: `ADJ-${Date.now()}`,
            title: payload.title,
            type: payload.type,
            amount: payload.amount,
            note: payload.note,
          };
          nextAdjustments = [...row.adjustments, newItem];
        }
        return recomputeEmployeeRow({ ...row, adjustments: nextAdjustments });
      });

      const updated: PayrollPeriodData = { ...period, rows: nextRows };
      payrollStore[periodKey] = updated;
      return mockDelay(updated, 240);
    }

    const res = await apiClient.post<ApiResponse<PayrollPeriodData>, typeof payload>(
      `/payroll/periods/${encodeURIComponent(periodKey)}/employees/${encodeURIComponent(employeeId)}/adjustments`,
      payload,
    );
    return res.data;
  },

  async deleteAdjustment(
    periodKey: string,
    employeeId: string,
    adjustmentId: string,
  ): Promise<PayrollPeriodData> {
    if (isMockMode) {
      const period = payrollStore[periodKey];
      if (!period) {
        throw new ApiClientError('Không tìm thấy kỳ lương.', 404);
      }
      const nextRows = period.rows.map((row) => {
        if (row.employeeId !== employeeId) return row;
        const nextAdjustments = row.adjustments.filter(
          (adj) => adj.id !== adjustmentId,
        );
        return recomputeEmployeeRow({ ...row, adjustments: nextAdjustments });
      });

      const updated: PayrollPeriodData = { ...period, rows: nextRows };
      payrollStore[periodKey] = updated;
      return mockDelay(updated, 220);
    }

    const res = await apiClient.delete<ApiResponse<PayrollPeriodData>>(
      `/payroll/periods/${encodeURIComponent(periodKey)}/employees/${encodeURIComponent(employeeId)}/adjustments/${encodeURIComponent(adjustmentId)}`,
    );
    return res.data;
  },

  async getDataIssues(): Promise<PayrollDataIssue[]> {
    if (isMockMode) {
      return mockDelay(MOCK_PAYROLL_DATA_ISSUES, 200);
    }
    const res = await apiClient.get<ApiResponse<PayrollDataIssue[]>>(
      '/payroll/data-issues',
    );
    return res.data;
  },

  async getPayrollHistory(
    year: number,
    statusFilter: PayrollPeriodStatus | 'all',
  ): Promise<PayrollHistoryEntry[]> {
    if (isMockMode) {
      const entries: PayrollHistoryEntry[] = Object.values(payrollStore)
        .filter((p) => p.rows.length > 0 && p.year === year)
        .filter((p) => statusFilter === 'all' || p.status === statusFilter)
        .map((p) => ({
          periodKey: p.periodKey,
          monthLabel: p.monthLabel,
          year: p.year,
          employeeCount: p.rows.length,
          totalNetSalary: p.rows.reduce((sum, r) => sum + r.netSalary, 0),
          status: p.status,
          statusLabel: p.statusLabel,
        }));

      return mockDelay(entries, 240);
    }

    const params = new URLSearchParams({ year: String(year) });
    if (statusFilter !== 'all') params.set('status', statusFilter);
    const res = await apiClient.get<ApiResponse<PayrollHistoryEntry[]>>(
      `/payroll/history?${params.toString()}`,
    );
    return res.data;
  },

  async auditPreview(
    payload: PayrollAuditPreviewRequest,
  ): Promise<PayrollAuditPreviewResponse> {
    if (isMockMode) {
      const base =
        payload.mockScenario === 'clean'
          ? MOCK_AUDIT_PREVIEW_CLEAN
          : MOCK_AUDIT_PREVIEW_WITH_ERRORS;
      const cloned: PayrollAuditPreviewResponse = {
        ...structuredClone(base),
        periodKey: payload.periodKey,
      };
      return mockDelay(cloned, 320);
    }

    const body: { periodKey: string; department?: string } = {
      periodKey: payload.periodKey,
    };
    if (payload.department && payload.department !== 'all') {
      body.department = payload.department;
    }

    const res = await apiClient.post<
      ApiResponse<PayrollAuditPreviewResponse>,
      { periodKey: string; department?: string }
    >('/payroll/audit-preview', body);
    return res.data;
  },
};
