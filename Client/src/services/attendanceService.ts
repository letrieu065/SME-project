import {
  MOCK_ATTENDANCE_LOGS,
  MOCK_SHIFT_TEMPLATES,
  MOCK_TIMESHEET_DATA,
  MOCK_WEEKLY_SCHEDULES,
} from '../data/attendanceMock';
import type {
  AttendanceLogRecord,
  AttendanceLogStats,
  AttendanceLogStatus,
  EmployeeTimesheetRow,
  EmployeeWeeklySchedule,
  ShiftTemplate,
  TimesheetData,
} from '../types/attendance';
import type { ApiResponse } from '../types/common';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';

let shiftTemplateStore: ShiftTemplate[] = structuredClone(MOCK_SHIFT_TEMPLATES);
let scheduleStore: EmployeeWeeklySchedule[] = structuredClone(MOCK_WEEKLY_SCHEDULES);
let logStore: AttendanceLogRecord[] = structuredClone(MOCK_ATTENDANCE_LOGS);
let timesheetStore: TimesheetData = structuredClone(MOCK_TIMESHEET_DATA);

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
  async getWeeklySchedule(filters: {
    department: string;
    search: string;
  }): Promise<{ schedules: EmployeeWeeklySchedule[]; templates: ShiftTemplate[] }> {
    if (isMockMode) {
      const search = filters.search.trim().toLowerCase();
      const filtered = scheduleStore.filter((row) => {
        if (filters.department !== 'all' && row.department !== filters.department) {
          return false;
        }
        if (search) {
          return (
            row.employeeName.toLowerCase().includes(search) ||
            row.employeeCode.toLowerCase().includes(search)
          );
        }
        return true;
      });
      return mockDelay(
        { schedules: filtered, templates: shiftTemplateStore },
        240,
      );
    }

    // Backend chưa có bảng ca làm việc / xếp ca trong schema.prisma
    return { schedules: [], templates: [] };
  },

  async createShiftTemplate(payload: {
    code: string;
    name: string;
    startTime: string;
    endTime: string;
  }): Promise<ShiftTemplate> {
    if (isMockMode) {
      const code = payload.code.trim().toUpperCase();
      if (shiftTemplateStore.some((s) => s.code === code)) {
        throw new ApiClientError(
          `Mã ca "${code}" đã tồn tại.`,
          409,
          'DUPLICATE_SHIFT_CODE',
        );
      }
      const created: ShiftTemplate = {
        id: `SHF-${String(shiftTemplateStore.length + 1).padStart(3, '0')}`,
        code,
        name: payload.name.trim(),
        startTime: payload.startTime.trim(),
        endTime: payload.endTime.trim(),
      };
      shiftTemplateStore = [...shiftTemplateStore, created];
      return mockDelay(created, 260);
    }

    void payload;
    throw new ApiClientError(
      'Chức năng tạo mẫu ca chưa được hỗ trợ trên Backend (thiếu bảng ca làm việc).',
      501,
      'NOT_IMPLEMENTED',
    );
  },

  async assignShift(
    employeeId: string,
    dayKey: string,
    shiftCode: string | 'remove',
  ): Promise<void> {
    if (isMockMode) {
      const template = shiftTemplateStore.find((t) => t.code === shiftCode);
      scheduleStore = scheduleStore.map((row) => {
        if (row.employeeId !== employeeId) return row;
        return {
          ...row,
          cells: {
            ...row.cells,
            [dayKey]:
              shiftCode === 'remove' || !template
                ? { dayKey, type: 'empty' }
                : {
                    dayKey,
                    type: 'shift',
                    shiftCode: template.code,
                    timeRange: `${template.startTime} – ${template.endTime}`,
                  },
          },
        };
      });
      await mockDelay(undefined, 220);
      return;
    }

    void employeeId;
    void dayKey;
    void shiftCode;
    throw new ApiClientError(
      'Chức năng gán ca chưa được hỗ trợ trên Backend (thiếu bảng xếp ca).',
      501,
      'NOT_IMPLEMENTED',
    );
  },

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

      // Sync day 4 in timesheet so user can lock timesheet smoothly
      timesheetStore = {
        ...timesheetStore,
        rows: timesheetStore.rows.map((row) => {
          if (row.employeeId !== target.employeeId) return row;
          const nextDays = {
            ...row.days,
            4: {
              day: 4,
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
            totalDays: row.totalDays === 3 ? 4 : row.totalDays,
            totalHoursLabel: row.totalHoursLabel === '24h' ? '32h' : row.totalHoursLabel,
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

  async getTimesheet(department: string): Promise<TimesheetData> {
    if (isMockMode) {
      const rows =
        department === 'all'
          ? timesheetStore.rows
          : timesheetStore.rows.filter((r) => r.department === department);
      return mockDelay(
        {
          ...timesheetStore,
          unresolvedErrorCount: countUnresolvedErrors(timesheetStore.rows),
          rows,
        },
        240,
      );
    }

    const now = new Date();
    const params = new URLSearchParams({
      thang: String(now.getMonth() + 1),
      nam: String(now.getFullYear()),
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
          };
        }),
      };
      timesheetStore.unresolvedErrorCount = countUnresolvedErrors(timesheetStore.rows);

      // Keep log day 4 synced if adjusted day === 4
      if (day === 4) {
        logStore = logStore.map((l) =>
          l.employeeId === employeeId
            ? {
                ...l,
                checkIn,
                checkOut,
                status: isLate ? 'late' : 'on_time',
                statusLabel: isLate ? 'Đi muộn' : 'Đúng giờ',
              }
            : l,
        );
      }

      return mockDelay(timesheetStore, 260);
    }

    if (!recordId) {
      throw new ApiClientError('Không tìm thấy mã bản ghi chấm công để chỉnh sửa.', 400, 'MISSING_ATTENDANCE_ID');
    }
    await apiClient.patch<ApiResponse<AttendanceLogRecord>, { checkIn: string; checkOut: string; note: string }>(
      `/attendance/logs/${encodeURIComponent(recordId)}`,
      { checkIn, checkOut, note: `HR điều chỉnh ngày ${day} của nhân viên ${employeeId}.` },
    );
    return this.getTimesheet('all');
  },

  async lockTimesheet(options?: { force?: boolean }): Promise<TimesheetData> {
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
        isLocked: true,
      };
      return mockDelay(timesheetStore, 280);
    }

    const now = new Date();
    const thang = now.getMonth() + 1;
    const nam = now.getFullYear();
    await apiClient.post<ApiResponse<unknown>, { thang: number; nam: number }>(
      '/payroll/freeze',
      { thang, nam },
    );
    return {
      ...structuredClone(timesheetStore),
      monthLabel: `Tháng ${thang}/${nam}`,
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
