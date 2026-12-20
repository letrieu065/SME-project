import { Calendar, CheckCircle2, Clock } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { Modal } from '../../components/common/Modal';
import { GpsCheckModal } from '../../components/employee-portal/GpsCheckModal';
import { employeePortalService } from '../../services/employeePortalService';
import type { AttendanceLogRecord, TimesheetDayCell } from '../../types/attendance';
import type { AsyncStatus } from '../../types/common';
import type {
  EmployeePortalOverview,
  GpsCheckPayload,
  PersonalScheduleData,
  PersonalTimesheetData,
  ShiftWorkState,
} from '../../types/employeePortal';

interface EmployeeAttendancePageProps {
  view: 'clock' | 'schedule' | 'history' | 'timesheet';
}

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

export function EmployeeAttendancePage({ view }: EmployeeAttendancePageProps) {
  const [overview, setOverview] = useState<EmployeePortalOverview | null>(null);
  const [schedule, setSchedule] = useState<PersonalScheduleData | null>(null);
  const [logs, setLogs] = useState<AttendanceLogRecord[]>([]);
  const [timesheet, setTimesheet] = useState<PersonalTimesheetData | null>(null);

  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');
  const [gpsMode, setGpsMode] = useState<'check_in' | 'check_out' | null>(null);
  const [selectedDayCell, setSelectedDayCell] = useState<TimesheetDayCell | null>(
    null,
  );

  const loadData = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      if (view === 'clock') {
        const data = await employeePortalService.getOverview();
        setOverview(data);
      } else if (view === 'schedule') {
        const data = await employeePortalService.getMySchedule();
        setSchedule(data);
      } else if (view === 'history') {
        const data = await employeePortalService.getMyAttendanceLogs();
        setLogs(data);
      } else {
        const data = await employeePortalService.getMyTimesheet();
        setTimesheet(data);
      }
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tải dữ liệu chấm công.',
      );
    }
  }, [view]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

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
      setToastMessage(`Đã vào ca lúc ${nextShift.checkInTime ?? ''}.`);
    } else {
      const nextShift = await employeePortalService.checkOut(payload);
      setOverview({ ...overview, todayShift: nextShift });
      setToastMessage(`Đã ra ca lúc ${nextShift.checkOutTime ?? ''}.`);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {toastMessage ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[10px] border border-[#49a5c1]/30 bg-[#e6faff] px-4 py-2.5 text-[14px] font-medium text-[#247b95]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      ) : null}

      {view === 'clock' ? (
        <>
          <div>
            <h1 className="text-[28px] font-bold text-[#243447]">Chấm công</h1>
            <p className="mt-1 text-[14px] text-[#526478]">
              Ghi nhận thời gian làm việc cá nhân
            </p>
          </div>

          {status === 'loading' ? (
            <LoadingState variant="page" label="Đang tải ca làm việc hôm nay..." />
          ) : status === 'error' || !overview ? (
            <ErrorState
              title="Không thể tải thông tin chấm công"
              message={errorMessage}
              onRetry={loadData}
            />
          ) : (
            <div className="flex max-w-[760px] flex-col gap-4">
              <div className="flex flex-col gap-4 rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                <div className="flex items-center justify-between">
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
                  {overview.todayShift.dateLabel} · {overview.todayShift.locationName}
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                  {overview.todayShift.attendanceStatus === 'SAI_VI_TRI' ? (
                    <p className="mb-3 rounded-[8px] bg-red-50 px-3 py-2 text-[13px] font-medium text-red-700">
                      Bản ghi có sai vị trí GPS và đang chờ HR rà soát.
                    </p>
                  ) : null}
                  {overview.todayShift.state === 'not_checked_in' ? (
                    <button
                      type="button"
                      onClick={() => setGpsMode('check_in')}
                      className="h-[40px] cursor-pointer rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f]"
                    >
                      Vào ca
                    </button>
                  ) : overview.todayShift.state === 'working' ? (
                    <button
                      type="button"
                      onClick={() => setGpsMode('check_out')}
                      className="h-[40px] cursor-pointer rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f]"
                    >
                      Ra ca
                    </button>
                  ) : (
                    <span className="text-[13px] font-medium text-[#15803d]">
                      Bạn đã hoàn thành chấm công hôm nay.
                    </span>
                  )}
                </div>
              </div>

              <div>
                <Link
                  to="/employee/attendance/history"
                  className="inline-flex h-[40px] items-center rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
                >
                  Xem lịch sử chấm công
                </Link>
              </div>

              <GpsCheckModal
                isOpen={gpsMode !== null}
                mode={gpsMode ?? 'check_in'}
                shift={overview.todayShift}
                onClose={() => setGpsMode(null)}
                onConfirm={handleGpsConfirm}
              />
            </div>
          )}
        </>
      ) : null}

      {view === 'schedule' ? (
        <>
          <div>
            <h1 className="text-[28px] font-bold text-[#243447]">Lịch làm việc</h1>
            <p className="mt-1 text-[14px] text-[#526478]">
              {schedule?.weekLabel ?? 'Lịch phân ca cá nhân theo tuần'}
            </p>
          </div>

          {status === 'loading' ? (
            <LoadingState variant="page" label="Đang tải lịch làm việc..." />
          ) : status === 'error' || !schedule ? (
            <ErrorState
              title="Không thể tải lịch làm việc"
              message={errorMessage}
              onRetry={loadData}
            />
          ) : (
            <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
                {schedule.weekDays.map((day) => {
                  const cell = schedule.assignments[day.key];
                  return (
                    <div
                      key={day.key}
                      className="flex flex-col gap-2 rounded-[10px] border border-slate-100 p-3.5"
                    >
                      <p
                        className={`text-[13px] font-semibold ${
                          day.key.startsWith('2026-12-06')
                            ? 'text-[#dc5252]'
                            : 'text-[#526478]'
                        }`}
                      >
                        {day.label}
                      </p>
                      {cell?.type === 'shift' ? (
                        <div className="rounded-[8px] bg-[#e0f2f7] p-3 text-center">
                          <p className="text-[14px] font-bold text-[#247b95]">
                            {cell.shiftCode}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[#247b95]">
                            {cell.timeRange}
                          </p>
                        </div>
                      ) : (
                        <div className="rounded-[8px] bg-[#f8fafc] p-3 text-center text-[13px] text-[#8590a4]">
                          Nghỉ cuối tuần
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      ) : null}

      {view === 'history' ? (
        <>
          <div>
            <h1 className="text-[28px] font-bold text-[#243447]">
              Lịch sử chấm công
            </h1>
            <p className="mt-1 text-[14px] text-[#526478]">
              Theo dõi thời gian vào/ra ca của bạn
            </p>
          </div>

          {status === 'loading' ? (
            <LoadingState variant="page" label="Đang tải lịch sử chấm công..." />
          ) : status === 'error' ? (
            <ErrorState
              title="Không thể tải lịch sử chấm công"
              message={errorMessage}
              onRetry={loadData}
            />
          ) : logs.length === 0 ? (
            <div className="rounded-[12px] bg-white p-6">
              <EmptyState
                title="Chưa có dữ liệu chấm công"
                description="Bạn chưa có lượt chấm công nào được ghi nhận."
              />
            </div>
          ) : (
            <div className="rounded-[12px] bg-white p-5 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="bg-[#f3f6f9] text-[13px] font-semibold text-[#526478]">
                      <th className="rounded-l-md px-4 py-3">Ngày</th>
                      <th className="px-4 py-3">Ca làm</th>
                      <th className="px-4 py-3">Giờ vào</th>
                      <th className="px-4 py-3">Giờ ra</th>
                      <th className="px-4 py-3">Giờ công</th>
                      <th className="rounded-r-md px-4 py-3">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {logs.map((log) => (
                      <tr key={log.id} className="h-[52px]">
                        <td className="px-4 font-medium">{log.date}</td>
                        <td className="px-4">{log.shiftCode}</td>
                        <td className="px-4">{log.checkIn}</td>
                        <td className="px-4">{log.checkOut}</td>
                        <td className="px-4">{log.workHours}</td>
                        <td className="px-4 font-medium text-[#15803d]">
                          {log.statusLabel}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : null}

      {view === 'timesheet' ? (
        <>
          <div>
            <h1 className="text-[28px] font-bold text-[#243447]">
              Bảng công cá nhân
            </h1>
            <p className="mt-1 text-[14px] text-[#526478]">
              {timesheet
                ? `${timesheet.monthLabel} · ${timesheet.statusLabel}`
                : 'Tháng 12/2026'}
            </p>
          </div>

          {status === 'loading' ? (
            <LoadingState variant="page" label="Đang tải bảng công cá nhân..." />
          ) : status === 'error' || !timesheet ? (
            <ErrorState
              title="Không thể tải bảng công cá nhân"
              message={errorMessage}
              onRetry={loadData}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex h-[126px] flex-col justify-between rounded-[12px] bg-white px-6 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                  <CheckCircle2 className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
                  <p className="text-[32px] font-bold leading-none text-[#247b95]">
                    {String(timesheet.totalDays).padStart(2, '0')}
                  </p>
                  <p className="text-[13px] text-[#526478]">Công đã tổng hợp</p>
                </div>
                <div className="flex h-[126px] flex-col justify-between rounded-[12px] bg-white px-6 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                  <Clock className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
                  <p className="text-[32px] font-bold leading-none text-[#247b95]">
                    {timesheet.totalHoursLabel}
                  </p>
                  <p className="text-[13px] text-[#526478]">Giờ công thực tế</p>
                </div>
                <div className="flex h-[126px] flex-col justify-between rounded-[12px] bg-white px-6 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                  <Calendar className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
                  <p className="text-[32px] font-bold leading-none text-[#247b95]">
                    {timesheet.approvedOtLabel}
                  </p>
                  <p className="text-[13px] text-[#526478]">Làm thêm đã duyệt</p>
                </div>
              </div>

              <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                <h2 className="mb-4 text-[16px] font-semibold text-[#243447]">
                  Ngày công trong tháng
                </h2>

                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-7">
                  {timesheet.days.map((cell) => {
                    const hasWork = cell.status === 'full';
                    return (
                      <button
                        key={cell.day}
                        type="button"
                        onClick={() => setSelectedDayCell(cell)}
                        className={`flex h-[62px] cursor-pointer flex-col justify-between rounded-[8px] px-3 py-2 text-left transition-opacity hover:opacity-85 ${
                          hasWork
                            ? 'bg-[#dcfce7]/75 text-[#15803d]'
                            : 'bg-[#f4f6f9] text-[#526478]'
                        }`}
                      >
                        <span className="text-[12px]">
                          {String(cell.day).padStart(2, '0')}
                        </span>
                        <span className="text-[14px] font-bold">
                          {cell.daySymbol}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-4 text-[12px] text-[#526478]">
                  1: Có công &nbsp;·&nbsp; —: Chưa có dữ liệu
                </p>
              </div>

              <div>
                <Link
                  to="/employee/attendance/history"
                  className="inline-flex h-[40px] items-center rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
                >
                  Xem lịch sử chấm công
                </Link>
              </div>

              <Modal
                isOpen={selectedDayCell !== null}
                onClose={() => setSelectedDayCell(null)}
                title={
                  selectedDayCell
                    ? `Chi tiết ngày công ${String(selectedDayCell.day).padStart(2, '0')}/12/2026`
                    : ''
                }
                maxWidthClass="max-w-[440px]"
                footer={
                  <button
                    type="button"
                    onClick={() => setSelectedDayCell(null)}
                    className="h-9 cursor-pointer rounded-[8px] bg-[#247b95] px-4 text-[13px] font-semibold text-white"
                  >
                    Đóng
                  </button>
                }
              >
                {selectedDayCell ? (
                  <div className="grid grid-cols-2 gap-3 rounded-[10px] bg-[#f5f7fa] p-4 text-[14px]">
                    <div>
                      <p className="text-[12px] text-[#526478]">Ký hiệu công</p>
                      <p className="font-semibold text-[#243447]">
                        {selectedDayCell.daySymbol}
                      </p>
                    </div>
                    <div>
                      <p className="text-[12px] text-[#526478]">Giờ công</p>
                      <p className="font-semibold text-[#247b95]">
                        {selectedDayCell.hoursText}
                      </p>
                    </div>
                    <div>
                      <p className="text-[12px] text-[#526478]">Giờ vào</p>
                      <p>{selectedDayCell.checkIn}</p>
                    </div>
                    <div>
                      <p className="text-[12px] text-[#526478]">Giờ ra</p>
                      <p>{selectedDayCell.checkOut}</p>
                    </div>
                  </div>
                ) : null}
              </Modal>
            </>
          )}
        </>
      ) : null}
    </div>
  );
}
