import { Calendar, CheckCircle2, Clock } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

type AttendanceNavKey = 'schedule' | 'logs' | 'timesheet';

const NAV_ITEMS: Array<{ key: AttendanceNavKey; label: string; to: string }> = [
  { key: 'schedule', label: 'Lịch làm việc', to: '/attendance' },
  { key: 'logs', label: 'Dữ liệu chấm công', to: '/attendance/logs' },
  { key: 'timesheet', label: 'Bảng công', to: '/attendance/timesheet' },
];

function NavIcon({ itemKey, active }: { itemKey: AttendanceNavKey; active: boolean }) {
  const iconClass = `h-[18px] w-[18px] ${active ? 'text-[#247b95]' : 'text-[#526478]'}`;
  switch (itemKey) {
    case 'schedule':
      return <Calendar className={iconClass} strokeWidth={1.9} />;
    case 'logs':
      return <Clock className={iconClass} strokeWidth={1.9} />;
    case 'timesheet':
      return <CheckCircle2 className={iconClass} strokeWidth={1.9} />;
  }
}

export function AttendanceSidebar() {
  const location = useLocation();

  const isActive = (key: AttendanceNavKey): boolean => {
    if (key === 'logs') return location.pathname.startsWith('/attendance/logs');
    if (key === 'timesheet') {
      return location.pathname.startsWith('/attendance/timesheet');
    }
    return location.pathname === '/attendance';
  };

  return (
    <aside className="w-full shrink-0 border-b border-slate-100 bg-white px-4 py-5 lg:min-h-[calc(100vh-76px)] lg:w-[224px] lg:border-r lg:border-b-0 lg:py-7">
      <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#526478]">
        QUẢN LÝ CHẤM CÔNG
      </p>
      <nav aria-label="Danh mục chấm công" className="flex flex-row gap-2 overflow-x-auto lg:flex-col">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.key);
          return (
            <Link
              key={item.key}
              to={item.to}
              className={`flex h-[44px] shrink-0 items-center gap-3 rounded-[8px] px-3.5 text-[14px] transition-colors ${
                active
                  ? 'bg-[#e6f3f7] font-semibold text-[#247b95]'
                  : 'font-normal text-[#243447] hover:bg-[#f5f7fa]'
              }`}
            >
              <NavIcon itemKey={item.key} active={active} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
