import {
  MOCK_ATTENDANCE_LOGS,
  MOCK_TIMESHEET_DATA,
} from '../data/attendanceMock';
import type {
  AttendanceLogRecord,
  AttendanceLogStats,
  AttendanceLogStatus,
  EmployeeTimesheetRow,
  TimesheetData,
} from '../types/attendance';
import type { ApiResponse } from '../types/common';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';
import { getCurrentPeriodKey } from '../utils/period';

let logStore: AttendanceLogRecord[] = structuredClone(MOCK_ATTENDANCE_LOGS);
let timesheetStore: TimesheetData = structuredClone(MOCK_TIMESHEET_DATA);

function parsePeriodKey(periodKey: string): { thang: number; nam: number } {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(periodKey.trim());
  if (!match) {
    throw new ApiClientError('Kỳ công không hợp lệ. Định dạng yêu cầu là YYYY-MM.', 400, 'INVALID_PERIOD');
  }
  return { nam: Number(match[1]), thang: Number(match[2]) };
}

function getMonthLabel(periodKey: string): string {
  const { thang, nam } = parsePeriodKey(periodKey);
  return `Tháng ${thang}/${nam}`;
}

function countUnresolvedErrors(rows: EmployeeTimesheetRow[]): number {
  let count = 0;
  for (const row of rows) {
    for (const cell of Object.values(row.days)) {
      if (cell.status === 'error') {
        count += 1;
      }
    }
  }
  return count;
}

function getDayFromDateLabel(date: string): number | null {
  const normalized = date.trim();
  const dayMonthYear = normalized.match(/^(\d{1,2})[/-]\d{1,2}[/-]\d{4}$/);
  const isoDate = normalized.match(/^\d{4}-\d{2}-(\d{2})$/);
  const day = Number(dayMonthYear?.[1] ?? isoDate?.[1]);
  return Number.isInteger(day) && day >= 1 && day <= 31 ? day : null;
}

function parseHoursToMinutes(value: string | undefined): number | null {
  if (!value || value === '—' || value === 'X') return null;
  const normalized = value.trim();
  const hoursMinutes = normalized.match(/^(\d+)h\s*(\d{1,2})?$/i);
  if (hoursMinutes) {
    return Number(hoursMinutes[1]) * 60 + Number(hoursMinutes[2] ?? 0);
  }
  const decimalHours = Number(normalized);
  return Number.isFinite(decimalHours) && decimalHours >= 0
    ? Math.round(decimalHours * 60)
    : null;
}

function formatMinutesAsHours(totalMinutes: number): string {
  const safeMinutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;
  return minutes === 0 ? `${hours}h` : `${hours}h${String(minutes).padStart(2, '0')}`;
}

function updateTotalHoursLabel(
  currentLabel: string,
  previousCell: { hoursText: string } | undefined,
  nextCell: { hoursText: string },
): string {
  const currentMinutes = parseHoursToMinutes(currentLabel);
  const previousMinutes = parseHoursToMinutes(previousCell?.hoursText);
  const nextMinutes = parseHoursToMinutes(nextCell.hoursText);
  if (currentMinutes === null || nextMinutes === null) return currentLabel;
  return formatMinutesAsHours(currentMinutes - (previousMinutes ?? 0) + nextMinutes);
}

function calcDurationText(checkIn: string, checkOut: string): {
  hoursLabel: string;
  shortHours: string;
  isLate: boolean;
} {
  const [inH, inM] = checkIn.split(':').map(Number);
  const [outH, outM] = checkOut.split(':').map(Number);
  if (
    Number.isNaN(inH) ||
    Number.isNaN(inM) ||
    Number.isNaN(outH) ||
    Number.isNaN(outM)
  ) {
    return { hoursLabel: '8h 00', shortHours: '8h', isLate: false };
  }
  const totalMinutes = Math.max(0, outH * 60 + outM - (inH * 60 + inM) - 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const isLate = inH > 8 || (inH === 8 && inM > 5);
  return {
    hoursLabel: `${h}h ${String(m).padStart(2, '0')}`,
    shortHours: m === 0 ? `${h}h` : (totalMinutes / 60).toFixed(2),
    isLate,
  };
}

export const attendanceService = {
  async getAttendanceLogs(filters: {
    onlyErrors: boolean;
    search: string;
    department: string;
    status: AttendanceLogStatus | 'all';
  }): Promise<{ items: AttendanceLogRecord[]; stats: AttendanceLogStats }> {
    if (isMockMode) {
      const search = filters.search.trim().toLowerCase();
      const items = logStore.filter((item) => {
        if (filters.onlyErrors && item.status !== 'error') return false;
        if (filters.department !== 'all' && item.department !== filters.department) {
          return false;
        }
        if (filters.status !== 'all' && item.status !== filters.status) {
          return false;
        }
        if (search) {
          return (
            item.employeeName.toLowerCase().includes(search) ||
            item.employeeCode.toLowerCase().includes(search)
          );
        }
        return true;
      });

      const stats: AttendanceLogStats = {
        total: logStore.length,
        onTime: logStore.filter((l) => l.status === 'on_time').length,
        errors: logStore.filter((l) => l.status === 'error').length,
      };
      return mockDelay({ items, stats }, 240);
    }

    const now = new Date();
    const params = new URLSearchParams({
      thang: String(now.getMonth() + 1),
      nam: String(now.getFullYear()),
      search: filters.search,
      department: filters.department,
      status: filters.status,
      onlyErrors: String(filters.onlyErrors),
    });
    const res = await apiClient.get<
      ApiResponse<{ items: AttendanceLogRecord[]; stats: AttendanceLogStats }>
    >(`/attendance/logs?${params.toString()}`);
    return res.data;
  },

  async adjustAttendanceLog(
    logId: string,
    checkIn: string,
    checkOut: string,
    note: string,
  ): Promise<AttendanceLogRecord> {
    if (isMockMode) {
      const target = logStore.find((l) => l.id === logId);
      if (!target) {
        throw new ApiClientError('Không tìm thấy bản ghi chấm công.', 404, 'NOT_FOUND');
      }
      const { hoursLabel, shortHours, isLate } = calcDurationText(checkIn, checkOut);
      const day = getDayFromDateLabel(target.date);
      if (day === null) {
        throw new ApiClientError('Ngày bản ghi chấm công không hợp lệ.', 422, 'INVALID_ATTENDANCE_DATE');
      }
      const updated: AttendanceLogRecord = {
        ...target,
        checkIn,
        checkOut,
        workHours: hoursLabel,
        status: isLate ? 'late' : 'on_time',
        statusLabel: isLate ? 'Đi muộn' : 'Đúng giờ',
        note: note.trim() || 'Đã điều chỉnh giờ công.',
      };
      logStore = logStore.map((l) => (l.id === logId ? updated : l));

      timesheetStore = {
        ...timesheetStore,
        rows: timesheetStore.rows.map((row) => {
          if (row.employeeId !== target.employeeId) return row;
          const previousCell = row.days[day];
          const nextDays = {
            ...row.days,
            [day]: {
              day,
              status: isLate ? ('late' as const) : ('full' as const),
              daySymbol: isLate ? 'L' : '1',
              hoursText: shortHours,
              checkIn,
              checkOut,
            },
          };
          return {
            ...row,
            days: nextDays,
            totalDays:
              previousCell?.status === 'error' || previousCell?.status === 'empty'
                ? row.totalDays + 1
                : row.totalDays,
            totalHoursLabel: updateTotalHoursLabel(row.totalHoursLabel, previousCell, nextDays[day]),
          };
        }),
      };
      timesheetStore.unresolvedErrorCount = countUnresolvedErrors(timesheetStore.rows);

      return mockDelay(updated, 280);
    }

    const res = await apiClient.patch<
      ApiResponse<AttendanceLogRecord>,
      { checkIn: string; checkOut: string; note: string }
    >(`/attendance/logs/${encodeURIComponent(logId)}`, { checkIn, checkOut, note });
    return res.data;
  },

  async getTimesheet(periodKey: string = getCurrentPeriodKey(), department: string = 'all'): Promise<TimesheetData> {
    const { thang, nam } = parsePeriodKey(periodKey);
    if (isMockMode) {
      const isDemoPeriod = periodKey === '2026-12';
      const rows =
        !isDemoPeriod
          ? []
          : department === 'all'
          ? timesheetStore.rows
          : timesheetStore.rows.filter((r) => r.department === department);
      return mockDelay(
        {
          ...timesheetStore,
          monthLabel: getMonthLabel(periodKey),
          daysInMonth: new Date(nam, thang, 0).getDate(),
          unresolvedErrorCount: countUnresolvedErrors(rows),
          rows,
        },
        240,
      );
    }

    const params = new URLSearchParams({
      thang: String(thang),
      nam: String(nam),
      department,
    });
    const res = await apiClient.get<ApiResponse<TimesheetData>>(
      `/attendance/timesheet?${params.toString()}`,
    );
    return res.data;
  },

  async adjustTimesheetCell(
    employeeId: string,
    day: number,
    checkIn: string,
    checkOut: string,
    recordId?: string,
    periodKey: string = getCurrentPeriodKey(),
  ): Promise<TimesheetData> {
    if (isMockMode) {
      if (timesheetStore.isLocked) {
        throw new ApiClientError('Bảng công đã khóa, không thể chỉnh sửa.', 400);
      }
      const { shortHours, isLate } = calcDurationText(checkIn, checkOut);
      timesheetStore = {
        ...timesheetStore,
        rows: timesheetStore.rows.map((row) => {
          if (row.employeeId !== employeeId) return row;
          const prevStatus = row.days[day]?.status;
          const nextDays = {
            ...row.days,
            [day]: {
              day,
              status: isLate ? ('late' as const) : ('full' as const),
              daySymbol: isLate ? 'L' : '1',
              hoursText: shortHours,
              checkIn,
              checkOut,
            },
          };
          return {
            ...row,
            days: nextDays,
            totalDays:
              prevStatus === 'error' || prevStatus === 'empty'
                ? row.totalDays + 1
                : row.totalDays,
            totalHoursLabel: updateTotalHoursLabel(row.totalHoursLabel, row.days[day], nextDays[day]),
          };
        }),
      };
      timesheetStore.unresolvedErrorCount = countUnresolvedErrors(timesheetStore.rows);

      logStore = logStore.map((l) =>
        l.employeeId === employeeId && getDayFromDateLabel(l.date) === day
          ? {
              ...l,
              checkIn,
              checkOut,
              status: isLate ? 'late' : 'on_time',
              statusLabel: isLate ? 'Đi muộn' : 'Đúng giờ',
            }
          : l,
      );

      return mockDelay(timesheetStore, 260);
    }

    if (!recordId) {
      throw new ApiClientError('Không tìm thấy mã bản ghi chấm công để chỉnh sửa.', 400, 'MISSING_ATTENDANCE_ID');
    }
    await apiClient.patch<ApiResponse<AttendanceLogRecord>, { checkIn: string; checkOut: string; note: string }>(
      `/attendance/logs/${encodeURIComponent(recordId)}`,
      { checkIn, checkOut, note: `HR điều chỉnh ngày ${day} của nhân viên ${employeeId}.` },
    );
    return this.getTimesheet(periodKey, 'all');
  },

  async lockTimesheet(
    options?: { force?: boolean },
    periodKey: string = getCurrentPeriodKey(),
  ): Promise<TimesheetData> {
    const { thang, nam } = parsePeriodKey(periodKey);
    if (isMockMode) {
      const errors = countUnresolvedErrors(timesheetStore.rows);
      if (errors > 0 && !options?.force) {
        throw new ApiClientError(
          `Còn ${errors} bản ghi công lỗi chưa được xử lý.`,
          400,
          'UNRESOLVED_ATTENDANCE_ERRORS',
        );
      }
      timesheetStore = {
        ...timesheetStore,
        monthLabel: getMonthLabel(periodKey),
        daysInMonth: new Date(nam, thang, 0).getDate(),
        isLocked: true,
      };
      return mockDelay(timesheetStore, 280);
    }

    await apiClient.post<ApiResponse<unknown>, { thang: number; nam: number }>(
      '/payroll/freeze',
      { thang, nam },
    );
    return {
      ...structuredClone(timesheetStore),
      monthLabel: getMonthLabel(periodKey),
      daysInMonth: new Date(nam, thang, 0).getDate(),
      isLocked: true,
      unresolvedErrorCount: 0,
      rows: [],
    };
  },

  async createAttendancePeriod(payload: {
    thang: number;
    nam: number;
    soCongChuan?: number;
  }): Promise<{ message: string }> {
    if (isMockMode) {
      return mockDelay({ message: `Khởi tạo kỳ công tháng ${payload.thang}/${payload.nam} thành công.` }, 240);
    }
    const res = await apiClient.post<ApiResponse<unknown>, typeof payload>(
      '/attendance/periods',
      payload,
    );
    return { message: res.message ?? `Khởi tạo kỳ công tháng ${payload.thang}/${payload.nam} thành công.` };
  },

  async exportTimesheetExcel(thang: number, nam: number): Promise<void> {
    if (isMockMode) {
      await mockDelay(undefined, 200);
      return;
    }
    await apiClient.downloadBlob(
      `/exports/timesheet-excel?thang=${encodeURIComponent(thang)}&nam=${encodeURIComponent(nam)}`,
      `bang-cong-${thang}-${nam}.xlsx`,
    );
  },
};
