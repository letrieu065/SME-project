import {
  Bell,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  History,
  Lock,
  PlusSquare,
  User,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

interface SidebarMenuItem {
  label: string;
  to: string;
  icon: (active: boolean) => ReactNode;
}

function getSidebarConfig(pathname: string): {
  heading: string;
  items: SidebarMenuItem[];
} {
  const iconCls = (active: boolean) =>
    `h-[18px] w-[18px] shrink-0 ${active ? 'text-[#247b95]' : 'text-[#526478]'}`;

  if (pathname.startsWith('/employee/attendance')) {
    return {
      heading: 'CHẤM CÔNG',
      items: [
        {
          label: 'Chấm công',
          to: '/employee/attendance',
          icon: (active) => <Clock className={iconCls(active)} strokeWidth={1.9} />,
        },
        {
          label: 'Lịch làm việc',
          to: '/employee/attendance/schedule',
          icon: (active) => <Calendar className={iconCls(active)} strokeWidth={1.9} />,
        },
        {
          label: 'Lịch sử chấm công',
          to: '/employee/attendance/history',
          icon: (active) => <History className={iconCls(active)} strokeWidth={1.9} />,
        },
        {
          label: 'Bảng công cá nhân',
          to: '/employee/attendance/timesheet',
          icon: (active) => <CheckCircle2 className={iconCls(active)} strokeWidth={1.9} />,
        },
      ],
    };
  }

  if (pathname.startsWith('/employee/requests')) {
    return {
      heading: 'YÊU CẦU',
      items: [
        {
          label: 'Yêu cầu của tôi',
          to: '/employee/requests',
          icon: (active) => <FileText className={iconCls(active)} strokeWidth={1.9} />,
        },
        {
          label: 'Tạo yêu cầu',
          to: '/employee/requests/new',
          icon: (active) => <PlusSquare className={iconCls(active)} strokeWidth={1.9} />,
        },
      ],
    };
  }

  if (pathname.startsWith('/employee/profile')) {
    return {
      heading: 'CÁ NHÂN',
      items: [
        {
          label: 'Hồ sơ cá nhân',
          to: '/employee/profile',
          icon: (active) => <User className={iconCls(active)} strokeWidth={1.9} />,
        },
        {
          label: 'Thông tin công việc',
          to: '/employee/profile/work',
          icon: (active) => <Briefcase className={iconCls(active)} strokeWidth={1.9} />,
        },
        {
          label: 'Hợp đồng',
          to: '/employee/profile/contract',
          icon: (active) => <FileText className={iconCls(active)} strokeWidth={1.9} />,
        },
        {
          label: 'Phép năm',
          to: '/employee/profile/leave',
          icon: (active) => <Calendar className={iconCls(active)} strokeWidth={1.9} />,
        },
        {
          label: 'Bảo mật tài khoản',
          to: '/employee/profile/security',
          icon: (active) => <Lock className={iconCls(active)} strokeWidth={1.9} />,
        },
      ],
    };
  }

  if (pathname.startsWith('/employee/payslips')) {
    return {
      heading: 'TIỀN LƯƠNG',
      items: [
        {
          label: 'Phiếu lương',
          to: '/employee/payslips',
          icon: (active) => <FileText className={iconCls(active)} strokeWidth={1.9} />,
        },
      ],
    };
  }

  if (pathname.startsWith('/employee/notifications')) {
    return {
      heading: 'THÔNG BÁO',
      items: [
        {
          label: 'Thông báo',
          to: '/employee/notifications',
          icon: (active) => <Bell className={iconCls(active)} strokeWidth={1.9} />,
        },
      ],
    };
  }

  return {
    heading: 'TRANG CHỦ',
    items: [
      {
        label: 'Tổng quan',
        to: '/employee',
        icon: (active) => <FileText className={iconCls(active)} strokeWidth={1.9} />,
      },
      {
        label: 'Lịch làm việc',
        to: '/employee/attendance/schedule',
        icon: (active) => <Calendar className={iconCls(active)} strokeWidth={1.9} />,
      },
      {
        label: 'Bảng công cá nhân',
        to: '/employee/attendance/timesheet',
        icon: (active) => <Clock className={iconCls(active)} strokeWidth={1.9} />,
      },
      {
        label: 'Yêu cầu của tôi',
        to: '/employee/requests',
        icon: (active) => <FileText className={iconCls(active)} strokeWidth={1.9} />,
      },
      {
        label: 'Phiếu lương',
        to: '/employee/payslips',
        icon: (active) => <FileText className={iconCls(active)} strokeWidth={1.9} />,
      },
    ],
  };
}

export function EmployeeSidebar() {
  const location = useLocation();
  const { heading, items } = getSidebarConfig(location.pathname);

  return (
    <aside className="w-full shrink-0 border-b border-slate-100 bg-white px-4 py-5 lg:min-h-[calc(100vh-76px)] lg:w-[224px] lg:border-r lg:border-b-0 lg:py-7">
      <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#526478]">
        {heading}
      </p>
      <nav aria-label={heading} className="flex flex-row gap-2 overflow-x-auto lg:flex-col">
        {items.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex h-[44px] shrink-0 items-center gap-3 rounded-[8px] px-3.5 text-[14px] transition-colors ${
                active
                  ? 'bg-[#e6f3f7] font-semibold text-[#247b95]'
                  : 'font-normal text-[#243447] hover:bg-[#f5f7fa]'
              }`}
            >
              {item.icon(active)}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
