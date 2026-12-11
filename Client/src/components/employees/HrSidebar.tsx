import { FileText, User, Users } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

type HrSidebarKey = 'employees' | 'contracts' | 'accounts';

interface SidebarItem {
  key: HrSidebarKey;
  label: string;
  to: string;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { key: 'employees', label: 'Nhân sự', to: '/employees' },
  { key: 'contracts', label: 'Hợp đồng', to: '/employees/contracts' },
  { key: 'accounts', label: 'Tài khoản', to: '/employees/accounts' },
];

function SidebarIcon({ itemKey, active }: { itemKey: HrSidebarKey; active: boolean }) {
  const iconClass = `h-[18px] w-[18px] ${active ? 'text-[#247b95]' : 'text-[#526478]'}`;
  switch (itemKey) {
    case 'employees':
      return <Users className={iconClass} strokeWidth={1.9} />;
    case 'contracts':
      return <FileText className={iconClass} strokeWidth={1.9} />;
    case 'accounts':
      return <User className={iconClass} strokeWidth={1.9} />;
  }
}

export function HrSidebar() {
  const location = useLocation();

  const isActive = (key: HrSidebarKey): boolean => {
    if (key === 'contracts') {
      return location.pathname.startsWith('/employees/contracts');
    }
    if (key === 'accounts') {
      return location.pathname.startsWith('/employees/accounts');
    }
    return (
      location.pathname === '/employees' ||
      (location.pathname.startsWith('/employees/') &&
        !location.pathname.startsWith('/employees/contracts') &&
        !location.pathname.startsWith('/employees/accounts'))
    );
  };

  return (
    <aside className="w-full shrink-0 border-b border-slate-100 bg-white px-4 py-5 lg:min-h-[calc(100vh-76px)] lg:w-[224px] lg:border-r lg:border-b-0 lg:py-7">
      <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#526478]">
        QUẢN LÝ NHÂN SỰ
      </p>
      <nav aria-label="Danh mục nhân sự" className="flex flex-row gap-2 overflow-x-auto lg:flex-col">
        {SIDEBAR_ITEMS.map((item) => {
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
              <SidebarIcon itemKey={item.key} active={active} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
