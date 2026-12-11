import { Clock, FileText, Footprints, Users } from 'lucide-react';
import type { DashboardKpiIcon, DashboardKpiItem } from '../../types/dashboard';

interface KpiCardProps {
  item: DashboardKpiItem;
}

function KpiIcon({ icon }: { icon: DashboardKpiIcon }) {
  const iconClass = 'h-[26px] w-[26px] text-[#243447]';
  switch (icon) {
    case 'users':
      return <Users className={iconClass} strokeWidth={1.8} />;
    case 'clock':
      return <Clock className={iconClass} strokeWidth={1.8} />;
    case 'unmarked':
      return <Footprints className={iconClass} strokeWidth={1.8} />;
    case 'requests':
      return <FileText className={iconClass} strokeWidth={1.8} />;
  }
}

export function KpiCard({ item }: KpiCardProps) {
  const formattedValue = String(item.value).padStart(2, '0');

  return (
    <div className="flex h-[154px] flex-col justify-between rounded-[12px] bg-white px-6 py-5 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
      <KpiIcon icon={item.icon} />
      <p className="text-[14px] font-normal text-[#526478]">{item.label}</p>
      <p className="text-[32px] font-bold leading-none text-[#247b95]">{formattedValue}</p>
      <p className="text-[12px] font-normal text-[#526478]">{item.subtitle}</p>
    </div>
  );
}
