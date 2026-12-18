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

function parsePeriodKey(periodKey: string): { thang: number; nam: number; monthLabel: string } {
  const [yearStr, monthStr] = periodKey.split('-');
  const nam = Number.parseInt(yearStr ?? '', 10) || new Date().getFullYear();
  const thang = Number.parseInt(monthStr ?? '', 10) || new Date().getMonth() + 1;
  return { thang, nam, monthLabel: `Tháng ${thang}/${nam}` };
}

interface ServerAuditPreviewResponse {
  tongSoNhanVien: number;
  soBanGhiHopLe: number;
  soBanGhiLoi: number;
  danhSachCanhBao: Array<{
    maNV: string;
    ten: string;
    ngay: string;
    loi: string;
    trangThai: string;
  }>;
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
    if (filters?.search?.trim()) {
      params.set('search', filters.search.trim());
    }
    const qs = params.toString();
    const res = await apiClient.get<ApiResponse<PayrollPeriodData>>(
      `/payroll/periods/${encodeURIComponent(periodKey)}${qs ? `?${qs}` : ''}`,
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

    const { thang, nam } = parsePeriodKey(periodKey);
    const res = await apiClient.post<
      ApiResponse<{
        tongNhanVien: number;
        tongQuyLuongGross: number;
        tongBaoHiem: number;
        tongThueTNCN: number;
        tongLuongThucChiNet: number;
      }>,
      { thang: number; nam: number }
    >('/payroll/calculate', { thang, nam });

    const periodData = await this.getPayrollPeriod(periodKey);
    return {
      ...periodData,
      statusNote: `Đã tính lương cho ${res.data.tongNhanVien} nhân viên (Tổng thực chi: ${res.data.tongLuongThucChiNet.toLocaleString('vi-VN')} đ).`,
    };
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

    const { thang, nam, monthLabel } = parsePeriodKey(periodKey);
    await apiClient.post<ApiResponse<unknown>, { thang: number; nam: number }>(
      '/payroll/freeze',
      { thang, nam },
    );
    const meta = mapStatusMeta('locked');
    return {
      periodKey,
      monthLabel,
      year: nam,
      status: 'locked',
      statusLabel: meta.label,
      statusNote: meta.note,
      warningCount: 0,
      warningMessage: '',
      rows: [],
    };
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

    void periodKey;
    void employeeId;
    void payload;
    throw new ApiClientError(
      'Chức năng điều chỉnh lương phát sinh chưa được hỗ trợ trên Backend (thiếu bảng điều chỉnh lương).',
      501,
      'NOT_IMPLEMENTED',
    );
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

    void periodKey;
    void employeeId;
    void adjustmentId;
    throw new ApiClientError(
      'Chức năng xóa khoản điều chỉnh lương chưa được hỗ trợ trên Backend.',
      501,
      'NOT_IMPLEMENTED',
    );
  },

  async getDataIssues(): Promise<PayrollDataIssue[]> {
    if (isMockMode) {
      return mockDelay(MOCK_PAYROLL_DATA_ISSUES, 200);
    }
    return [];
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

    return [];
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

    const { thang, nam, monthLabel } = parsePeriodKey(payload.periodKey);
    const res = await apiClient.post<
      ApiResponse<ServerAuditPreviewResponse>,
      { thang: number; nam: number }
    >('/payroll/audit-preview', { thang, nam });

    const data = res.data;
    const warnings = data.danhSachCanhBao ?? [];
    const uniqueEmployees = new Set(warnings.map((w) => w.maNV)).size;

    return {
      periodKey: payload.periodKey,
      monthLabel,
      hasErrors: Number(data.soBanGhiLoi ?? 0) > 0,
      totalErrors: Number(data.soBanGhiLoi ?? 0),
      affectedEmployeeCount: uniqueEmployees,
      items: warnings.map((w, idx) => ({
        id: `${w.maNV}-${w.ngay}-${idx}`,
        employeeCode: w.maNV,
        employeeName: w.ten,
        department: '—',
        workDate: w.ngay,
        errorDetail: w.loi || w.trangThai,
        status: 'CONG_LOI',
        statusLabel: w.trangThai || 'Công lỗi',
      })),
    };
  },

  async exportPayrollExcel(thang: number, nam: number): Promise<void> {
    if (isMockMode) {
      await mockDelay(undefined, 200);
      return;
    }
    await apiClient.downloadBlob(
      `/exports/payroll-excel?thang=${encodeURIComponent(thang)}&nam=${encodeURIComponent(nam)}`,
      `bang-luong-${thang}-${nam}.xlsx`,
    );
  },
};
