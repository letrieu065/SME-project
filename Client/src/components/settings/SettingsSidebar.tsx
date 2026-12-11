import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  History,
  User,
} from 'lucide-react';
import type { SettingsSectionKey } from '../../types/settings';

interface SettingsSidebarProps {
  activeKey: SettingsSectionKey;
  onSelect: (key: SettingsSectionKey) => void;
}

interface SidebarGroup {
  heading: string;
  items: Array<{
    key: SettingsSectionKey;
    label: string;
    icon: React.ReactNode;
  }>;
}

export function SettingsSidebar({ activeKey, onSelect }: SettingsSidebarProps) {
  const iconClass = (key: SettingsSectionKey) =>
    `h-[17px] w-[17px] shrink-0 ${
      activeKey === key ? 'text-[#247b95]' : 'text-[#526478]'
    }`;

  const groups: SidebarGroup[] = [
    {
      heading: 'CÁ NHÂN',
      items: [
        {
          key: 'account',
          label: 'Tài khoản của tôi',
          icon: <User className={iconClass('account')} strokeWidth={1.9} />,
        },
      ],
    },
    {
      heading: 'TỔ CHỨC',
      items: [
        {
          key: 'company',
          label: 'Thông tin công ty',
          icon: <Building2 className={iconClass('company')} strokeWidth={1.9} />,
        },
        {
          key: 'departments',
          label: 'Phòng ban',
          icon: <Briefcase className={iconClass('departments')} strokeWidth={1.9} />,
        },
        {
          key: 'permissions',
          label: 'Phân quyền',
          icon: <CheckCircle2 className={iconClass('permissions')} strokeWidth={1.9} />,
        },
      ],
    },
    {
      heading: 'QUY ĐỊNH',
      items: [
        {
          key: 'attendance_policy',
          label: 'Chấm công',
          icon: <Clock className={iconClass('attendance_policy')} strokeWidth={1.9} />,
        },
        {
          key: 'leave_policy',
          label: 'Nghỉ phép',
          icon: <Calendar className={iconClass('leave_policy')} strokeWidth={1.9} />,
        },
        {
          key: 'payroll_policy',
          label: 'Tiền lương',
          icon: <FileText className={iconClass('payroll_policy')} strokeWidth={1.9} />,
        },
      ],
    },
    {
      heading: 'HỆ THỐNG',
      items: [
        {
          key: 'activity_logs',
          label: 'Lịch sử hoạt động',
          icon: <History className={iconClass('activity_logs')} strokeWidth={1.9} />,
        },
      ],
    },
  ];

  return (
    <aside className="w-full shrink-0 rounded-[14px] bg-white p-5 shadow-[0_1px_2px_rgba(36,52,71,0.03)] lg:w-[240px]">
      <h2 className="mb-4 text-[20px] font-bold text-[#243447]">Cài đặt</h2>

      <div className="flex flex-col gap-5">
        {groups.map((group) => (
          <div key={group.heading}>
            <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#526478]">
              {group.heading}
            </p>
            <div className="flex flex-col gap-1">
              {group.items.map((item) => {
                const active = activeKey === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onSelect(item.key)}
                    className={`flex h-[40px] w-full cursor-pointer items-center gap-3 rounded-[8px] px-3 text-left text-[14px] transition-colors ${
                      active
                        ? 'bg-[#e6f3f7] font-semibold text-[#247b95]'
                        : 'font-normal text-[#243447] hover:bg-[#f5f7fa]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
