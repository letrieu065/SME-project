import { Link } from 'react-router-dom';
import type { TodayShiftInfo } from '../../types/dashboard';
import { EmptyState } from '../common/EmptyState';

interface TodayScheduleCardProps {
  todayShift: TodayShiftInfo | null;
}

export function TodayScheduleCard({ todayShift }: TodayScheduleCardProps) {
  return (
    <section className="flex h-full flex-col gap-4 rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
      <h2 className="text-[20px] font-semibold text-[#243447]">Lịch làm việc hôm nay</h2>

      {todayShift === null ? (
        <EmptyState
          compact
          title="Chưa có lịch ca hôm nay"
          description="Bộ phận chưa được phân ca làm việc cho ngày hôm nay."
        />
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-[14px] font-normal text-[#526478]">{todayShift.dateLabel}</p>
          <p className="text-[16px] font-semibold text-[#243447]">{todayShift.shiftName}</p>
          <p className="text-[14px] font-normal text-[#526478]">
            {todayShift.timeRange} &nbsp;•&nbsp; {String(todayShift.employeeCount).padStart(2, '0')}{' '}
            nhân viên
          </p>
        </div>
      )}

      <div className="pt-1">
        <Link
          to="/attendance"
          className="inline-block text-[14px] font-semibold text-[#247b95] transition-colors hover:text-[#49a5c1] hover:underline"
        >
          Xem lịch xếp ca
        </Link>
      </div>
    </section>
  );
}
