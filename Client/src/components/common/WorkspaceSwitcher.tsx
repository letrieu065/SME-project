import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  canSwitchWorkspace,
  getManagementHomeRoute,
  type AuthUser,
  type WorkspaceMode,
} from '../../types/auth';

interface WorkspaceSwitcherProps {
  user: AuthUser | null;
  currentMode: WorkspaceMode;
}

export function WorkspaceSwitcher({ user, currentMode }: WorkspaceSwitcherProps) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  if (!user || !canSwitchWorkspace(user.portalRole)) {
    return null;
  }

  const triggerLabel =
    currentMode === 'personal'
      ? 'Chế độ Cá nhân'
      : user.portalRole === 'ACCOUNTANT'
        ? 'Chế độ Kế toán'
        : 'Chế độ Quản lý';

  const handleSelectMode = (targetMode: WorkspaceMode) => {
    setIsOpen(false);
    if (targetMode === 'personal') {
      navigate('/employee');
      return;
    }
    navigate(getManagementHomeRoute(user.portalRole));
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-[8px] border border-[#e0e6ed] bg-white px-3.5 text-[14px] font-medium whitespace-nowrap text-[#243447] transition-colors hover:bg-[#f5f7fa]"
      >
        <span>{triggerLabel}</span>
        <ChevronDown
          className={`h-4 w-4 text-[#526478] transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen ? (
        <div
          role="menu"
          aria-label="Không gian làm việc"
          className="absolute top-[50px] right-0 z-50 w-[320px] rounded-[12px] border border-[#e0e6ed] bg-white p-[18px] shadow-[0_8px_16px_rgba(26,41,56,0.15)] sm:w-[380px]"
        >
          <div className="mb-3">
            <p className="text-[16px] font-semibold text-[#243447]">
              Không gian làm việc
            </p>
            <p className="mt-0.5 text-[13px] font-normal text-[#526478]">
              Vai trò: {user.portalRole}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              role="menuitemradio"
              aria-checked={currentMode === 'personal'}
              onClick={() => handleSelectMode('personal')}
              className={`w-full cursor-pointer rounded-[8px] px-3.5 py-2.5 text-left transition-colors ${
                currentMode === 'personal'
                  ? 'bg-[#eaf5f8]'
                  : 'bg-white hover:bg-[#f5f7fa]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-semibold text-[#247b95]">
                  Chế độ Cá nhân
                </span>
                {currentMode === 'personal' ? (
                  <Check className="h-4 w-4 shrink-0 text-[#247b95]" />
                ) : null}
              </div>
              <p className="mt-1 text-[13px] font-normal text-[#526478]">
                Chấm công, gửi đơn, phiếu lương
              </p>
            </button>

            <button
              type="button"
              role="menuitemradio"
              aria-checked={currentMode === 'management'}
              onClick={() => handleSelectMode('management')}
              className={`w-full cursor-pointer rounded-[8px] px-3.5 py-2.5 text-left transition-colors ${
                currentMode === 'management'
                  ? 'bg-[#eaf5f8]'
                  : 'bg-white hover:bg-[#f5f7fa]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-semibold text-[#247b95]">
                  {user.portalRole === 'ACCOUNTANT' ? 'Chế độ Kế toán' : 'Chế độ Quản lý / HR'}
                </span>
                {currentMode === 'management' ? (
                  <Check className="h-4 w-4 shrink-0 text-[#247b95]" />
                ) : null}
              </div>
              <p className="mt-1 text-[13px] font-normal text-[#526478]">
                {user.portalRole === 'ACCOUNTANT'
                  ? 'Chấm công và xử lý tiền lương'
                  : 'Theo quyền của tài khoản hiện tại'}
              </p>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
