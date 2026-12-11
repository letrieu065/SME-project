import { Bell, CircleUserRound, Settings } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ptitLogoTeal from '../../assets/ptit-hrm-logo-teal.png';
import { notificationService } from '../../services/notificationService';
import type { AuthUser } from '../../types/auth';
import type { AsyncStatus } from '../../types/common';
import type { NotificationItem } from '../../types/notification';
import { EmptyState } from '../common/EmptyState';
import { ErrorState } from '../common/ErrorState';
import { LoadingState } from '../common/LoadingState';
import { WorkspaceSwitcher } from '../common/WorkspaceSwitcher';

interface ManagerHeaderProps {
  user: AuthUser | null;
  onLogout: () => Promise<void>;
}

const MANAGER_NAV_ITEMS = [
  { label: 'Duyệt đơn phòng ban', to: '/manager/approvals' },
  { label: 'Nhân viên phòng mình', to: '/manager/employees' },
];

export function ManagerHeader({ user, onLogout }: ManagerHeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const [openMenu, setOpenMenu] = useState<'none' | 'notifications' | 'account'>('none');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notifStatus, setNotifStatus] = useState<AsyncStatus>('idle');
  const [notifError, setNotifError] = useState<string>('');
  const [isMarkingRead, setIsMarkingRead] = useState<boolean>(false);

  const dropdownContainerRef = useRef<HTMLDivElement | null>(null);

  const fetchNotifications = useCallback(async () => {
    setNotifStatus('loading');
    setNotifError('');
    try {
      const items = await notificationService.getNotifications();
      setNotifications(items);
      setNotifStatus('success');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Không thể tải danh sách thông báo.';
      setNotifError(message);
      setNotifStatus('error');
    }
  }, []);

  useEffect(() => {
    void fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenu('none');
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenMenu('none');
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const handleToggleNotifications = () => {
    const next = openMenu === 'notifications' ? 'none' : 'notifications';
    setOpenMenu(next);
    if (next === 'notifications' && notifStatus === 'idle') {
      void fetchNotifications();
    }
  };

  const handleMarkAllRead = async () => {
    if (isMarkingRead || notifications.length === 0) return;
    setIsMarkingRead(true);
    try {
      const updated = await notificationService.markAllAsRead();
      setNotifications(updated);
    } finally {
      setIsMarkingRead(false);
    }
  };

  const handleLogoutClick = async () => {
    setOpenMenu('none');
    await onLogout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white shadow-[0_1px_0_0_rgba(36,52,71,0.06)]">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
        {/* Brand logo */}
        <Link
          to="/manager/approvals"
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

        {/* Role-scoped 2-button Navigation */}
        <nav
          aria-label="Điều hướng Quản lý bộ phận"
          className="hidden items-center gap-4 md:flex lg:gap-8"
        >
          {MANAGER_NAV_ITEMS.map((item) => {
            const active = location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`inline-flex h-[40px] items-center justify-center rounded-[8px] px-4 text-[14px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#247b95] text-white'
                    : 'border border-[#e0e6ed] bg-white text-[#243447] hover:bg-[#f5f7fa]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Utility Actions */}
        <div
          ref={dropdownContainerRef}
          className="relative flex shrink-0 items-center gap-3 sm:gap-[18px]"
        >
          <WorkspaceSwitcher user={user} currentMode="management" />

          {/* Bell / Notifications */}
          <button
            type="button"
            onClick={handleToggleNotifications}
            aria-label="Thông báo"
            aria-expanded={openMenu === 'notifications'}
            className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors ${
              openMenu === 'notifications'
                ? 'bg-[#e6faff] text-[#247b95]'
                : 'text-[#49a5c1] hover:bg-[#e6faff]/60'
            }`}
          >
            <Bell className="h-[24px] w-[24px]" strokeWidth={1.9} />
            {unreadCount > 0 ? (
              <span className="absolute top-1 right-1 flex h-2.5 w-2.5 rounded-full bg-[#dc5252] ring-2 ring-white" />
            ) : null}
          </button>

          {/* Settings */}
          <Link
            to="/employee/profile/security"
            aria-label="Bảo mật tài khoản"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#49a5c1] transition-colors hover:bg-[#e6faff]/60"
          >
            <Settings className="h-[23px] w-[23px]" strokeWidth={1.9} />
          </Link>

          {/* Account */}
          <button
            type="button"
            onClick={() =>
              setOpenMenu((prev) => (prev === 'account' ? 'none' : 'account'))
            }
            aria-label="Tài khoản"
            aria-expanded={openMenu === 'account'}
            className={`flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-full transition-colors ${
              openMenu === 'account'
                ? 'bg-[#e6faff] text-[#247b95]'
                : 'text-[#49a5c1] hover:bg-[#e6faff]/60'
            }`}
          >
            <CircleUserRound className="h-[36px] w-[36px]" strokeWidth={1.6} />
          </button>

          {/* Notification Dropdown */}
          {openMenu === 'notifications' ? (
            <div className="absolute top-[60px] right-0 z-40 w-[340px] rounded-[12px] border border-slate-100 bg-white p-5 shadow-xl">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[18px] font-semibold text-[#247b95]">
                    Thông báo
                  </h3>
                  {unreadCount > 0 ? (
                    <span className="rounded-full bg-[#e6faff] px-2 py-0.5 text-xs font-semibold text-[#247b95]">
                      {unreadCount} mới
                    </span>
                  ) : null}
                </div>

                {notifications.length > 0 ? (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    disabled={isMarkingRead || unreadCount === 0}
                    className="self-start cursor-pointer text-[14px] font-normal text-[#243447] transition-colors hover:text-[#247b95] disabled:cursor-default disabled:text-[#8590a4]"
                  >
                    {isMarkingRead ? 'Đang cập nhật...' : 'Đánh dấu tất cả đã đọc'}
                  </button>
                ) : null}

                {notifStatus === 'loading' ? (
                  <LoadingState variant="inline" label="Đang tải thông báo..." />
                ) : notifStatus === 'error' ? (
                  <ErrorState
                    compact
                    title="Lỗi tải thông báo"
                    message={notifError}
                    onRetry={fetchNotifications}
                  />
                ) : notifications.length === 0 ? (
                  <EmptyState
                    compact
                    title="Không có thông báo"
                    description="Bạn đã xem hết tất cả thông báo mới."
                  />
                ) : (
                  <ul className="flex flex-col gap-3 border-t border-slate-100 pt-3">
                    {notifications.map((item) => (
                      <li
                        key={item.id}
                        className={`rounded-lg p-2.5 transition-colors ${
                          item.isRead ? 'bg-white' : 'bg-[#e6faff]/60'
                        }`}
                      >
                        <p className="text-[14px] font-normal text-[#243447]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-[13px] font-normal text-[#526478]">
                          {item.timestamp}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : null}

          {/* Account Dropdown */}
          {openMenu === 'account' ? (
            <div className="absolute top-[60px] right-0 z-40 w-[320px] rounded-[12px] border border-slate-100 bg-white p-5 shadow-xl">
              <div className="flex flex-col gap-4">
                <h3 className="text-[18px] font-semibold text-[#247b95]">
                  Tài khoản
                </h3>

                <div className="flex flex-col gap-1 border-b border-slate-100 pb-3">
                  <p className="text-[14px] font-semibold text-[#243447]">
                    {user?.fullName ?? 'Trưởng phòng'}
                  </p>
                  <p className="text-[14px] font-normal text-[#526478]">
                    {user
                      ? `${user.roleLabel} · ${user.department ?? user.organization}`
                      : 'Trưởng phòng · PTIT HRM'}
                  </p>
                </div>

                <Link
                  to="/employee/profile"
                  onClick={() => setOpenMenu('none')}
                  className="text-[14px] font-normal text-[#243447] transition-colors hover:text-[#247b95]"
                >
                  Tài khoản của tôi
                </Link>

                <Link
                  to="/employee/profile/security"
                  onClick={() => setOpenMenu('none')}
                  className="text-[14px] font-normal text-[#243447] transition-colors hover:text-[#247b95]"
                >
                  Đổi mật khẩu
                </Link>

                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="cursor-pointer self-start text-[14px] font-medium text-[#dc5252] transition-opacity hover:opacity-80"
                >
                  Đăng xuất
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Mobile 2-button Nav Strip */}
      <nav
        aria-label="Điều hướng di động"
        className="flex items-center gap-3 overflow-x-auto border-t border-slate-100 px-4 py-2.5 md:hidden"
      >
        {MANAGER_NAV_ITEMS.map((item) => {
          const active = location.pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`inline-flex h-[36px] shrink-0 items-center rounded-[8px] px-3.5 text-[13px] font-medium whitespace-nowrap ${
                active
                  ? 'bg-[#247b95] text-white'
                  : 'border border-[#e0e6ed] bg-white text-[#243447]'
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
