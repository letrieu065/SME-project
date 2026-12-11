import { Calendar, UserCheck, UserMinus, Users } from 'lucide-react';
import type { EmployeeStats } from '../../types/employee';

interface EmployeeStatsGridProps {
  stats: EmployeeStats;
}

export function EmployeeStatsGrid({ stats }: EmployeeStatsGridProps) {
  const cards = [
    {
      id: 'total',
      label: 'Tổng số nhân viên',
      value: stats.total,
      icon: <Users className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />,
    },
    {
      id: 'active',
      label: 'Đang làm việc',
      value: stats.active,
      icon: <UserCheck className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />,
    },
    {
      id: 'on_leave',
      label: 'Đang nghỉ phép',
      value: stats.onLeave,
      icon: <Calendar className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />,
    },
    {
      id: 'inactive',
      label: 'Đã nghỉ việc',
      value: stats.inactive,
      icon: <UserMinus className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.id}
          className="flex h-[126px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]"
        >
          {card.icon}
          <p className="text-[32px] font-bold leading-none text-[#247b95]">
            {String(card.value).padStart(2, '0')}
          </p>
          <p className="text-[13px] font-normal text-[#526478]">{card.label}</p>
        </div>
      ))}
    </div>
  );
}
