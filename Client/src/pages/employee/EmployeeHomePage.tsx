import { Calendar, CheckCircle2, FileText } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { GpsCheckModal } from '../../components/employee-portal/GpsCheckModal';
import { employeePortalService } from '../../services/employeePortalService';
import type { AsyncStatus } from '../../types/common';
import type {
  EmployeePortalOverview,
  GpsCheckPayload,
  ShiftWorkState,
} from '../../types/employeePortal';

function getShiftBadge(state: ShiftWorkState): { label: string; cls: string } {
  switch (state) {
    case 'not_checked_in':
      return { label: 'Chưa vào ca', cls: 'bg-[#e6f3f7] text-[#247b95]' };
    case 'working':
      return { label: 'Đang làm việc', cls: 'bg-[#dcfce7] text-[#15803d]' };
    case 'completed':
      return { label: 'Đã hoàn thành', cls: 'bg-[#f1f5f9] text-[#526478]' };
  }
}

export function EmployeeHomePage() {
  const [overview, setOverview] = useState<EmployeePortalOverview | null>(null);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');
  const [gpsMode, setGpsMode] = useState<'check_in' | 'check_out' | null>(null);

  const loadOverview = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const data = await employeePortalService.getOverview();
      setOverview(data);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tải trang chủ nhân viên.',
      );
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleGpsConfirm = async (payload: GpsCheckPayload) => {
    if (!overview) return;
    if (gpsMode === 'check_in') {
      const nextShift = await employeePortalService.checkIn(payload);
      setOverview({ ...overview, todayShift: nextShift });
      setToastMessage(`Đã ghi nhận giờ vào ca lúc ${nextShift.checkInTime ?? ''}.`);
    } else {
      const nextShift = await employeePortalService.checkOut(payload);
      setOverview({
        ...overview,
        todayShift: nextShift,
        completedWorkDays: overview.completedWorkDays + 1,
      });
      setToastMessage(`Đã ghi nhận giờ ra ca lúc ${nextShift.checkOutTime ?? ''}.`);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[28px] font-bold leading-tight text-[#243447]">
          Trang chủ
        </h1>
        <p className="mt-1 text-[14px] text-[#526478]">
          Không gian làm việc cá nhân · {overview?.employeeName ?? 'User 1'}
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
        <LoadingState variant="page" label="Đang tải không gian làm việc..." />
      ) : status === 'error' ? (
        <ErrorState
          title="Không thể tải dữ liệu trang chủ"
          message={errorMessage}
          onRetry={loadOverview}
        />
      ) : !overview ? (
        <div className="rounded-[12px] bg-white p-6">
          <EmptyState title="Chưa có dữ liệu" />
        </div>
      ) : (
        <>
          {/* Top 2 Cards: Today Shift + Profile Summary */}
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Today Shift Card */}
            <section className="flex flex-col gap-4 rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)] lg:col-span-8">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[18px] font-semibold text-[#243447]">
                  {overview.todayShift.shiftName}
                </h2>
                <span
                  className={`rounded-full px-3 py-1 text-[12px] font-medium ${
                    getShiftBadge(overview.todayShift.state).cls
                  }`}
                >
                  {getShiftBadge(overview.todayShift.state).label}
                </span>
              </div>

              <p className="text-[14px] text-[#526478]">
                {overview.todayShift.dateLabel} &nbsp;·&nbsp;{' '}
                {overview.todayShift.locationName}
              </p>

              <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-3">
                <div>
                  <p className="text-[13px] text-[#526478]">Giờ vào</p>
                  <p className="mt-1 text-[24px] font-bold text-[#243447]">
                    {overview.todayShift.checkInTime ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[13px] text-[#526478]">Giờ ra</p>
                  <p className="mt-1 text-[24px] font-bold text-[#243447]">
                    {overview.todayShift.checkOutTime ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[13px] text-[#526478]">Thời gian ca</p>
                  <p className="mt-1 text-[22px] font-bold text-[#243447]">
                    {overview.todayShift.timeRange}
                  </p>
                </div>
              </div>

              <div className="pt-1">
                {overview.todayShift.state === 'not_checked_in' ? (
                  <button
                    type="button"
                    onClick={() => setGpsMode('check_in')}
                    className="h-[40px] cursor-pointer rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e687f]"
                  >
                    Vào ca
                  </button>
                ) : overview.todayShift.state === 'working' ? (
                  <button
                    type="button"
                    onClick={() => setGpsMode('check_out')}
                    className="h-[40px] cursor-pointer rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e687f]"
                  >
                    Ra ca
                  </button>
                ) : (
                  <span className="inline-flex h-[40px] items-center rounded-[8px] bg-[#f1f5f9] px-4 text-[13px] font-medium text-[#526478]">
                    Đã hoàn thành ca làm việc hôm nay
                  </span>
                )}
              </div>
            </section>

            {/* Profile Summary Card */}
            <section className="flex flex-col items-start gap-3 rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)] lg:col-span-4">
              <h2 className="text-[18px] font-bold text-[#243447]">
                {overview.employeeName}
              </h2>
              <p className="text-[14px] text-[#526478]">
                {overview.employeeCode} &nbsp;·&nbsp; {overview.department}
              </p>
              <span className="rounded-full bg-[#e6f3f7] px-3 py-1 text-[12px] font-medium text-[#247b95]">
                {overview.employmentStatusLabel}
              </span>
              <Link
                to="/employee/profile"
                className="mt-1 inline-flex h-[40px] items-center rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
              >
                Xem hồ sơ
              </Link>
            </section>
          </div>

          {/* 3 Stat Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex h-[126px] flex-col justify-between rounded-[12px] bg-white px-6 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
              <CheckCircle2 className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
              <p className="text-[32px] font-bold leading-none text-[#247b95]">
                {String(overview.completedWorkDays).padStart(2, '0')}
              </p>
              <p className="text-[13px] text-[#526478]">Công đã tổng hợp</p>
            </div>

            <div className="flex h-[126px] flex-col justify-between rounded-[12px] bg-white px-6 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
              <Calendar className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
              <p className="text-[32px] font-bold leading-none text-[#247b95]">
                {overview.remainingLeaveDays} ngày
              </p>
              <p className="text-[13px] text-[#526478]">Phép năm còn lại</p>
            </div>

            <div className="flex h-[126px] flex-col justify-between rounded-[12px] bg-white px-6 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
              <FileText className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
              <p className="text-[32px] font-bold leading-none text-[#247b95]">
                {String(overview.pendingRequestsCount).padStart(2, '0')}
              </p>
              <p className="text-[13px] text-[#526478]">Yêu cầu chờ duyệt</p>
            </div>
          </div>

          {/* Quick Access */}
          <div className="pt-1">
            <h2 className="mb-3 text-[16px] font-bold text-[#243447]">
              Truy cập nhanh
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Link
                to="/employee/attendance/schedule"
                className="flex flex-col gap-2 rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)] transition-colors hover:bg-[#e6faff]/40"
              >
                <Calendar className="h-5 w-5 text-[#526478]" />
                <p className="mt-1 text-[16px] font-semibold text-[#243447]">
                  Lịch làm việc
                </p>
                <p className="text-[13px] text-[#526478]">
                  Theo dõi ca làm được phân
                </p>
              </Link>

              <Link
                to="/employee/requests"
                className="flex flex-col gap-2 rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)] transition-colors hover:bg-[#e6faff]/40"
              >
                <FileText className="h-5 w-5 text-[#526478]" />
                <p className="mt-1 text-[16px] font-semibold text-[#243447]">
                  Yêu cầu của tôi
                </p>
                <p className="text-[13px] text-[#526478]">
                  Gửi và theo dõi đơn
                </p>
              </Link>

              <Link
                to="/employee/payslips"
                className="flex flex-col gap-2 rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)] transition-colors hover:bg-[#e6faff]/40"
              >
                <FileText className="h-5 w-5 text-[#526478]" />
                <p className="mt-1 text-[16px] font-semibold text-[#243447]">
                  Phiếu lương
                </p>
                <p className="text-[13px] text-[#526478]">
                  Xem thu nhập đã phát hành
                </p>
              </Link>
            </div>
          </div>

          <GpsCheckModal
            isOpen={gpsMode !== null}
            mode={gpsMode ?? 'check_in'}
            shift={overview.todayShift}
            onClose={() => setGpsMode(null)}
            onConfirm={handleGpsConfirm}
          />
        </>
      )}
    </div>
  );
}
