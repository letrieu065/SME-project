import { useCallback, useEffect, useState } from 'react';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { employeePortalService } from '../../services/employeePortalService';
import type { AsyncStatus } from '../../types/common';
import type { PersonalPayslipItem } from '../../types/employeePortal';
import type { PayrollPeriodOption } from '../../types/payroll';

function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')} đ`;
}

export function EmployeePayslipPage() {
  const [periodKey, setPeriodKey] = useState<string>('');
  const [periodOptions, setPeriodOptions] = useState<PayrollPeriodOption[]>([]);
  const [payslip, setPayslip] = useState<PersonalPayslipItem | null>(null);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const loadPayslip = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const options = await employeePortalService.getMyPayrollPeriods();
      setPeriodOptions(options);
      const selectedPeriodKey = options.some((option) => option.key === periodKey)
        ? periodKey
        : options[0]?.key ?? '';
      if (!selectedPeriodKey) {
        throw new Error('Chưa có kỳ lương nào trong hệ thống.');
      }
      if (selectedPeriodKey !== periodKey) {
        setPeriodKey(selectedPeriodKey);
        return;
      }

      const data = await employeePortalService.getMyPayslip(selectedPeriodKey);
      setPayslip(data);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tải phiếu lương.',
      );
    }
  }, [periodKey]);

  useEffect(() => {
    void loadPayslip();
  }, [loadPayslip]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[28px] font-bold text-[#243447]">Phiếu lương</h1>
        <p className="mt-1 text-[14px] text-[#526478]">
          Xem phiếu lương đã phát hành của bạn
        </p>
      </div>

      {/* Bộ chọn kỳ lương */}
      <div className="flex items-center justify-between gap-4">
        <select
          aria-label="Chọn kỳ phiếu lương"
          value={periodKey}
          onChange={(event) => setPeriodKey(event.target.value)}
          disabled={periodOptions.length === 0}
          className="h-9 min-w-[180px] cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-3 text-[13px] font-medium text-[#243447] focus:border-[#49a5c1] focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100"
        >
          {periodOptions.map((option) => (
            <option key={option.key} value={option.key}>
              {option.label}{option.payrollStatus === 'published' ? ' · Đã phát hành' : ' · Chưa phát hành'}
            </option>
          ))}
        </select>
      </div>

      {status === 'loading' ? (
        <LoadingState variant="page" label="Đang tải phiếu lương..." />
      ) : status === 'error' || !payslip ? (
        <ErrorState
          title="Không thể tải phiếu lương"
          message={errorMessage}
          onRetry={loadPayslip}
        />
      ) : !payslip.isPublished ? (
        <div className="rounded-[12px] bg-white p-8 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
          <EmptyState
            title={`Chưa có phiếu lương ${payslip.monthLabel}`}
            description="Kỳ lương này chưa được kế toán chốt và phát hành phiếu lương."
            action={
              <button
                type="button"
                onClick={() => {
                  const firstPublished = periodOptions.find(
                    (option) => option.payrollStatus === 'published',
                  );
                  if (firstPublished) setPeriodKey(firstPublished.key);
                }}
                className="cursor-pointer rounded-lg bg-[#247b95] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e687f]"
              >
                Xem kỳ đã phát hành
              </button>
            }
          />
        </div>
      ) : (
        <div className="rounded-[12px] bg-white p-6 text-[14px] shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[18px] font-bold uppercase text-[#243447]">
              PHIẾU LƯƠNG · {payslip.monthLabel.toUpperCase()}
            </h2>
            <span className="rounded-full bg-[#e6f3f7] px-3 py-1 text-[12px] font-medium text-[#247b95]">
              Đã phát hành
            </span>
          </div>

          <div className="mt-5 max-w-[420px] space-y-2.5">
            <div className="flex justify-between">
              <span className="text-[#526478]">Nhân viên</span>
              <span className="font-medium text-[#243447]">
                {payslip.employeeName} · {payslip.employeeCode}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#526478]">Phòng ban</span>
              <span>{payslip.department}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#526478]">Công chuẩn / tính lương</span>
              <span>{payslip.workDaysLabel}</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* THU NHẬP */}
            <div className="space-y-3">
              <p className="text-[13px] font-bold uppercase tracking-wide text-[#243447]">
                THU NHẬP
              </p>
              <div className="flex justify-between">
                <span className="text-[#526478]">Lương thời gian</span>
                <span>{formatVnd(payslip.baseSalary)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#526478]">Phụ cấp</span>
                <span>{formatVnd(payslip.allowance)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#526478]">Lương làm thêm</span>
                <span>{formatVnd(payslip.overtimePay)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#526478]">Thu nhập bổ sung</span>
                <span>{formatVnd(payslip.bonusIncome)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 font-semibold">
                <span>Tổng thu nhập</span>
                <span>{formatVnd(payslip.grossIncome)}</span>
              </div>
            </div>

            {/* KHẤU TRỪ */}
            <div className="space-y-3">
              <p className="text-[13px] font-bold uppercase tracking-wide text-[#243447]">
                KHẤU TRỪ
              </p>
              <div className="flex justify-between">
                <span className="text-[#526478]">Bảo hiểm</span>
                <span>{formatVnd(payslip.insurance)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#526478]">Thuế TNCN</span>
                <span>{formatVnd(payslip.tax)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#526478]">Đối trừ tạm ứng</span>
                <span>{formatVnd(payslip.advanceDeduction)}</span>
              </div>
            </div>
          </div>

          {/* Highlight Net Box */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-[#e6f3f7] px-6 py-4">
            <span className="text-[14px] font-bold uppercase text-[#247b95]">
              LƯƠNG THỰC NHẬN
            </span>
            <span className="text-[24px] font-bold text-[#247b95]">
              {formatVnd(payslip.netSalary)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
