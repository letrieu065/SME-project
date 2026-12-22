import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lock,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AttendanceSidebar } from '../components/attendance/AttendanceSidebar';
import { AuditPreviewModal } from '../components/attendance/AuditPreviewModal';
import { TimesheetCellModal } from '../components/attendance/TimesheetModals';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { DEPARTMENT_OPTIONS } from '../data/employeesMock';
import { attendanceService } from '../services/attendanceService';
import type {
  EmployeeTimesheetRow,
  TimesheetCellStatus,
  TimesheetData,
  TimesheetDayCell,
} from '../types/attendance';
import type { AsyncStatus } from '../types/common';
import type { PortalRole } from '../types/auth';
import { canAdjustAttendance, canExportAttendance, canFreezeAttendance } from '../types/auth';
import { getCurrentPeriodKey } from '../utils/period';

function shiftPeriod(periodKey: string, offset: number): string {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(periodKey);
  if (!match) return getCurrentPeriodKey();
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1 + offset, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function getDaysInPeriod(periodKey: string): number {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(periodKey);
  if (!match) return 31;
  return new Date(Number(match[1]), Number(match[2]), 0).getDate();
}

function formatPeriodLabel(periodKey: string): string {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(periodKey);
  return match ? `Tháng ${Number(match[2])}/${match[1]}` : 'Kỳ công không xác định';
}

function getCellBadgeClasses(status: TimesheetCellStatus): string {
  switch (status) {
    case 'full':
      return 'bg-[#dcfce7] text-[#15803d]';
    case 'late':
      return 'bg-[#fef3c7] text-[#b45309]';
    case 'error':
      return 'bg-[#fee2e2] text-[#dc5252]';
    case 'leave':
      return 'bg-[#ede9fe] text-[#7c3aed]';
    case 'empty':
      return 'bg-[#f1f5f9] text-[#8590a4]';
  }
}

interface TimesheetPageProps {
  currentRole?: PortalRole;
}

export function TimesheetPage({ currentRole = 'HR' }: TimesheetPageProps) {
  const canAdjust = canAdjustAttendance(currentRole);
  const canExport = canExportAttendance(currentRole);
  const canFreeze = canFreezeAttendance(currentRole);
  const navigate = useNavigate();
  const [isCreatingPeriod, setIsCreatingPeriod] = useState(false);

  const [data, setData] = useState<TimesheetData | null>(null);
  const [periodKey, setPeriodKey] = useState<string>(() => getCurrentPeriodKey());
  const [viewMode, setViewMode] = useState<'days' | 'hours'>('days');
  const [department, setDepartment] = useState<string>('all');

  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  const [cellModal, setCellModal] = useState<{
    isOpen: boolean;
    row: EmployeeTimesheetRow | null;
    cell: TimesheetDayCell | null;
  }>({ isOpen: false, row: null, cell: null });
  const [isLockModalOpen, setIsLockModalOpen] = useState<boolean>(false);

  const loadTimesheet = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    setData(null);
    try {
      const res = await attendanceService.getTimesheet(periodKey, department);
      setData(res);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tải bảng công.',
      );
    }
  }, [department, periodKey]);

  useEffect(() => {
    void loadTimesheet();
  }, [loadTimesheet]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleAdjustCell = async (
    employeeId: string,
    day: number,
    checkIn: string,
    checkOut: string,
    recordId?: string,
  ) => {
    const updated = await attendanceService.adjustTimesheetCell(
      employeeId,
      day,
      checkIn,
      checkOut,
      recordId,
      periodKey,
    );
    setData(updated);
    setToastMessage(`Đã cập nhật công ngày ${String(day).padStart(2, '0')} trong ${formatPeriodLabel(periodKey)}.`);
  };

  const handleConfirmLock = async (force: boolean) => {
    const locked = await attendanceService.lockTimesheet({ force }, periodKey);
    setData(locked);
    setToastMessage(`Đã đóng băng kỳ công ${locked.monthLabel}.`);
  };

  return (
    <div className="flex flex-col lg:flex-row">
      <AttendanceSidebar />

      <div className="flex min-w-0 flex-1 flex-col gap-5 px-4 py-6 sm:px-8 lg:py-7">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-[28px] font-bold leading-tight text-[#243447]">
                Bảng công
              </h1>
              {data?.isLocked ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcfce7] px-3 py-1 text-[12px] font-semibold text-[#15803d]">
                  <Lock className="h-3.5 w-3.5" />
                  <span>Đã khóa</span>
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-[14px] text-[#526478]">
              Tổng hợp công {data?.monthLabel ?? formatPeriodLabel(periodKey)}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isCreatingPeriod}
              onClick={async () => {
                setIsCreatingPeriod(true);
                try {
                  const [namStr, thangStr] = periodKey.split('-');
                  const res = await attendanceService.createAttendancePeriod({
                    thang: Number(thangStr),
                    nam: Number(namStr),
                  });
                  setToastMessage(res.message);
                } catch (err) {
                  setToastMessage(
                    err instanceof Error ? err.message : 'Không thể khởi tạo kỳ công.',
                  );
                } finally {
                  setIsCreatingPeriod(false);
                }
              }}
              className="h-[40px] cursor-pointer rounded-[8px] border border-[#247b95] bg-white px-4 text-[14px] font-medium text-[#247b95] hover:bg-[#f0f9fc] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isCreatingPeriod ? 'Đang khởi tạo...' : 'Khởi tạo kỳ công'}
            </button>

            {canExport ? (
              <button
                type="button"
                onClick={async () => {
                  const [namStr, thangStr] = periodKey.split('-');
                  const thang = Number(thangStr);
                  const nam = Number(namStr);
                  try {
                    await attendanceService.exportTimesheetExcel(thang, nam);
                    setToastMessage(`Đã xuất bảng công tháng ${thang}/${nam}.`);
                  } catch (err) {
                    setToastMessage(
                      err instanceof Error ? err.message : 'Không thể xuất file Excel bảng công.',
                    );
                  }
                }}
                className="h-[40px] cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
              >
                Xuất file
              </button>
            ) : null}

            {canFreeze ? (
              <button
                type="button"
                disabled={!data || data.rows.length === 0 || data.isLocked}
                onClick={() => setIsLockModalOpen(true)}
                className="h-[40px] cursor-pointer rounded-[8px] bg-[#247b95] px-4 text-[14px] font-medium text-white hover:bg-[#1e687f] disabled:cursor-not-allowed disabled:bg-[#aab8c6]"
              >
                {data?.isLocked ? 'Kỳ công đã đóng băng' : 'Đóng băng kỳ công'}
              </button>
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

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Tháng trước"
              onClick={() => setPeriodKey((current) => shiftPeriod(current, -1))}
              className="flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-[8px] border border-[#dce3ea] bg-white text-[#526478] hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 text-[14px] font-semibold text-[#243447]">
              {data?.monthLabel ?? formatPeriodLabel(periodKey)}
            </span>
            <button
              type="button"
              aria-label="Tháng sau"
              onClick={() => setPeriodKey((current) => shiftPeriod(current, 1))}
              className="flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-[8px] border border-[#dce3ea] bg-white text-[#526478] hover:bg-slate-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPeriodKey(getCurrentPeriodKey())}
            className="cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-3.5 py-2 text-[14px] text-[#243447] hover:bg-slate-50"
          >
            Tháng này
          </button>

          {/* Days vs Hours Switch */}
          <div className="flex items-center gap-6 border-b border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('days')}
              className={`cursor-pointer border-b-2 pb-1.5 text-[14px] transition-colors ${
                viewMode === 'days'
                  ? 'border-[#247b95] font-semibold text-[#247b95]'
                  : 'border-transparent text-[#526478] hover:text-[#243447]'
              }`}
            >
              Ngày công
            </button>
            <button
              type="button"
              onClick={() => setViewMode('hours')}
              className={`cursor-pointer border-b-2 pb-1.5 text-[14px] transition-colors ${
                viewMode === 'hours'
                  ? 'border-[#247b95] font-semibold text-[#247b95]'
                  : 'border-transparent text-[#526478] hover:text-[#243447]'
              }`}
            >
              Giờ công
            </button>
          </div>

          <div className="relative">
            <select
              aria-label="Lọc theo phòng ban"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="h-[38px] w-[170px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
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
        </div>

        {/* Timesheet Grid */}
        {status === 'loading' ? (
          <LoadingState variant="page" label="Đang tải bảng công..." />
        ) : status === 'error' ? (
          <ErrorState
            title="Không thể tải bảng công"
            message={errorMessage}
            onRetry={loadTimesheet}
          />
        ) : !data || data.rows.length === 0 ? (
          <div className="rounded-[12px] bg-white p-6">
            <EmptyState
              title="Chưa có dữ liệu bảng công"
              description="Không có nhân viên nào thuộc phòng ban đã chọn."
            />
          </div>
        ) : (
          <div className="rounded-[12px] bg-white p-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[12px] font-semibold text-[#526478]">
                    <th className="sticky left-0 z-10 min-w-[140px] bg-white px-3 py-3">
                      Nhân viên
                    </th>
                    {Array.from({ length: data.daysInMonth ?? getDaysInPeriod(periodKey) }, (_, index) => index + 1).map((day) => (
                      <th key={day} className="min-w-[42px] px-1 py-3 text-center">
                        {String(day).padStart(2, '0')}
                      </th>
                    ))}
                    <th className="sticky right-[60px] z-10 min-w-[84px] bg-white px-3 py-3 text-right">
                      {viewMode === 'days' ? 'Tổng công' : 'Tổng giờ'}
                    </th>
                    <th className="sticky right-0 z-10 min-w-[60px] bg-white px-3 py-3 text-right">
                      OT
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {data.rows.map((row) => (
                    <tr key={row.employeeId} className="h-[52px]">
                      <td className="sticky left-0 z-10 bg-white px-3 font-medium text-[#243447]">
                        {row.employeeName}
                      </td>
                      {Array.from({ length: data.daysInMonth ?? getDaysInPeriod(periodKey) }, (_, index) => index + 1).map((day) => {
                        const cell = row.days[day] ?? {
                          day,
                          status: 'empty' as const,
                          daySymbol: '—',
                          hoursText: '—',
                          checkIn: '—',
                          checkOut: '—',
                        };
                        const label =
                          viewMode === 'days' ? cell.daySymbol : cell.hoursText;
                        return (
                          <td key={day} className="px-1 py-1.5 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                setCellModal({ isOpen: true, row, cell })
                              }
                              className={`inline-flex h-8 w-9 cursor-pointer items-center justify-center rounded-[6px] text-[12px] font-semibold transition-opacity hover:opacity-80 ${getCellBadgeClasses(
                                cell.status,
                              )}`}
                            >
                              {label}
                            </button>
                          </td>
                        );
                      })}
                      <td className="sticky right-[60px] z-10 bg-white px-3 text-right font-semibold text-[#243447]">
                        {viewMode === 'days' ? row.totalDays : row.totalHoursLabel}
                      </td>
                      <td className="sticky right-0 z-10 bg-white px-3 text-right text-[#526478]">
                        {row.otLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Legend */}
            <div className="mt-4 flex flex-wrap items-center gap-6 px-2 pt-2 text-[12px] text-[#526478]">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#dcfce7] text-[11px] font-semibold text-[#15803d]">
                  {viewMode === 'days' ? '1' : '8h'}
                </span>
                <span>{viewMode === 'days' ? 'Ngày công' : 'Giờ làm thực tế'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-7 items-center justify-center rounded bg-[#fef3c7] text-[11px] font-semibold text-[#b45309]">
                  {viewMode === 'days' ? 'L' : '7.75'}
                </span>
                <span>Đi muộn / về sớm</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#fee2e2] text-[11px] font-semibold text-[#dc5252]">
                  X
                </span>
                <span>Công lỗi</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#ede9fe] text-[11px] font-semibold text-[#7c3aed]">
                  P
                </span>
                <span>Nghỉ phép</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#f1f5f9] text-[11px] font-semibold text-[#8590a4]">
                  —
                </span>
                <span>Chưa có dữ liệu</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <TimesheetCellModal
        isOpen={cellModal.isOpen}
        row={cellModal.row}
        cell={cellModal.cell}
        isLocked={data?.isLocked ?? false}
        canAdjust={canAdjust}
        onClose={() => setCellModal({ isOpen: false, row: null, cell: null })}
        onAdjust={handleAdjustCell}
      />

      <AuditPreviewModal
        isOpen={isLockModalOpen}
        periodKey={periodKey}
        monthLabel={data?.monthLabel ?? formatPeriodLabel(periodKey)}
        department={department}
        defaultHasTimesheetErrors={(data?.unresolvedErrorCount ?? 0) > 0}
        onClose={() => setIsLockModalOpen(false)}
        onGoFixErrors={() => navigate('/attendance/logs')}
        onConfirmLock={handleConfirmLock}
      />
    </div>
  );
}
