import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AttendanceSidebar } from '../components/attendance/AttendanceSidebar';
import {
  AssignShiftModal,
  CreateShiftModal,
} from '../components/attendance/ShiftModals';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { WEEK_DAYS } from '../data/attendanceMock';
import { DEPARTMENT_OPTIONS } from '../data/employeesMock';
import { attendanceService } from '../services/attendanceService';
import type { EmployeeWeeklySchedule, ShiftTemplate } from '../types/attendance';
import type { AsyncStatus } from '../types/common';

export function WorkSchedulePage() {
  const [schedules, setSchedules] = useState<EmployeeWeeklySchedule[]>([]);
  const [templates, setTemplates] = useState<ShiftTemplate[]>([]);
  const [department, setDepartment] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [weekOffset, setWeekOffset] = useState<number>(0);

  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  const [isCreateShiftOpen, setIsCreateShiftOpen] = useState<boolean>(false);
  const [assignState, setAssignState] = useState<{
    isOpen: boolean;
    employeeId?: string;
    dayKey?: string;
  }>({ isOpen: false });

  const loadSchedule = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const res = await attendanceService.getWeeklySchedule({
        department,
        search,
      });
      setSchedules(res.schedules);
      setTemplates(res.templates);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Không thể tải lịch làm việc tuần.',
      );
    }
  }, [department, search]);

  useEffect(() => {
    void loadSchedule();
  }, [loadSchedule]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleCreateTemplate = async (payload: {
    code: string;
    name: string;
    startTime: string;
    endTime: string;
  }) => {
    const created = await attendanceService.createShiftTemplate(payload);
    setToastMessage(`Đã tạo mẫu ca "${created.code} - ${created.name}".`);
    await loadSchedule();
  };

  const handleAssignShift = async (
    employeeId: string,
    dayKey: string,
    shiftCode: string | 'remove',
  ) => {
    await attendanceService.assignShift(employeeId, dayKey, shiftCode);
    setToastMessage(
      shiftCode === 'remove'
        ? 'Đã xóa phân ca cho ngày đã chọn.'
        : `Đã cập nhật phân ca (${shiftCode}).`,
    );
    await loadSchedule();
  };

  const handleExportCsv = () => {
    if (schedules.length === 0) return;
    const header = ['Mã NV', 'Nhân viên', 'Phòng ban', ...WEEK_DAYS.map((d) => d.label)];
    const rows = schedules.map((row) => [
      row.employeeCode,
      row.employeeName,
      row.department,
      ...WEEK_DAYS.map((d) => {
        const cell = row.cells[d.key];
        if (!cell || cell.type === 'empty') return 'Chưa phân ca';
        if (cell.type === 'leave') return 'Nghỉ phép';
        return `${cell.shiftCode ?? ''} (${cell.timeRange ?? ''})`;
      }),
    ]);
    const csv =
      '\uFEFF' +
      [header, ...rows]
        .map((cols) =>
          cols.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','),
        )
        .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lich-lam-viec-tuan.csv';
    a.click();
    URL.revokeObjectURL(url);
    setToastMessage('Đã xuất lịch làm việc tuần ra file CSV.');
  };

  const displayWeekNumber = 49 + weekOffset;

  return (
    <div className="flex flex-col lg:flex-row">
      <AttendanceSidebar />

      <div className="flex flex-1 flex-col gap-5 px-4 py-6 sm:px-8 lg:py-7">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-bold leading-tight text-[#243447]">
              Lịch làm việc
            </h1>
            <p className="mt-1 text-[14px] text-[#526478]">
              Tuần {displayWeekNumber} · 30/11 – 06/12/2026 · {schedules.length} nhân viên
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={schedules.length === 0}
              className="h-[40px] cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] hover:bg-slate-50 disabled:opacity-50"
            >
              Xuất file
            </button>
            <button
              type="button"
              onClick={() => setIsCreateShiftOpen(true)}
              className="inline-flex h-[40px] cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" />
              <span>Tạo ca</span>
            </button>
            <button
              type="button"
              onClick={() => setAssignState({ isOpen: true })}
              className="inline-flex h-[40px] cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#247b95] px-4 text-[14px] font-medium text-white hover:bg-[#1e687f]"
            >
              <Plus className="h-4 w-4" />
              <span>Phân ca</span>
            </button>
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
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setWeekOffset((w) => w - 1)}
              aria-label="Tuần trước"
              className="flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-[8px] border border-[#dce3ea] bg-white text-[#526478] hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 text-[14px] font-semibold text-[#243447]">
              Tuần {displayWeekNumber} · 2026
            </span>
            <button
              type="button"
              onClick={() => setWeekOffset((w) => w + 1)}
              aria-label="Tuần sau"
              className="flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-[8px] border border-[#dce3ea] bg-white text-[#526478] hover:bg-slate-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setWeekOffset(0)}
            className="h-[38px] cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-3.5 text-[14px] text-[#243447] hover:bg-slate-50"
          >
            Tuần này
          </button>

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

          <div className="flex h-[38px] w-full items-center rounded-[8px] border border-[#dce3ea] bg-white px-3 sm:w-[270px]">
            <Search className="mr-2 h-4 w-4 shrink-0 text-[#526478]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên, mã NV..."
              className="w-full bg-transparent text-[14px] text-[#243447] placeholder:text-[#64748b] focus:outline-none"
            />
          </div>
        </div>

        {/* Weekly Matrix */}
        {status === 'loading' ? (
          <LoadingState variant="page" label="Đang tải lịch làm việc..." />
        ) : status === 'error' ? (
          <ErrorState
            title="Không thể tải lịch làm việc"
            message={errorMessage}
            onRetry={loadSchedule}
          />
        ) : schedules.length === 0 ? (
          <div className="rounded-[12px] bg-white p-6">
            <EmptyState
              title="Không có nhân viên phù hợp"
              description="Thử thay đổi bộ lọc phòng ban hoặc từ khóa tìm kiếm."
            />
          </div>
        ) : (
          <div className="rounded-[12px] bg-white p-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[13px] font-medium text-[#526478]">
                    <th className="w-[150px] px-3 py-3 text-left">Nhân viên</th>
                    {WEEK_DAYS.map((day) => (
                      <th
                        key={day.key}
                        className={`px-2 py-3 text-center ${
                          day.key.startsWith('2026-12-06')
                            ? 'text-[#dc5252]'
                            : 'text-[#526478]'
                        }`}
                      >
                        {day.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {schedules.map((row) => (
                    <tr key={row.employeeId}>
                      <td className="px-3 py-3 align-middle">
                        <p className="text-[14px] font-semibold text-[#243447]">
                          {row.employeeName}
                        </p>
                        <p className="text-[12px] text-[#526478]">
                          {row.employeeCode}
                        </p>
                      </td>
                      {WEEK_DAYS.map((day) => {
                        const cell = row.cells[day.key];
                        return (
                          <td key={day.key} className="p-1.5 align-middle">
                            {cell?.type === 'shift' ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setAssignState({
                                    isOpen: true,
                                    employeeId: row.employeeId,
                                    dayKey: day.key,
                                  })
                                }
                                className="flex h-[54px] w-full cursor-pointer flex-col items-center justify-center rounded-[8px] bg-[#e0f2f7] px-2 transition-colors hover:bg-[#cceaf2]"
                              >
                                <span className="text-[13px] font-semibold text-[#247b95]">
                                  {cell.shiftCode}
                                </span>
                                <span className="text-[11px] text-[#247b95]">
                                  {cell.timeRange}
                                </span>
                              </button>
                            ) : cell?.type === 'leave' ? (
                              <div className="flex h-[54px] w-full flex-col items-center justify-center rounded-[8px] bg-[#ede9fe] px-2">
                                <span className="text-[12px] font-semibold text-[#7c3aed]">
                                  Nghỉ phép
                                </span>
                                <span className="text-[11px] text-[#7c3aed]">
                                  {cell.label ?? 'Nghỉ'}
                                </span>
                              </div>
                            ) : (
                              <button
                                type="button"
                                aria-label={`Phân ca cho ${row.employeeName} ngày ${day.label}`}
                                onClick={() =>
                                  setAssignState({
                                    isOpen: true,
                                    employeeId: row.employeeId,
                                    dayKey: day.key,
                                  })
                                }
                                className="flex h-[54px] w-full cursor-pointer items-center justify-center rounded-[8px] bg-[#f8fafc] text-[#8590a4] transition-colors hover:bg-[#e6f3f7] hover:text-[#247b95]"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Legend */}
            <div className="mt-4 flex flex-wrap items-center gap-6 px-2 pt-2 text-[12px] text-[#526478]">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-[#bfe4ee]" />
                <span>Đã phân ca</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-[#ddd6fe]" />
                <span>Nghỉ phép</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-[#e2e8f0]" />
                <span>Chưa phân ca</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateShiftModal
        isOpen={isCreateShiftOpen}
        onClose={() => setIsCreateShiftOpen(false)}
        onCreate={handleCreateTemplate}
      />

      <AssignShiftModal
        isOpen={assignState.isOpen}
        schedules={schedules}
        templates={templates}
        presetEmployeeId={assignState.employeeId}
        presetDayKey={assignState.dayKey}
        onClose={() => setAssignState({ isOpen: false })}
        onAssign={handleAssignShift}
      />
    </div>
  );
}
