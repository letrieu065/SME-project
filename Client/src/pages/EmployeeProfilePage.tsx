import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { ContractPreviewModal } from '../components/employees/ContractPreviewModal';
import { EditEmployeeModal } from '../components/employees/EditEmployeeModal';
import { HrSidebar } from '../components/employees/HrSidebar';
import { employeeService } from '../services/employeeService';
import type { AsyncStatus } from '../types/common';
import type {
  EmployeeContractSummary,
  EmployeeProfileSection,
  EmployeeRecord,
  UpdateEmployeePayload,
} from '../types/employee';
import type { PortalRole } from '../types/auth';

type ProfileTabKey = 'personal' | 'work' | 'leave' | 'contracts';

const PROFILE_TABS: Array<{ key: ProfileTabKey; label: string }> = [
  { key: 'personal', label: 'Cá nhân' },
  { key: 'work', label: 'Công việc' },
  { key: 'leave', label: 'Nghỉ phép' },
  { key: 'contracts', label: 'Hợp đồng' },
];

interface EmployeeProfilePageProps {
  currentRole?: PortalRole;
}

export function EmployeeProfilePage({ currentRole = 'HR' }: EmployeeProfilePageProps) {
  const { employeeId } = useParams<{ employeeId: string }>();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState<EmployeeRecord | null>(null);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [activeTab, setActiveTab] = useState<ProfileTabKey>('personal');
  const [editSection, setEditSection] = useState<EmployeeProfileSection | null>(null);
  const [previewContract, setPreviewContract] =
    useState<EmployeeContractSummary | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');

  const loadProfile = useCallback(async () => {
    if (!employeeId) {
      setEmployee(null);
      setStatus('success');
      return;
    }
    setStatus('loading');
    setErrorMessage('');
    try {
      const record = await employeeService.getEmployeeById(employeeId);
      setEmployee(record);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tải hồ sơ nhân viên.',
      );
    }
  }, [employeeId]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const canEditEmployee = currentRole === 'ADMIN' ||
    (employee !== null && !['Nhân sự', 'Kế toán', 'Admin'].includes(employee.role));

  const handleUpdateProfile = async (
    id: string,
    payload: UpdateEmployeePayload,
  ) => {
    const updated = await employeeService.updateEmployee(id, payload);
    setEmployee(updated);
    setToastMessage('Đã cập nhật hồ sơ nhân viên thành công.');
  };

  return (
    <div className="flex flex-col lg:flex-row">
      <HrSidebar />

      <div className="flex flex-1 flex-col gap-5 px-4 py-6 sm:px-8 lg:py-7">
        {/* Top Back Link & Title */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/employees"
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#247b95] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Danh sách nhân viên</span>
            </Link>
            <h1 className="mt-1.5 text-[28px] font-bold leading-tight text-[#243447]">
              Hồ sơ nhân viên
            </h1>
          </div>

          {employee && canEditEmployee ? (
            <button
              type="button"
              onClick={() => setEditSection('all')}
              className="h-[40px] cursor-pointer rounded-[8px] bg-[#247b95] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e687f]"
            >
              Chỉnh sửa hồ sơ
            </button>
          ) : null}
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

        {status === 'loading' ? (
          <LoadingState variant="page" label="Đang tải hồ sơ nhân viên..." />
        ) : status === 'error' ? (
          <ErrorState
            title="Không thể tải hồ sơ"
            message={errorMessage}
            onRetry={loadProfile}
          />
        ) : !employee ? (
          <div className="rounded-[12px] bg-white p-6">
            <EmptyState
              title="Không tìm thấy hồ sơ nhân viên"
              description="Nhân viên bạn tìm kiếm không tồn tại hoặc đã bị xóa."
              action={
                <button
                  type="button"
                  onClick={() => navigate('/employees')}
                  className="cursor-pointer rounded-lg bg-[#247b95] px-4 py-2 text-sm font-medium text-white hover:bg-[#1e687f]"
                >
                  Quay lại danh sách
                </button>
              }
            />
          </div>
        ) : (
          <>
            {/* Summary Banner Card */}
            <div className="flex flex-wrap items-center gap-5 rounded-[12px] bg-white p-5 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
              <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-[12px] bg-[#247b95] text-[24px] font-bold text-white">
                {employee.initials}
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-[20px] font-bold text-[#243447]">
                    {employee.fullName}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
                      employee.status === 'active'
                        ? 'bg-[#dcfce7] text-[#15803d]'
                        : employee.status === 'on_leave'
                          ? 'bg-[#fef3c7] text-[#b45309]'
                          : 'bg-slate-100 text-[#526478]'
                    }`}
                  >
                    {employee.status === 'active'
                      ? 'Đang làm việc'
                      : employee.statusLabel}
                  </span>
                </div>
                <p className="text-[14px] text-[#526478]">
                  {employee.code} &nbsp;•&nbsp; Phòng {employee.department}
                </p>
                <p className="text-[14px] text-[#526478]">
                  {employee.phone} &nbsp;•&nbsp; {employee.email}
                </p>
              </div>
            </div>

            {/* Tabs Navigation */}
            <div className="flex items-center gap-8 overflow-x-auto rounded-[12px] bg-white px-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
              {PROFILE_TABS.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`cursor-pointer border-b-2 py-3.5 text-[14px] whitespace-nowrap transition-colors ${
                      isActive
                        ? 'border-[#247b95] font-semibold text-[#247b95]'
                        : 'border-transparent font-normal text-[#526478] hover:text-[#243447]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            {activeTab === 'personal' ? (
              <div className="flex flex-col gap-4">
                {/* Basic Info Card */}
                <section className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="text-[16px] font-semibold text-[#243447]">
                      Thông tin cơ bản
                    </h3>
                    {canEditEmployee ? <button
                      type="button"
                      onClick={() => setEditSection('basic')}
                      className="h-9 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[13px] font-medium text-[#243447] transition-colors hover:bg-slate-50"
                    >
                      Sửa
                    </button> : null}
                  </div>
                  <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2">
                    <div className="flex items-center gap-6">
                      <span className="w-32 text-[14px] text-[#526478]">Họ và tên</span>
                      <span className="text-[14px] font-medium text-[#243447]">
                        {employee.fullName}
                      </span>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className="w-32 text-[14px] text-[#526478]">Mã nhân viên</span>
                      <span className="text-[14px] font-medium text-[#243447]">
                        {employee.code}
                      </span>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className="w-32 text-[14px] text-[#526478]">Ngày sinh</span>
                      <span className="text-[14px] text-[#243447]">
                        {employee.dateOfBirth || '—'}
                      </span>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className="w-32 text-[14px] text-[#526478]">Giới tính</span>
                      <span className="text-[14px] text-[#243447]">
                        {employee.gender}
                      </span>
                    </div>
                  </div>
                </section>

                {/* Contact Info Card */}
                <section className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="text-[16px] font-semibold text-[#243447]">
                      Thông tin liên hệ
                    </h3>
                    {canEditEmployee ? <button
                      type="button"
                      onClick={() => setEditSection('contact')}
                      className="h-9 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[13px] font-medium text-[#243447] transition-colors hover:bg-slate-50"
                    >
                      Sửa
                    </button> : null}
                  </div>
                  <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2">
                    <div className="flex items-center gap-6">
                      <span className="w-32 text-[14px] text-[#526478]">Email</span>
                      <span className="text-[14px] text-[#243447]">
                        {employee.email}
                      </span>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className="w-32 text-[14px] text-[#526478]">
                        Số điện thoại
                      </span>
                      <span className="text-[14px] text-[#243447]">
                        {employee.phone}
                      </span>
                    </div>
                    <div className="flex items-center gap-6 sm:col-span-2">
                      <span className="w-32 text-[14px] text-[#526478]">Địa chỉ</span>
                      <span className="text-[14px] text-[#243447]">
                        {employee.address || 'Chưa cập nhật'}
                      </span>
                    </div>
                  </div>
                </section>

                {/* Identity Docs Card */}
                <section className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="text-[16px] font-semibold text-[#243447]">
                      Giấy tờ cá nhân
                    </h3>
                    {canEditEmployee ? <button
                      type="button"
                      onClick={() => setEditSection('identity')}
                      className="h-9 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[13px] font-medium text-[#243447] transition-colors hover:bg-slate-50"
                    >
                      Sửa
                    </button> : null}
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="w-32 text-[14px] text-[#526478]">CCCD</span>
                    <span className="text-[14px] text-[#243447]">
                      {employee.citizenId || 'Chưa cập nhật'}
                    </span>
                  </div>
                </section>
              </div>
            ) : null}

            {activeTab === 'work' ? (
              <section className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-[16px] font-semibold text-[#243447]">
                    Thông tin công việc
                  </h3>
                  {canEditEmployee ? <button
                    type="button"
                    onClick={() => setEditSection('work')}
                    className="h-9 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[13px] font-medium text-[#243447] transition-colors hover:bg-slate-50"
                  >
                    Sửa
                  </button> : null}
                </div>
                <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2">
                  <div className="flex items-center gap-6">
                    <span className="w-32 text-[14px] text-[#526478]">Phòng ban</span>
                    <span className="text-[14px] text-[#243447]">
                      {employee.department}
                    </span>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="w-32 text-[14px] text-[#526478]">Ngày vào làm</span>
                    <span className="text-[14px] text-[#243447]">
                      {employee.joinDate || '—'}
                    </span>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="w-32 text-[14px] text-[#526478]">Chức danh</span>
                    <span className="text-[14px] text-[#243447]">
                      {employee.jobTitle}
                    </span>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="w-32 text-[14px] text-[#526478]">Vai trò</span>
                    <span className="text-[14px] text-[#243447]">{employee.role}</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="w-32 text-[14px] text-[#526478]">Trạng thái</span>
                    <span className="text-[14px] text-[#243447]">
                      {employee.status === 'active'
                        ? 'Đang làm việc'
                        : employee.statusLabel}
                    </span>
                  </div>
                </div>
              </section>
            ) : null}

            {activeTab === 'leave' ? (
              <section className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                <h3 className="border-b border-slate-100 pb-4 text-[16px] font-semibold text-[#243447]">
                  Thông tin phép năm
                </h3>
                <div className="mt-5 max-w-[280px] rounded-[10px] bg-[#f5f7fa] p-5">
                  <p className="text-[13px] text-[#526478]">Số ngày phép năm còn lại</p>
                  <p className="mt-2 text-[28px] font-bold text-[#247b95]">
                    {employee.remainingLeaveDays} ngày
                  </p>
                  <p className="mt-1.5 text-[12px] text-[#526478]">
                    Tính theo quỹ phép năm hiện hành
                  </p>
                </div>
              </section>
            ) : null}

            {activeTab === 'contracts' ? (
              <section className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                <h3 className="mb-4 text-[16px] font-semibold text-[#243447]">
                  Hợp đồng lao động
                </h3>

                {employee.contracts.length === 0 ? (
                  <EmptyState
                    compact
                    title="Chưa có hợp đồng lao động"
                    description="Nhân viên này hiện chưa có hợp đồng nào được gắn trong hệ thống."
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] border-collapse text-left text-[14px]">
                      <thead>
                        <tr className="bg-[#f3f6f9] text-[13px] font-semibold text-[#526478]">
                          <th className="rounded-l-md px-4 py-3">Mã hợp đồng</th>
                          <th className="px-4 py-3">Loại hợp đồng</th>
                          <th className="px-4 py-3">Ngày bắt đầu</th>
                          <th className="px-4 py-3">Ngày kết thúc</th>
                          <th className="rounded-r-md px-4 py-3">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-[#243447]">
                        {employee.contracts.map((contract) => (
                          <tr key={contract.id} className="h-[52px]">
                            <td className="px-4 font-medium">{contract.code}</td>
                            <td className="px-4">{contract.type}</td>
                            <td className="px-4">{contract.startDate}</td>
                            <td className="px-4">{contract.endDate}</td>
                            <td className="px-4">
                              <button
                                type="button"
                                onClick={() => setPreviewContract(contract)}
                                className="cursor-pointer font-medium text-[#247b95] hover:underline"
                              >
                                Xem
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ) : null}
          </>
        )}
      </div>

      {/* Edit Modal */}
      <EditEmployeeModal
        isOpen={editSection !== null}
        employee={employee}
        section={editSection ?? 'all'}
        currentRole={currentRole}
        onClose={() => setEditSection(null)}
        onSubmit={handleUpdateProfile}
      />

      {/* Contract Preview Modal */}
      <ContractPreviewModal
        isOpen={previewContract !== null}
        contract={previewContract}
        employeeName={employee?.fullName ?? ''}
        onClose={() => setPreviewContract(null)}
      />
    </div>
  );
}
