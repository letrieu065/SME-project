import { Bell, LogOut, User } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ptitLogoTeal from '../../assets/ptit-hrm-logo-teal.png';
import type { AuthUser } from '../../types/auth';
import { WorkspaceSwitcher } from '../common/WorkspaceSwitcher';

interface EmployeeHeaderProps {
  user: AuthUser;
  unreadCount?: number;
  onLogout: () => Promise<void>;
}

const EMPLOYEE_NAV_ITEMS = [
  { label: 'Trang chủ', to: '/employee', exact: true },
  { label: 'Cá nhân', to: '/employee/profile', exact: false },
  { label: 'Yêu cầu', to: '/employee/requests', exact: false },
  { label: 'Chấm công', to: '/employee/attendance', exact: false },
  { label: 'Tiền lương', to: '/employee/payslips', exact: false },
];

export function EmployeeHeader({
  user,
  unreadCount = 0,
  onLogout,
}: EmployeeHeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const isNavActive = (to: string, exact: boolean): boolean => {
    if (exact) return location.pathname === to;
    return location.pathname.startsWith(to);
  };

  const handleLogoutClick = async () => {
    await onLogout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white shadow-[0_1px_0_0_rgba(36,52,71,0.06)]">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-10">
        {/* Brand Logo */}
        <Link
          to="/employee"
          className="flex shrink-0 items-center gap-[10px] focus:outline-none"
        >
          <img
            src={ptitLogoTeal}
            alt="PTIT HRM Logo"
            className="h-[45px] w-[46px] object-contain"
          />
          <div className="flex flex-col font-extrabold text-[23px] leading-[0.98] tracking-[0.47em] text-[#49a5c1]">
            <span>ptit</span>
            <span>hrm</span>
          </div>
        </Link>

        {/* Center Horizontal Nav */}
        <nav
          aria-label="Điều hướng nhân viên"
          className="hidden items-center gap-7 md:flex lg:gap-9"
        >
          {EMPLOYEE_NAV_ITEMS.map((item) => {
            const active = isNavActive(item.to, item.exact);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`text-[16px] whitespace-nowrap transition-colors ${
                  active
                    ? 'font-semibold text-[#247b95]'
                    : 'font-normal text-[#526478] hover:text-[#247b95]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Utility Bar */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <WorkspaceSwitcher user={user} currentMode="personal" />

          <Link
            to="/employee/notifications"
            aria-label="Thông báo"
            className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              location.pathname.startsWith('/employee/notifications')
                ? 'bg-[#e6faff] text-[#247b95]'
                : 'text-[#49a5c1] hover:bg-[#e6faff]/60'
            }`}
          >
            <Bell className="h-[22px] w-[22px]" strokeWidth={1.9} />
            {unreadCount > 0 ? (
              <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-[#dc5252] ring-2 ring-white" />
            ) : null}
          </Link>

          <Link
            to="/employee/profile"
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[14px] font-medium text-[#243447] transition-colors hover:bg-[#f5f7fa]"
          >
            <User className="h-4 w-4 text-[#526478]" />
            <span className="hidden sm:inline">{user.fullName}</span>
          </Link>

          <button
            type="button"
            onClick={handleLogoutClick}
            title="Đăng xuất"
            aria-label="Đăng xuất"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#526478] transition-colors hover:bg-[#dc5252]/10 hover:text-[#dc5252]"
          >
            <LogOut className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <nav
        aria-label="Điều hướng di động"
        className="flex items-center gap-5 overflow-x-auto border-t border-slate-100 px-4 py-2.5 md:hidden"
      >
        {EMPLOYEE_NAV_ITEMS.map((item) => {
          const active = isNavActive(item.to, item.exact);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`shrink-0 text-[14px] whitespace-nowrap ${
                active ? 'font-semibold text-[#247b95]' : 'font-normal text-[#526478]'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
