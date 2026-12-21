import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileX2,
  Search,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AttendanceLogDetailModal } from '../components/attendance/AttendanceLogDetailModal';
import { AttendanceSidebar } from '../components/attendance/AttendanceSidebar';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { DEPARTMENT_OPTIONS } from '../data/employeesMock';
import { attendanceService } from '../services/attendanceService';
import type {
  AttendanceLogRecord,
  AttendanceLogStats,
  AttendanceLogStatus,
} from '../types/attendance';
import type { AsyncStatus } from '../types/common';
import type { PortalRole } from '../types/auth';
import { canAdjustAttendance, canExportAttendance } from '../types/auth';

function getLogStatusClass(status: AttendanceLogStatus): string {
  switch (status) {
    case 'on_time':
      return 'font-medium text-[#15803d]';
    case 'late':
      return 'font-medium text-[#b45309]';
    case 'error':
      return 'font-medium text-[#dc5252]';
    case 'leave':
      return 'font-medium text-[#7c3aed]';
  }
}

interface AttendanceLogsPageProps {
  currentRole?: PortalRole;
}

export function AttendanceLogsPage({ currentRole = 'HR' }: AttendanceLogsPageProps) {
  const canAdjust = canAdjustAttendance(currentRole);
  const canExport = canExportAttendance(currentRole);
  const [logs, setLogs] = useState<AttendanceLogRecord[]>([]);
  const [stats, setStats] = useState<AttendanceLogStats>({
    total: 0,
    onTime: 0,
    errors: 0,
  });

  const [onlyErrors, setOnlyErrors] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [department, setDepartment] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<AttendanceLogStatus | 'all'>('all');

  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');
  const [selectedLog, setSelectedLog] = useState<AttendanceLogRecord | null>(null);

  const loadLogs = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const res = await attendanceService.getAttendanceLogs({
        onlyErrors,
        search,
        department,
        status: statusFilter,
      });
      setLogs(res.items);
      setStats(res.stats);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Không thể tải dữ liệu chấm công.',
      );
    }
  }, [onlyErrors, search, department, statusFilter]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleAdjustLog = async (
    logId: string,
    checkIn: string,
    checkOut: string,
    note: string,
  ) => {
    const updated = await attendanceService.adjustAttendanceLog(
      logId,
      checkIn,
      checkOut,
      note,
    );
    setToastMessage(`Đã cập nhật chấm công cho ${updated.employeeName}.`);
    await loadLogs();
  };

  return (
    <div className="flex flex-col lg:flex-row">
      <AttendanceSidebar />

      <div className="flex flex-1 flex-col gap-5 px-4 py-6 sm:px-8 lg:py-7">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-bold leading-tight text-[#243447]">
              Dữ liệu chấm công
            </h1>
            <p className="mt-1 text-[14px] text-[#526478]">
              Theo dõi lịch sử chấm công của nhân viên
            </p>
          </div>
          {canExport ? (
            <button
              type="button"
              onClick={() => setToastMessage('Đã xuất dữ liệu chấm công ngày 04/12/2026.')}
              className="h-[40px] cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
            >
              Xuất file
            </button>
          ) : null}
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

        {/* Các thẻ thống kê chấm công */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex h-[120px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <ClipboardList className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
            <p className="text-[32px] font-bold leading-none text-[#247b95]">
              {String(stats.total).padStart(2, '0')}
            </p>
            <p className="text-[13px] text-[#526478]">Bản ghi chấm công</p>
          </div>

          <div className="flex h-[120px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <CheckCircle2 className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
            <p className="text-[32px] font-bold leading-none text-[#15803d]">
              {String(stats.onTime).padStart(2, '0')}
            </p>
            <p className="text-[13px] text-[#15803d]">Đúng giờ</p>
          </div>

          <div className="flex h-[120px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <FileX2 className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
            <p className="text-[32px] font-bold leading-none text-[#dc5252]">
              {String(stats.errors).padStart(2, '0')}
            </p>
            <p className="text-[13px] text-[#dc5252]">Công lỗi</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-8 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setOnlyErrors(false)}
            className={`cursor-pointer border-b-2 pb-2.5 text-[14px] transition-colors ${
              !onlyErrors
                ? 'border-[#247b95] font-semibold text-[#247b95]'
                : 'border-transparent text-[#526478] hover:text-[#243447]'
            }`}
          >
            Tất cả
          </button>
          <button
            type="button"
            onClick={() => setOnlyErrors(true)}
            className={`cursor-pointer border-b-2 pb-2.5 text-[14px] transition-colors ${
              onlyErrors
                ? 'border-[#247b95] font-semibold text-[#247b95]'
                : 'border-transparent text-[#526478] hover:text-[#243447]'
            }`}
          >
            Công lỗi
          </button>
        </div>

        {/* Filter Row */}
        <div className="flex flex-wrap items-center gap-3">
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

          <div className="flex h-[40px] items-center rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] text-[#243447]">
            04/12/2026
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

          <div className="relative">
            <select
              aria-label="Lọc theo trạng thái"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as AttendanceLogStatus | 'all')
              }
              className="h-[40px] w-[170px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="on_time">Đúng giờ</option>
              <option value="late">Đi muộn</option>
              <option value="error">Công lỗi</option>
              <option value="leave">Nghỉ phép</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>
        </div>

        {/* Table */}
        {status === 'loading' ? (
          <LoadingState variant="page" label="Đang tải dữ liệu chấm công..." />
        ) : status === 'error' ? (
          <ErrorState
            title="Không thể tải dữ liệu chấm công"
            message={errorMessage}
            onRetry={loadLogs}
          />
        ) : logs.length === 0 ? (
          <div className="rounded-[12px] bg-white p-6">
            <EmptyState
              title={onlyErrors ? 'Không có bản ghi công lỗi' : 'Không có dữ liệu chấm công'}
              description={
                onlyErrors
                  ? 'Tất cả bản ghi công lỗi đã được xử lý.'
                  : 'Không tìm thấy bản ghi chấm công phù hợp.'
              }
            />
          </div>
        ) : (
          <div className="rounded-[12px] bg-white p-5 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] border-collapse text-left">
                <thead>
                  <tr className="bg-[#f3f6f9] text-[13px] font-semibold text-[#526478]">
                    <th className="rounded-l-md px-4 py-3">Nhân viên</th>
                    <th className="px-4 py-3">Mã NV</th>
                    <th className="px-4 py-3">Ngày</th>
                    <th className="px-4 py-3">Giờ vào</th>
                    <th className="px-4 py-3">Giờ ra</th>
                    <th className="px-4 py-3">Giờ công</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="rounded-r-md px-4 py-3 text-right">
                      <span className="sr-only">Chi tiết</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[14px] text-[#243447]">
                  {logs.map((log) => (
                    <tr key={log.id} className="h-[54px] hover:bg-[#f5f7fa]/70">
                      <td className="px-4 font-medium">{log.employeeName}</td>
                      <td className="px-4 text-[#526478]">{log.employeeCode}</td>
                      <td className="px-4">{log.date}</td>
                      <td className="px-4">{log.checkIn}</td>
                      <td className="px-4">{log.checkOut}</td>
                      <td className="px-4">{log.workHours}</td>
                      <td className="px-4">
                        <span className={getLogStatusClass(log.status)}>
                          {log.statusLabel}
                        </span>
                      </td>
                      <td className="px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="cursor-pointer font-medium text-[#247b95] hover:underline"
                        >
                          Chi tiết
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between pt-2 text-[13px] text-[#526478]">
              <p>
                Hiển thị {logs.length}/{logs.length} bản ghi chấm công
              </p>
              <div className="flex items-center gap-3">
                <ChevronLeft className="h-4 w-4 opacity-40" />
                <span className="font-medium text-[#243447]">1 / 1</span>
                <ChevronRight className="h-4 w-4 opacity-40" />
              </div>
            </div>
          </div>
        )}
      </div>

      <AttendanceLogDetailModal
        isOpen={selectedLog !== null}
        log={selectedLog}
        onClose={() => setSelectedLog(null)}
        canAdjust={canAdjust}
        onAdjust={handleAdjustLog}
      />
    </div>
  );
}
