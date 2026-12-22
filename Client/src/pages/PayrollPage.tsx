import {
  Calculator,
  CheckCircle2,
  ChevronDown,
  Search,
  User,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import {
  PayrollActionModal,
  type PayrollActionType,
} from '../components/payroll/PayrollActionModals';
import { PayrollDetailDrawer } from '../components/payroll/PayrollDetailDrawer';
import { PayrollSidebar } from '../components/payroll/PayrollSidebar';
import { DEPARTMENT_OPTIONS } from '../data/employeesMock';
import { PAYROLL_PERIOD_OPTIONS } from '../data/payrollMock';
import { payrollService } from '../services/payrollService';
import type { AsyncStatus } from '../types/common';
import { getCurrentPeriodKey } from '../utils/period';
import {
  canCalculatePayroll,
  canExportPayroll,
  canPublishPayroll,
  type PortalRole,
} from '../types/auth';
import type {
  PayrollAdjustmentType,
  PayrollDataIssue,
  PayrollEmployeeRow,
  PayrollPeriodData,
  PayrollPeriodOption,
} from '../types/payroll';

function formatThousands(amount: number): string {
  return Math.round(amount / 1000).toLocaleString('vi-VN');
}

function formatMillions(amount: number): string {
  const millions = amount / 1_000_000;
  return `${millions.toFixed(2).replace('.', ',')} tr`;
}

interface PayrollPageProps {
  currentRole?: PortalRole;
}

export function PayrollPage({ currentRole }: PayrollPageProps) {
  const canCalculate = currentRole ? canCalculatePayroll(currentRole) : false;
  const canExport = currentRole ? canExportPayroll(currentRole) : false;
  const canPublish = currentRole ? canPublishPayroll(currentRole) : false;
  const [periodKey, setPeriodKey] = useState<string>(() => getCurrentPeriodKey());
  const [periodOptions, setPeriodOptions] = useState<PayrollPeriodOption[]>(
    PAYROLL_PERIOD_OPTIONS.map((option) => ({
      ...option,
      attendanceStatus: 'DA_KHOA',
      payrollStatus: 'uncalculated',
    })),
  );
  const [department, setDepartment] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  const [periodData, setPeriodData] = useState<PayrollPeriodData | null>(null);
  const [issues, setIssues] = useState<PayrollDataIssue[]>([]);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(
    null,
  );
  const [actionModal, setActionModal] = useState<PayrollActionType>(null);

  useEffect(() => {
    let active = true;
    void payrollService.getPayrollPeriods().then((options) => {
      if (!active || options.length === 0) return;
      setPeriodOptions(options);
      setPeriodKey((current) =>
        options.some((option) => option.key === current) ? current : options[0].key,
      );
    }).catch(() => {
      // Bảng lương vẫn giữ danh sách demo đã khai báo nếu API danh sách kỳ chưa sẵn sàng.
    });
    return () => {
      active = false;
    };
  }, []);

  const loadPayroll = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const [data, issueList] = await Promise.all([
        payrollService.getPayrollPeriod(periodKey, { department, search }),
        payrollService.getDataIssues(),
      ]);
      setPeriodData(data);
      setIssues(issueList);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tải bảng lương.',
      );
    }
  }, [periodKey, department, search]);

  useEffect(() => {
    void loadPayroll();
  }, [loadPayroll]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleConfirmAction = async (
    action: Exclude<PayrollActionType, null | 'dataCheck'>,
  ) => {
    let updated: PayrollPeriodData;
    if (action === 'calculate' || action === 'recalculate') {
      updated = await payrollService.calculatePayroll(periodKey);
      setToastMessage(
        action === 'calculate'
          ? `Đã tính bảng lương ${updated.monthLabel}.`
          : `Đã tính lại bảng lương ${updated.monthLabel}.`,
      );
    } else {
      updated = await payrollService.publishPayroll(periodKey);
      setToastMessage(`Đã phát hành bảng lương ${updated.monthLabel}.`);
    }
    setPeriodData(updated);
  };

  const handleSaveAdjustment = async (
    employeeId: string,
    payload: {
      id?: string;
      title: string;
      type: PayrollAdjustmentType;
      amount: number;
      note?: string;
    },
  ) => {
    const updated = await payrollService.saveAdjustment(
      periodKey,
      employeeId,
      payload,
    );
    setPeriodData(updated);
    setToastMessage('Đã cập nhật khoản phát sinh.');
  };

  const handleDeleteAdjustment = async (
    employeeId: string,
    adjustmentId: string,
  ) => {
    const updated = await payrollService.deleteAdjustment(
      periodKey,
      employeeId,
      adjustmentId,
    );
    setPeriodData(updated);
    setToastMessage('Đã xóa khoản phát sinh.');
  };

  const handleExportCsv = async () => {
    if (!periodData) return;
    const [namStr, thangStr] = periodKey.split('-');
    const nam = Number(namStr) || new Date().getFullYear();
    const thang = Number(thangStr) || new Date().getMonth() + 1;
    try {
      await payrollService.exportPayrollExcel(thang, nam);
      setToastMessage(`Đã xuất bảng lương ${periodData.monthLabel}.`);
    } catch (err) {
      setToastMessage(err instanceof Error ? err.message : 'Không thể xuất file Excel bảng lương.');
    }
  };

  const rows = periodData?.rows ?? [];
  const totalGross = rows.reduce((sum, r) => sum + r.grossIncome, 0);
  const totalNet = rows.reduce((sum, r) => sum + r.netSalary, 0);
  const totals = {
    base: rows.reduce((s, r) => s + r.baseSalary, 0),
    adj: rows.reduce((s, r) => s + r.adjustmentTotal, 0),
    allowance: rows.reduce((s, r) => s + r.allowance, 0),
    ot: rows.reduce((s, r) => s + r.overtimePay, 0),
    insurance: rows.reduce((s, r) => s + r.insurance, 0),
    tax: rows.reduce((s, r) => s + r.tax, 0),
  };

  const activeEmployeeRow: PayrollEmployeeRow | null =
    rows.find((r) => r.employeeId === selectedEmployeeId) ?? null;

  return (
    <div className="flex flex-col lg:flex-row">
      <PayrollSidebar />

      <div className="flex min-w-0 flex-1 flex-col gap-5 px-4 py-6 sm:px-8 lg:py-7">
        {/* Page Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-bold leading-tight text-[#243447]">
              Bảng lương
            </h1>
            <p className="mt-1 text-[14px] text-[#526478]">
              Quản lý tiền lương hàng tháng
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {canCalculate && periodData?.status === 'pending_approval' ? (
              <button
                type="button"
                onClick={() => setActionModal('recalculate')}
                className="h-[40px] cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
              >
                Tính lại
              </button>
            ) : null}

            {canExport ? (
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={rows.length === 0}
                className="h-[40px] cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] hover:bg-slate-50 disabled:opacity-50"
              >
                Xuất file
              </button>
            ) : null}

            {canCalculate && periodData?.status === 'uncalculated' ? (
              <button
                type="button"
                onClick={() => setActionModal('calculate')}
                className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-4 text-[14px] font-semibold text-white hover:bg-[#1e687f]"
              >
                <Calculator className="h-4 w-4" />
                <span>Tính lương</span>
              </button>
            ) : null}

            {canPublish &&
            (periodData?.status === 'pending_approval' || periodData?.status === 'locked') ? (
              <button
                type="button"
                onClick={() => setActionModal('publish')}
                className="h-[40px] cursor-pointer rounded-[8px] bg-[#247b95] px-4 text-[14px] font-semibold text-white hover:bg-[#1e687f]"
              >
                Phát hành bảng lương
              </button>
            ) : null}

            {periodData?.status === 'published' ? (
              <Link
                to="/payroll/payslips"
                className="inline-flex h-[40px] items-center rounded-[8px] bg-[#15803d] px-4 text-[14px] font-semibold text-white hover:bg-[#166534]"
              >
                Xem phiếu lương
              </Link>
            ) : null}
          </div>
        </div>

        {toastMessage ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-[10px] border border-[#49a5c1]/30 bg-[#e6faff] px-4 py-2.5 text-[14px] font-medium text-[#247b95]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        ) : null}

        {/* 3 Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex h-[120px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <Users className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
            <p className="text-[30px] font-bold leading-none text-[#247b95]">
              {String(rows.length).padStart(2, '0')}
            </p>
            <p className="text-[13px] text-[#526478]">Nhân viên</p>
          </div>

          <div className="flex h-[120px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <User className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
            <p className="text-[30px] font-bold leading-none text-[#247b95]">
              {formatMillions(totalGross)}
            </p>
            <p className="text-[13px] text-[#526478]">Tổng thu nhập</p>
          </div>

          <div className="flex h-[120px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <CheckCircle2 className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
            <p className="text-[30px] font-bold leading-none text-[#15803d]">
              {formatMillions(totalNet)}
            </p>
            <p className="text-[13px] text-[#15803d]">Tổng thực nhận</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <select
              aria-label="Chọn kỳ lương"
              value={periodKey}
              onChange={(e) => setPeriodKey(e.target.value)}
              className="h-[40px] w-[170px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              {periodOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>

          <div className="relative">
            <select
              aria-label="Lọc theo phòng ban"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="h-[40px] w-[170px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              <option value="all">Tất cả phòng ban</option>
              {DEPARTMENT_OPTIONS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>

          <div className="flex h-[40px] w-full items-center rounded-[8px] border border-[#dce3ea] bg-white px-3 sm:w-[270px]">
            <Search className="mr-2 h-4 w-4 shrink-0 text-[#526478]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên, mã NV..."
              className="w-full bg-transparent text-[14px] text-[#243447] placeholder:text-[#64748b] focus:outline-none"
            />
          </div>

          <Link
            to="/payroll/history"
            className="inline-flex h-[40px] items-center rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
          >
            Lịch sử
          </Link>
        </div>

        {/* Period Status Note */}
        {periodData ? (
          <div className="flex flex-wrap items-center gap-3 text-[13px]">
            <span
              className={`font-semibold ${
                periodData.status === 'pending_approval'
                  ? 'text-[#b45309]'
                  : periodData.status === 'published'
                    ? 'text-[#15803d]'
                    : periodData.status === 'locked'
                      ? 'text-[#247b95]'
                      : 'text-[#526478]'
              }`}
            >
              {periodData.statusLabel}
            </span>
            <span className="text-[#526478]">{periodData.statusNote}</span>
          </div>
        ) : null}

        {/* Content */}
        {status === 'loading' ? (
          <LoadingState variant="page" label="Đang tải dữ liệu bảng lương..." />
        ) : status === 'error' ? (
          <ErrorState
            title="Không thể tải bảng lương"
            message={errorMessage}
            onRetry={loadPayroll}
          />
        ) : periodData?.status === 'uncalculated' || rows.length === 0 ? (
          <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <EmptyState
              title={
                periodData?.status === 'uncalculated'
                  ? `Kỳ ${periodData.monthLabel} chưa tính lương`
                  : 'Không tìm thấy nhân viên phù hợp'
              }
              description={
                periodData?.status === 'uncalculated'
                  ? 'Nhấn "Tính lương" ở góc phải để tổng hợp dữ liệu công và hợp đồng cho kỳ này.'
                  : 'Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc phòng ban.'
              }
                action={
                canCalculate && periodData?.status === 'uncalculated' ? (
                  <button
                    type="button"
                    onClick={() => setActionModal('calculate')}
                    className="cursor-pointer rounded-lg bg-[#247b95] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e687f]"
                  >
                    Tính lương ngay
                  </button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <>
            <div className="rounded-[12px] bg-white p-5 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-slate-100 text-[13px] font-semibold text-[#526478]">
                      <th className="py-3 pr-3">Nhân viên</th>
                      <th className="px-3 py-3">Mã NV</th>
                      <th className="px-3 py-3">Công</th>
                      <th className="px-3 py-3 text-right">Lương CB</th>
                      <th className="px-3 py-3 text-right">Phát sinh</th>
                      <th className="px-3 py-3 text-right">Phụ cấp</th>
                      <th className="px-3 py-3 text-right">Tiền OT</th>
                      <th className="px-3 py-3 text-right">Bảo hiểm</th>
                      <th className="px-3 py-3 text-right">Thuế</th>
                      <th className="px-3 py-3 text-right">Thực nhận</th>
                      <th className="py-3 pl-3 text-right">
                        <span className="sr-only">Chi tiết</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[#243447]">
                    {rows.map((row) => (
                      <tr key={row.employeeId} className="h-[52px] hover:bg-[#f5f7fa]/70">
                        <td className="py-3 pr-3 font-medium">{row.employeeName}</td>
                        <td className="px-3 text-[#526478]">{row.employeeCode}</td>
                        <td className="px-3">{row.workDaysLabel}</td>
                        <td className="px-3 text-right">
                          {formatThousands(row.baseSalary)}
                        </td>
                        <td className="px-3 text-right">
                          {formatThousands(row.adjustmentTotal)}
                        </td>
                        <td className="px-3 text-right">
                          {formatThousands(row.allowance)}
                        </td>
                        <td className="px-3 text-right">
                          {formatThousands(row.overtimePay)}
                        </td>
                        <td className="px-3 text-right">
                          {formatThousands(row.insurance)}
                        </td>
                        <td className="px-3 text-right">
                          {formatThousands(row.tax)}
                        </td>
                        <td className="px-3 text-right font-semibold text-[#15803d]">
                          {formatThousands(row.netSalary)}
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedEmployeeId(row.employeeId)}
                            className="cursor-pointer font-medium text-[#247b95] hover:underline"
                          >
                            Chi tiết
                          </button>
                        </td>
                      </tr>
                    ))}
                    <tr className="h-[52px] bg-[#f8fafc] font-bold text-[#243447]">
                      <td className="py-3 pr-3">Tổng</td>
                      <td className="px-3" />
                      <td className="px-3">{rows.length * 21}/{rows.length * 21}</td>
                      <td className="px-3 text-right">
                        {formatThousands(totals.base)}
                      </td>
                      <td className="px-3 text-right">
                        {formatThousands(totals.adj)}
                      </td>
                      <td className="px-3 text-right">
                        {formatThousands(totals.allowance)}
                      </td>
                      <td className="px-3 text-right">
                        {formatThousands(totals.ot)}
                      </td>
                      <td className="px-3 text-right">
                        {formatThousands(totals.insurance)}
                      </td>
                      <td className="px-3 text-right">
                        {formatThousands(totals.tax)}
                      </td>
                      <td className="px-3 text-right text-[#15803d]">
                        {formatThousands(totalNet)}
                      </td>
                      <td className="py-3 pl-3" />
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="mt-3 text-[12px] text-[#526478]">
                Đơn vị: nghìn đồng · Hiển thị {rows.length}/{rows.length} nhân viên
              </p>
            </div>

            {periodData && periodData.warningCount > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-[#fef3c7]/80 px-5 py-3.5">
                <p className="text-[13px] font-medium text-[#b45309]">
                  {periodData.warningMessage}
                </p>
                <button
                  type="button"
                  onClick={() => setActionModal('dataCheck')}
                  className="h-9 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[13px] font-medium text-[#243447] hover:bg-slate-50"
                >
                  Kiểm tra dữ liệu
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>

      {/* Slide-over Detail Drawer */}
      <PayrollDetailDrawer
        isOpen={selectedEmployeeId !== null}
        monthLabel={periodData?.monthLabel ?? ''}
        periodStatus={periodData?.status ?? 'pending_approval'}
        employeeRow={activeEmployeeRow}
        onClose={() => setSelectedEmployeeId(null)}
        onSaveAdjustment={handleSaveAdjustment}
        onDeleteAdjustment={handleDeleteAdjustment}
      />

      {/* Action Confirmation Modals */}
      <PayrollActionModal
        action={actionModal}
        monthLabel={periodData?.monthLabel ?? ''}
        issues={issues}
        onClose={() => setActionModal(null)}
        onConfirmAction={handleConfirmAction}
      />
    </div>
  );
}
