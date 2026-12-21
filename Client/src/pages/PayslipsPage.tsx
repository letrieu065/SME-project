import { CheckCircle2, ChevronDown, Printer } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { PayrollSidebar } from '../components/payroll/PayrollSidebar';
import { PAYROLL_PERIOD_OPTIONS } from '../data/payrollMock';
import { payrollService } from '../services/payrollService';
import { apiClient, isMockMode } from '../services/apiClient';
import type { AsyncStatus } from '../types/common';
import type { PayrollPeriodData } from '../types/payroll';
import { getCurrentPeriodKey } from '../utils/period';
import { canExportPayroll, type PortalRole } from '../types/auth';

function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')} đ`;
}

interface PayslipsPageProps {
  currentRole?: PortalRole;
}

export function PayslipsPage({ currentRole = 'HR' }: PayslipsPageProps) {
  const canExport = canExportPayroll(currentRole);
  const [periodKey, setPeriodKey] = useState<string>(() => getCurrentPeriodKey());
  const [periodData, setPeriodData] = useState<PayrollPeriodData | null>(null);
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  const loadPayslips = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const data = await payrollService.getPayrollPeriod(periodKey);
      setPeriodData(data);
      setSelectedEmpId((prev) => {
        if (prev && data.rows.some((r) => r.employeeId === prev)) return prev;
        return data.rows[0]?.employeeId ?? null;
      });
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tải phiếu lương.',
      );
    }
  }, [periodKey]);

  useEffect(() => {
    void loadPayslips();
  }, [loadPayslips]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const rows = periodData?.rows ?? [];
  const selectedRow =
    rows.find((r) => r.employeeId === selectedEmpId) ?? null;

  return (
    <div className="flex flex-col lg:flex-row">
      <PayrollSidebar />

      <div className="flex flex-1 flex-col gap-5 px-4 py-6 sm:px-8 lg:py-7">
        <div>
          <h1 className="text-[28px] font-bold leading-tight text-[#243447]">
            Phiếu lương
          </h1>
          <p className="mt-1 text-[14px] text-[#526478]">
            Xem phiếu lương theo từng nhân viên
          </p>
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

        {status === 'loading' ? (
          <LoadingState variant="page" label="Đang tải phiếu lương..." />
        ) : status === 'error' ? (
          <ErrorState
            title="Không thể tải phiếu lương"
            message={errorMessage}
            onRetry={loadPayslips}
          />
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Left Employee Selector */}
            <div className="flex flex-col gap-3 rounded-[12px] bg-white p-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)] lg:col-span-4">
              <div className="relative">
                <select
                  aria-label="Chọn kỳ phiếu lương"
                  value={periodKey}
                  onChange={(e) => setPeriodKey(e.target.value)}
                  className="h-[40px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
                >
                  {PAYROLL_PERIOD_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
              </div>

              <p className="text-[12px] text-[#526478]">
                {rows.length} nhân viên
              </p>

              {rows.length === 0 ? (
                <EmptyState
                  compact
                  title="Chưa có dữ liệu"
                  description="Kỳ lương này chưa được tính."
                />
              ) : (
                <div className="flex flex-col gap-2">
                  {rows.map((row) => {
                    const active = row.employeeId === selectedEmpId;
                    return (
                      <button
                        key={row.employeeId}
                        type="button"
                        onClick={() => setSelectedEmpId(row.employeeId)}
                        className={`flex w-full cursor-pointer flex-col rounded-[8px] border px-3.5 py-3 text-left transition-colors ${
                          active
                            ? 'border-[#49a5c1] bg-[#e6f7fb]'
                            : 'border-slate-100 bg-white hover:bg-[#f5f7fa]'
                        }`}
                      >
                        <span className="text-[14px] font-semibold text-[#243447]">
                          {row.employeeName}
                        </span>
                        <span className="mt-0.5 text-[12px] text-[#526478]">
                          {row.employeeCode} · {row.department}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Payslip Card */}
            <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)] lg:col-span-8">
              {!selectedRow || !periodData ? (
                <EmptyState
                  title="Chưa có dữ liệu phiếu lương"
                  description="Vui lòng tính và phát hành bảng lương để xem phiếu lương chi tiết."
                />
              ) : (
                <div className="flex flex-col gap-5 text-[14px]">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="text-[20px] font-bold uppercase text-[#243447]">
                        PHIẾU LƯƠNG · {periodData.monthLabel.toUpperCase()}
                      </h2>
                      <p
                        className={`mt-1 text-[13px] font-semibold ${
                          periodData.status === 'published'
                            ? 'text-[#15803d]'
                            : 'text-[#b45309]'
                        }`}
                      >
                        {periodData.status === 'published'
                          ? 'Đã phát hành'
                          : `${periodData.statusLabel} (chưa phát hành chính thức)`}
                      </p>
                    </div>

                    {canExport ? (
                      <button
                        type="button"
                        onClick={async () => {
                        if (isMockMode) {
                          setToastMessage(
                            `Đang chuẩn bị xuất PDF phiếu lương cho ${selectedRow.employeeName}.`,
                          );
                          return;
                        }
                        try {
                          await apiClient.downloadBlob(
                            `/exports/payslip-pdf/${encodeURIComponent(selectedRow.employeeCode)}?kiLuong=${encodeURIComponent(periodKey)}`,
                            `phieu-luong-${selectedRow.employeeCode}-${periodKey}.pdf`,
                          );
                          setToastMessage(`Đã tải xuống PDF phiếu lương cho ${selectedRow.employeeName}.`);
                        } catch (err) {
                          setToastMessage(
                            err instanceof Error ? err.message : 'Không thể xuất PDF phiếu lương.',
                          );
                        }
                        }}
                        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[13px] font-medium text-[#243447] hover:bg-slate-50"
                      >
                        <Printer className="h-4 w-4 text-[#526478]" />
                        <span>Xuất PDF</span>
                      </button>
                    ) : null}
                  </div>

                  {/* Info */}
                  <div className="space-y-2 border-b border-slate-100 pb-4">
                    <div className="flex justify-between">
                      <span className="text-[#526478]">Nhân viên</span>
                      <span className="font-medium text-[#243447]">
                        {selectedRow.employeeName} · {selectedRow.employeeCode}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#526478]">Phòng ban</span>
                      <span className="text-[#243447]">{selectedRow.department}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#526478]">Công chuẩn / Công tính lương</span>
                      <span className="text-[#243447]">{selectedRow.workDaysLabel}</span>
                    </div>
                  </div>

                  {/* Income */}
                  <div className="space-y-2 border-b border-slate-100 pb-4">
                    <p className="text-[12px] font-bold uppercase tracking-wide text-[#526478]">
                      THU NHẬP
                    </p>
                    <div className="flex justify-between">
                      <span className="text-[#526478]">Lương thời gian</span>
                      <span>{formatVnd(selectedRow.baseSalary)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#526478]">Phụ cấp</span>
                      <span>{formatVnd(selectedRow.allowance)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#526478]">Lương làm thêm</span>
                      <span>{formatVnd(selectedRow.overtimePay)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#526478]">Khoản thu nhập bổ sung</span>
                      <span className="font-medium text-[#15803d]">
                        {formatVnd(selectedRow.adjustmentTotal)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1 font-semibold">
                      <span>Tổng thu nhập</span>
                      <span>{formatVnd(selectedRow.grossIncome)}</span>
                    </div>
                  </div>

                  {/* Deductions */}
                  <div className="space-y-2">
                    <p className="text-[12px] font-bold uppercase tracking-wide text-[#526478]">
                      KHẤU TRỪ
                    </p>
                    <div className="flex justify-between">
                      <span className="text-[#526478]">Bảo hiểm</span>
                      <span>{formatVnd(selectedRow.insurance)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#526478]">Thuế TNCN</span>
                      <span>{formatVnd(selectedRow.tax)}</span>
                    </div>
                  </div>

                  {/* Net Salary */}
                  <div className="rounded-[10px] bg-[#dcfce7]/70 p-4">
                    <p className="text-[12px] font-bold uppercase tracking-wide text-[#15803d]">
                      LƯƠNG THỰC NHẬN
                    </p>
                    <p className="mt-1.5 text-[28px] font-bold text-[#15803d]">
                      {formatVnd(selectedRow.netSalary)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
