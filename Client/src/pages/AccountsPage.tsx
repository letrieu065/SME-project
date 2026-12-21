import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  KeyRound,
  Lock,
  MoreHorizontal,
  Search,
  Shield,
  Unlock,
  User,
  UserMinus,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccountDetailModal } from '../components/accounts/AccountDetailModal';
import { AccountResetPasswordModal } from '../components/accounts/AccountResetPasswordModal';
import { ChangeRoleModal } from '../components/accounts/ChangeRoleModal';
import { ToggleAccountLockModal } from '../components/accounts/ToggleAccountLockModal';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { HrSidebar } from '../components/employees/HrSidebar';
import {
  ACCOUNT_ROLE_OPTIONS,
  ACCOUNT_STATUS_OPTIONS,
} from '../data/accountsMock';
import { accountService } from '../services/accountService';
import { isMockMode } from '../services/apiClient';
import type {
  AccountFilterParams,
  AccountRecord,
  AccountRole,
  AccountStats,
  AccountStatus,
} from '../types/account';
import type { AsyncStatus } from '../types/common';
import type { PortalRole } from '../types/auth';

const INITIAL_FILTERS: AccountFilterParams = {
  search: '',
  role: 'all',
  status: 'all',
};

const INITIAL_STATS: AccountStats = {
  total: 0,
  active: 0,
  locked: 0,
};

const PAGE_SIZE = 10;

interface AccountsPageProps {
  currentRole?: PortalRole;
}

export function AccountsPage({ currentRole = 'HR' }: AccountsPageProps) {
  const [accounts, setAccounts] = useState<AccountRecord[]>([]);
  const [stats, setStats] = useState<AccountStats>(INITIAL_STATS);
  const [filters, setFilters] = useState<AccountFilterParams>(INITIAL_FILTERS);

  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  const [detailTarget, setDetailTarget] = useState<AccountRecord | null>(null);
  const [roleTarget, setRoleTarget] = useState<AccountRecord | null>(null);
  const [resetTarget, setResetTarget] = useState<AccountRecord | null>(null);
  const [lockTarget, setLockTarget] = useState<AccountRecord | null>(null);

  const loadAccounts = useCallback(async (activeFilters: AccountFilterParams) => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const res = await accountService.getAccounts(activeFilters);
      setAccounts(res.items);
      setStats(res.stats);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Không thể tải danh sách tài khoản.',
      );
    }
  }, []);

  useEffect(() => {
    void loadAccounts(filters);
    setCurrentPage(1);
  }, [filters, loadAccounts]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSaveRole = async (accountId: string, role: AccountRole) => {
    const updated = await accountService.updateAccountRole(accountId, role);
    setToastMessage(
      `Đã cập nhật vai trò "${updated.role}" cho ${updated.employeeName}.`,
    );
    await loadAccounts(filters);
  };

  const handleResetPassword = async (accountId: string, newPassword: string) => {
    const result = await accountService.resetAccountPassword(accountId, newPassword);
    setToastMessage(result.message);
    await loadAccounts(filters);
  };

  const handleToggleLock = async (accountId: string, lock: boolean) => {
    const updated = await accountService.toggleAccountLock(accountId, lock);
    setToastMessage(
      lock
        ? `Đã khóa tài khoản ${updated.employeeName}.`
        : `Đã mở khóa tài khoản ${updated.employeeName}.`,
    );
    await loadAccounts(filters);
  };

  const totalPages = Math.max(1, Math.ceil(accounts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = accounts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );
  const hasFilter =
    filters.search.trim() !== '' ||
    filters.role !== 'all' ||
    filters.status !== 'all';

  return (
    <div className="flex flex-col lg:flex-row">
      <HrSidebar />

      <div className="flex flex-1 flex-col gap-5 px-4 py-6 sm:px-8 lg:py-7">
        {/* Header */}
        <div>
          <h1 className="text-[28px] font-bold leading-tight text-[#243447]">
            Tài khoản
          </h1>
          <p className="mt-1 text-[14px] text-[#526478]">
            Quản lý tài khoản và quyền truy cập hệ thống
          </p>
        </div>

        {toastMessage ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-[10px] border border-[#49a5c1]/30 bg-[#e6faff] px-4 py-2.5 text-[14px] font-medium text-[#247b95]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        ) : null}

        {/* Các thẻ thống kê tài khoản */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex h-[126px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <User className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
            <p className="text-[32px] font-bold leading-none text-[#247b95]">
              {String(stats.total).padStart(2, '0')}
            </p>
            <p className="text-[13px] text-[#526478]">Tổng tài khoản</p>
          </div>

          <div className="flex h-[126px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <CheckCircle2 className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
            <p className="text-[32px] font-bold leading-none text-[#247b95]">
              {String(stats.active).padStart(2, '0')}
            </p>
            <p className="text-[13px] text-[#526478]">Đang hoạt động</p>
          </div>

          <div className="flex h-[126px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <UserMinus className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
            <p className="text-[32px] font-bold leading-none text-[#247b95]">
              {String(stats.locked).padStart(2, '0')}
            </p>
            <p className="text-[13px] text-[#526478]">Đã khóa</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-[40px] w-full items-center rounded-[8px] border border-[#dce3ea] bg-white px-3 sm:w-[300px]">
            <Search className="mr-2 h-4 w-4 shrink-0 text-[#526478]" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              placeholder="Tìm theo tên, mã NV, số điện thoại..."
              className="w-full bg-transparent text-[14px] text-[#243447] placeholder:text-[#64748b] focus:outline-none"
            />
          </div>

          <div className="relative">
            <select
              aria-label="Lọc theo vai trò"
              value={filters.role}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  role: e.target.value as AccountRole | 'all',
                })
              }
              className="h-[40px] w-[180px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              <option value="all">Vai trò</option>
              {ACCOUNT_ROLE_OPTIONS.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>

          <div className="relative">
            <select
              aria-label="Lọc theo trạng thái"
              value={filters.status}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  status: e.target.value as AccountStatus | 'all',
                })
              }
              className="h-[40px] w-[180px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              <option value="all">Trạng thái</option>
              {ACCOUNT_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>

          {hasFilter ? (
            <button
              type="button"
              onClick={() => setFilters(INITIAL_FILTERS)}
              className="inline-flex h-[40px] cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium text-[#247b95] hover:bg-[#e6faff]"
            >
              <X className="h-4 w-4" />
              <span>Xóa bộ lọc</span>
            </button>
          ) : null}
        </div>

        {/* Table Section */}
        {status === 'loading' ? (
          <LoadingState variant="page" label="Đang tải danh sách tài khoản..." />
        ) : status === 'error' ? (
          <ErrorState
            title="Không thể tải danh sách tài khoản"
            message={errorMessage}
            onRetry={() => void loadAccounts(filters)}
          />
        ) : accounts.length === 0 ? (
          <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <EmptyState
              title="Không có tài khoản phù hợp"
              description="Không tìm thấy tài khoản nào khớp với bộ lọc hiện tại."
              action={
                hasFilter ? (
                  <button
                    type="button"
                    onClick={() => setFilters(INITIAL_FILTERS)}
                    className="cursor-pointer rounded-lg bg-[#49a5c1] px-4 py-2 text-sm font-medium text-white hover:bg-[#3d94af]"
                  >
                    Đặt lại bộ lọc
                  </button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <div
            ref={menuContainerRef}
            className="rounded-[12px] bg-white p-5 shadow-[0_1px_2px_rgba(36,52,71,0.03)]"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                  <tr className="bg-[#f3f6f9] text-[13px] font-semibold text-[#526478]">
                    <th className="rounded-l-md px-4 py-3">Mã NV</th>
                    <th className="px-4 py-3">Nhân viên</th>
                    <th className="px-4 py-3">Số điện thoại</th>
                    <th className="px-4 py-3">Vai trò</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3">Ngày cập nhật</th>
                    <th className="w-12 rounded-r-md px-3 py-3 text-right">
                      <span className="sr-only">Thao tác</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[14px] text-[#243447]">
                  {pageItems.map((acc) => {
                    const isMenuOpen = openMenuId === acc.id;
                    const canChangeRole = currentRole === 'ADMIN' && isMockMode;
                    const canManageProtectedAccount =
                      currentRole === 'ADMIN' ||
                      !['Kế toán', 'Quản trị viên'].includes(acc.role);
                    return (
                      <tr
                        key={acc.id}
                        onClick={() => setDetailTarget(acc)}
                        className="h-[56px] cursor-pointer transition-colors hover:bg-[#f5f7fa]/70"
                      >
                        <td className="px-4 font-medium">{acc.employeeCode}</td>
                        <td className="px-4">{acc.employeeName}</td>
                        <td className="px-4">{acc.phone}</td>
                        <td className="px-4">{acc.role}</td>
                        <td className="px-4">
                          <span
                            className={`font-medium ${
                              acc.status === 'active'
                                ? 'text-[#247b95]'
                                : 'text-[#dc5252]'
                            }`}
                          >
                            {acc.statusLabel}
                          </span>
                        </td>
                        <td className="px-4 text-[#526478]">{acc.updatedAt}</td>
                        <td
                          className="relative px-3 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            aria-label={`Thao tác tài khoản ${acc.employeeCode}`}
                            onClick={() =>
                              setOpenMenuId((prev) =>
                                prev === acc.id ? null : acc.id,
                              )
                            }
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#526478] hover:bg-slate-100 hover:text-[#243447]"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>

                          {isMenuOpen ? (
                            <div className="absolute top-12 right-3 z-30 w-48 rounded-[10px] border border-slate-100 bg-white py-1.5 text-left shadow-xl">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setDetailTarget(acc);
                                }}
                                className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#243447] hover:bg-[#f5f7fa]"
                              >
                                <Eye className="h-4 w-4 text-[#247b95]" />
                                <span>Xem chi tiết</span>
                              </button>
                              {canChangeRole ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setRoleTarget(acc);
                                  }}
                                  className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#243447] hover:bg-[#f5f7fa]"
                                >
                                  <Shield className="h-4 w-4 text-[#247b95]" />
                                  <span>Thay đổi vai trò</span>
                                </button>
                              ) : null}
                              {canManageProtectedAccount ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setResetTarget(acc);
                                    }}
                                    className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#243447] hover:bg-[#f5f7fa]"
                                  >
                                    <KeyRound className="h-4 w-4 text-[#247b95]" />
                                    <span>Đặt lại mật khẩu</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setLockTarget(acc);
                                    }}
                                    className={`flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[13px] ${
                                      acc.status === 'active'
                                        ? 'text-[#dc5252] hover:bg-[#dc5252]/5'
                                        : 'text-[#247b95] hover:bg-[#f5f7fa]'
                                    }`}
                                  >
                                    {acc.status === 'active' ? (
                                      <>
                                        <Lock className="h-4 w-4" />
                                        <span>Khóa tài khoản</span>
                                      </>
                                    ) : (
                                      <>
                                        <Unlock className="h-4 w-4" />
                                        <span>Mở khóa tài khoản</span>
                                      </>
                                    )}
                                  </button>
                                </>
                              ) : null}
                            </div>
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between pt-2 text-[13px] text-[#526478]">
              <p>
                Hiển thị {pageItems.length}/{accounts.length} tài khoản
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-slate-100 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-medium text-[#243447]">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-slate-100 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <AccountDetailModal
        isOpen={detailTarget !== null}
        account={detailTarget}
        onClose={() => setDetailTarget(null)}
      />

      <ChangeRoleModal
        isOpen={roleTarget !== null}
        account={roleTarget}
        onClose={() => setRoleTarget(null)}
        onSave={handleSaveRole}
      />

      <AccountResetPasswordModal
        isOpen={resetTarget !== null}
        account={resetTarget}
        onClose={() => setResetTarget(null)}
        onSubmit={handleResetPassword}
      />

      <ToggleAccountLockModal
        isOpen={lockTarget !== null}
        account={lockTarget}
        onClose={() => setLockTarget(null)}
        onConfirm={handleToggleLock}
      />
    </div>
  );
}
