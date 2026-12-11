import { ChevronDown } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { PayrollSidebar } from '../components/payroll/PayrollSidebar';
import { payrollService } from '../services/payrollService';
import type { AsyncStatus } from '../types/common';
import type {
  PayrollHistoryEntry,
  PayrollPeriodStatus,
} from '../types/payroll';

export function PayrollHistoryPage() {
  const [year, setYear] = useState<number>(2026);
  const [statusFilter, setStatusFilter] = useState<PayrollPeriodStatus | 'all'>('all');
  const [entries, setEntries] = useState<PayrollHistoryEntry[]>([]);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const loadHistory = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const data = await payrollService.getPayrollHistory(year, statusFilter);
      setEntries(data);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Không thể tải lịch sử bảng lương.',
      );
    }
  }, [year, statusFilter]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  return (
    <div className="flex flex-col lg:flex-row">
      <PayrollSidebar />

      <div className="flex flex-1 flex-col gap-5 px-4 py-6 sm:px-8 lg:py-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-bold leading-tight text-[#243447]">
              Lịch sử bảng lương
            </h1>
            <p className="mt-1 text-[14px] text-[#526478]">Các kỳ lương đã tính</p>
          </div>
          <Link
            to="/payroll"
            className="inline-flex h-[40px] items-center rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
          >
            Quay lại
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <select
              aria-label="Chọn năm"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="h-[40px] w-[140px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              <option value={2026}>Năm 2026</option>
              <option value={2025}>Năm 2025</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>

          <div className="relative">
            <select
              aria-label="Lọc theo trạng thái"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as PayrollPeriodStatus | 'all')
              }
              className="h-[40px] w-[180px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="pending_approval">Chờ duyệt</option>
              <option value="locked">Đã khóa</option>
              <option value="published">Đã phát hành</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>
        </div>

        {/* History List */}
        {status === 'loading' ? (
          <LoadingState variant="page" label="Đang tải lịch sử bảng lương..." />
        ) : status === 'error' ? (
          <ErrorState
            title="Không thể tải lịch sử bảng lương"
            message={errorMessage}
            onRetry={loadHistory}
          />
        ) : entries.length === 0 ? (
          <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <EmptyState
              title="Chưa có kỳ lương đã tính"
              description="Chưa có kỳ lương nào khớp với năm và trạng thái đã chọn."
            />
          </div>
        ) : (
          <div className="rounded-[12px] bg-white p-5 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <table className="w-full border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-slate-100 text-[13px] font-semibold text-[#526478]">
                  <th className="py-3 pr-4">Kỳ lương</th>
                  <th className="px-4 py-3">Nhân viên</th>
                  <th className="px-4 py-3">Tổng thực nhận</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="py-3 pl-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[#243447]">
                {entries.map((entry) => (
                  <tr key={entry.periodKey} className="h-[52px]">
                    <td className="py-3 pr-4 font-semibold">{entry.monthLabel}</td>
                    <td className="px-4">{entry.employeeCount} nhân viên</td>
                    <td className="px-4 font-semibold text-[#15803d]">
                      {entry.totalNetSalary.toLocaleString('vi-VN')} đ
                    </td>
                    <td className="px-4 text-[#247b95]">{entry.statusLabel}</td>
                    <td className="py-3 pl-4 text-right">
                      <Link
                        to="/payroll"
                        className="font-medium text-[#247b95] hover:underline"
                      >
                        Mở bảng lương
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
