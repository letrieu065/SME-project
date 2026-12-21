import { CheckCircle2, ChevronDown, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { CreateEmployeeModal } from '../components/employees/CreateEmployeeModal';
import { EditEmployeeModal } from '../components/employees/EditEmployeeModal';
import { EmployeeFilterBar } from '../components/employees/EmployeeFilterBar';
import { EmployeeStatsGrid } from '../components/employees/EmployeeStatsGrid';
import { EmployeeTable } from '../components/employees/EmployeeTable';
import { HrSidebar } from '../components/employees/HrSidebar';
import { ResetPasswordModal } from '../components/employees/ResetPasswordModal';
import { employeeService } from '../services/employeeService';
import type { AsyncStatus } from '../types/common';
import type { PortalRole } from '../types/auth';
import type {
  CreateEmployeePayload,
  EmployeeFilterParams,
  EmployeeRecord,
  EmployeeStats,
  UpdateEmployeePayload,
} from '../types/employee';

const INITIAL_FILTERS: EmployeeFilterParams = {
  search: '',
  status: 'all',
  department: 'all',
  jobTitle: 'all',
  role: 'all',
};

const INITIAL_STATS: EmployeeStats = {
  total: 0,
  active: 0,
  onLeave: 0,
  inactive: 0,
};

interface EmployeesPageProps {
  currentRole?: PortalRole;
}

export function EmployeesPage({ currentRole = 'HR' }: EmployeesPageProps) {
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [stats, setStats] = useState<EmployeeStats>(INITIAL_STATS);
  const [filters, setFilters] = useState<EmployeeFilterParams>(INITIAL_FILTERS);

  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [editingEmployee, setEditingEmployee] = useState<EmployeeRecord | null>(null);
  const [resetTarget, setResetTarget] = useState<EmployeeRecord | null>(null);

  const loadEmployees = useCallback(async (activeFilters: EmployeeFilterParams) => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const res = await employeeService.getEmployees(activeFilters);
      setEmployees(res.items);
      setStats(res.stats);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Không thể tải danh sách nhân viên.',
      );
    }
  }, []);

  useEffect(() => {
    void loadEmployees(filters);
  }, [filters, loadEmployees]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleCreateEmployee = async (payload: CreateEmployeePayload) => {
    const created = await employeeService.createEmployee(payload);
    setToastMessage(
      created.emailDeliveryStatus === 'PENDING_RETRY'
        ? `Tài khoản ${created.fullName} (${created.code}) đã tạo nhưng email chưa gửi được. Vui lòng gửi lại mật khẩu.`
        : `Đã tạo tài khoản cho ${created.fullName} (${created.code}) và gửi mật khẩu tạm thời qua email.`,
    );
    await loadEmployees(filters);
  };

  const handleEditEmployee = async (
    employeeId: string,
    payload: UpdateEmployeePayload,
  ) => {
    const updated = await employeeService.updateEmployee(employeeId, payload);
    setToastMessage(`Đã cập nhật thông tin nhân viên ${updated.fullName}.`);
    await loadEmployees(filters);
  };

  const handleResetPassword = async (employeeId: string, newPassword: string) => {
    const result = await employeeService.resetEmployeePassword({
      employeeId,
      newPassword,
    });
    setToastMessage(result.message);
  };

  const handleExportCsv = () => {
    if (employees.length === 0) return;
    const header = [
      'Tên nhân viên',
      'Mã NV',
      'Số điện thoại',
      'Email',
      'Vai trò',
      'Phòng ban',
      'Chức danh',
      'Ngày vào làm',
      'Trạng thái',
    ];
    const rows = employees.map((emp) => [
      emp.fullName,
      emp.code,
      emp.phone,
      emp.email,
      emp.role,
      emp.department,
      emp.jobTitle,
      emp.joinDate,
      emp.statusLabel,
    ]);
    const csvContent =
      '\uFEFF' +
      [header, ...rows]
        .map((cols) =>
          cols.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','),
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'danh-sach-nhan-vien.csv';
    anchor.click();
    URL.revokeObjectURL(url);
    setToastMessage('Đã xuất danh sách nhân viên ra file CSV.');
  };

  return (
    <div className="flex flex-col lg:flex-row">
      <HrSidebar />

      <div className="flex flex-1 flex-col gap-5 px-4 py-6 sm:px-8 lg:py-7">
        {/* Page Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-bold leading-tight text-[#243447]">
              Nhân sự
            </h1>
            <p className="mt-1 text-[14px] font-normal text-[#526478]">
              Quản lý hồ sơ nhân viên
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={employees.length === 0}
              className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>Xuất file</span>
              <ChevronDown className="h-4 w-4 text-[#526478]" />
            </button>

            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#1e687f]"
            >
              <Plus className="h-4 w-4" />
              <span>Tạo mới</span>
            </button>
          </div>
        </div>

        {/* Success Toast */}
        {toastMessage ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-[10px] border border-[#49a5c1]/30 bg-[#e6faff] px-4 py-2.5 text-[14px] font-medium text-[#247b95]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        ) : null}

        {/* Stat Cards */}
        <EmployeeStatsGrid stats={stats} />

        {/* Filter Bar */}
        <EmployeeFilterBar
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(INITIAL_FILTERS)}
        />

        {/* Table Content */}
        {status === 'loading' ? (
          <LoadingState variant="page" label="Đang tải danh sách nhân viên..." />
        ) : status === 'error' ? (
          <ErrorState
            title="Không thể tải danh sách nhân viên"
            message={errorMessage}
            onRetry={() => void loadEmployees(filters)}
          />
        ) : (
          <EmployeeTable
            employees={employees}
            totalCount={stats.total}
            currentRole={currentRole}
            onEdit={(emp) => setEditingEmployee(emp)}
            onResetPassword={(emp) => setResetTarget(emp)}
            onClearFilters={() => setFilters(INITIAL_FILTERS)}
          />
        )}
      </div>

      {/* Modals */}
      <CreateEmployeeModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        currentRole={currentRole}
        onSubmit={handleCreateEmployee}
      />

      <EditEmployeeModal
        isOpen={editingEmployee !== null}
        employee={editingEmployee}
        section="all"
        currentRole={currentRole}
        onClose={() => setEditingEmployee(null)}
        onSubmit={handleEditEmployee}
      />

      <ResetPasswordModal
        isOpen={resetTarget !== null}
        employee={resetTarget}
        onClose={() => setResetTarget(null)}
        onSubmit={handleResetPassword}
      />
    </div>
  );
}
