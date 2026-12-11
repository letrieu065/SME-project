import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CalendarShiftDetail } from '../../types/dashboard';
import { EmptyState } from '../common/EmptyState';

interface ScheduleCalendarSectionProps {
  schedules: Record<string, CalendarShiftDetail>;
  defaultSelectedDateIso: string;
}

const MONTH_OPTIONS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const WEEKDAY_HEADERS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const YEAR_OPTIONS = [2024, 2025, 2026, 2027];

function toIsoDate(year: number, monthZeroBased: number, day: number): string {
  const mm = String(monthZeroBased + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function formatDisplayDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

interface CalendarCell {
  key: string;
  dayNumber: number;
  isoDate: string;
  inCurrentMonth: boolean;
}

export function ScheduleCalendarSection({
  schedules,
  defaultSelectedDateIso,
}: ScheduleCalendarSectionProps) {
  const initialDate = useMemo(() => {
    const parsed = new Date(`${defaultSelectedDateIso}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? new Date(2026, 11, 3) : parsed;
  }, [defaultSelectedDateIso]);

  const [viewYear, setViewYear] = useState<number>(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(initialDate.getMonth());
  const [selectedIso, setSelectedIso] = useState<string>(defaultSelectedDateIso);

  const calendarCells = useMemo<CalendarCell[]>(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDayOfMonth.getDay(); // 0 (Su) - 6 (Sa)
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: CalendarCell[] = [];

    for (let i = 0; i < startWeekday; i += 1) {
      cells.push({
        key: `empty-${i}`,
        dayNumber: 0,
        isoDate: '',
        inCurrentMonth: false,
      });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = toIsoDate(viewYear, viewMonth, day);
      cells.push({
        key: iso,
        dayNumber: day,
        isoDate: iso,
        inCurrentMonth: true,
      });
    }

    const remainder = cells.length % 7;
    if (remainder !== 0) {
      const nextMonthYear = viewMonth === 11 ? viewYear + 1 : viewYear;
      const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1;
      const trailingCount = 7 - remainder;
      for (let day = 1; day <= trailingCount; day += 1) {
        const iso = toIsoDate(nextMonthYear, nextMonth, day);
        cells.push({
          key: `next-${iso}`,
          dayNumber: day,
          isoDate: iso,
          inCurrentMonth: false,
        });
      }
    }

    return cells;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((prev) => prev - 1);
    } else {
      setViewMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((prev) => prev + 1);
    } else {
      setViewMonth((prev) => prev + 1);
    }
  };

  const activeSchedule: CalendarShiftDetail | undefined = schedules[selectedIso];

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      {/* Left: Interactive Calendar matching Figma 118:270 */}
      <div className="rounded-[16px] border border-[#526478]/50 bg-[#f5f7fa] p-6">
        {/* Month/Year Toolbar */}
        <div className="mb-6 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Tháng trước"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#49a5c1] transition-colors hover:bg-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="relative">
              <select
                aria-label="Chọn tháng"
                value={viewMonth}
                onChange={(event) => setViewMonth(Number(event.target.value))}
                className="h-10 cursor-pointer appearance-none rounded-[10px] border border-[#526478]/40 bg-white pr-9 pl-4 text-[16px] font-normal text-[#243447] focus:border-[#49a5c1] focus:outline-none"
              >
                {MONTH_OPTIONS.map((label, index) => (
                  <option key={label} value={index}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#243447]" />
            </div>

            <div className="relative">
              <select
                aria-label="Chọn năm"
                value={viewYear}
                onChange={(event) => setViewYear(Number(event.target.value))}
                className="h-10 cursor-pointer appearance-none rounded-[10px] border border-[#526478]/40 bg-white pr-9 pl-4 text-[16px] font-normal text-[#243447] focus:border-[#49a5c1] focus:outline-none"
              >
                {YEAR_OPTIONS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#243447]" />
            </div>
          </div>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Tháng sau"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#49a5c1] transition-colors hover:bg-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Weekday Headers */}
        <div className="mb-3 grid grid-cols-7 text-center">
          {WEEKDAY_HEADERS.map((weekday) => (
            <span
              key={weekday}
              className="py-1 text-[14px] font-medium text-[#526478]"
            >
              {weekday}
            </span>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-y-2 text-center">
          {calendarCells.map((cell) => {
            if (cell.dayNumber === 0) {
              return <div key={cell.key} className="h-11" />;
            }

            if (!cell.inCurrentMonth) {
              return (
                <div
                  key={cell.key}
                  className="flex h-11 items-center justify-center text-[18px] font-normal text-[#aab8c6]"
                >
                  {cell.dayNumber}
                </div>
              );
            }

            const isSelected = cell.isoDate === selectedIso;
            const hasSchedule = Boolean(schedules[cell.isoDate]);

            return (
              <div key={cell.key} className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setSelectedIso(cell.isoDate)}
                  className={`relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] text-[18px] transition-colors ${
                    isSelected
                      ? 'bg-[#49a5c1] font-semibold text-white'
                      : hasSchedule
                        ? 'bg-white font-medium text-[#49a5c1] hover:bg-[#e6faff]'
                        : 'font-normal text-[#49a5c1] hover:bg-white'
                  }`}
                >
                  {cell.dayNumber}
                  {hasSchedule && !isSelected ? (
                    <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-[#49a5c1]" />
                  ) : null}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Shift Details for Selected Date */}
      <section className="flex min-h-[217px] flex-col gap-3 rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
        <h2 className="text-[20px] font-semibold text-[#243447]">Lịch làm việc</h2>

        {activeSchedule ? (
          <div className="flex flex-col gap-3 text-[14px] font-normal text-[#243447]">
            <p>Ngày: {activeSchedule.displayDate}</p>
            <p>Ca làm việc: {activeSchedule.shiftTime}</p>
            {activeSchedule.employees.length === 0 ? (
              <p className="text-[#526478]">Chưa có nhân viên được phân công.</p>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {activeSchedule.employees.map((employeeName) => (
                  <li key={employeeName}>{employeeName}</li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-[14px] text-[#526478]">
              Ngày: {formatDisplayDate(selectedIso)}
            </p>
            <EmptyState
              compact
              title="Chưa có lịch phân ca"
              description="Không có ca làm việc nào được xếp cho ngày đã chọn."
            />
          </div>
        )}
      </section>
    </div>
  );
}
