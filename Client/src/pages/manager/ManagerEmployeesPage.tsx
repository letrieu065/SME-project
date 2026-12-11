import { Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { MOCK_MANAGER_DEPARTMENT } from '../../data/managerMock';
import { managerService } from '../../services/managerService';
import type { AuthUser } from '../../types/auth';
import type { AsyncStatus } from '../../types/common';
import type { EmployeeRecord, EmployeeStatus } from '../../types/employee';

interface ManagerEmployeesPageProps {
  user: AuthUser | null;
}

function getEmployeeStatusTextClass(status: EmployeeStatus): string {
  switch (status) {
    case 'active':
      return 'text-[#16724d]';
    case 'on_leave':
      return 'text-[#92400e]';
    case 'inactive':
      return 'text-[#dc5252]';
  }
}

export function ManagerEmployeesPage({ user }: ManagerEmployeesPageProps) {
  const department = user?.department?.trim() || MOCK_MANAGER_DEPARTMENT;

  const [search, setSearch] = useState<string>('');
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const loadEmployees = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const result = await managerService.getDepartmentEmployees({
        search,
        department,
      });
      setEmployees(result.items);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Không thể tải danh sách nhân viên phòng ban.',
      );
    }
  }, [department, search]);

  useEffect(() => {
    void loadEmployees();
  }, [loadEmployees]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <p className="text-[14px] font-medium text-[#247b95]">
          MANAGER · Phạm vi phòng ban của bạn
        </p>
        <h1 className="mt-2 text-[28px] font-semibold leading-tight text-[#243447]">
          Nhân viên phòng mình
        </h1>
        <p className="mt-1.5 text-[15px] font-normal text-[#526478]">
          Xem thông tin nhân viên thuộc phòng ban được phân quyền.
        </p>
      </div>

      {/* Employees Card */}
      <section className="overflow-hidden rounded-[12px] border border-[#e0e6ed] bg-white">
        <div className="p-6 pb-5">
          <h2 className="text-[18px] font-semibold text-[#243447]">
            Phòng {department}
          </h2>

          <div className="relative mt-4 max-w-[320px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Tìm tên hoặc mã nhân viên"
              aria-label="Tìm tên hoặc mã nhân viên"
              className="h-[40px] w-full rounded-[8px] border border-[#e0e6ed] bg-white pr-3 pl-9 text-[14px] text-[#243447] placeholder:text-[#526478] focus:border-[#247b95] focus:ring-2 focus:ring-[#247b95]/20 focus:outline-none"
            />
          </div>
        </div>

        {status === 'loading' ? (
          <div className="p-6 pt-2">
            <LoadingState label="Đang tải danh sách nhân viên..." />
          </div>
        ) : status === 'error' ? (
          <div className="p-6 pt-2">
            <ErrorState
              title="Lỗi tải danh sách nhân viên"
              message={errorMessage}
              onRetry={loadEmployees}
            />
          </div>
        ) : employees.length === 0 ? (
          <div className="p-6 pt-2">
            <EmptyState
              compact
              title="Không tìm thấy nhân viên"
              description={
                search.trim()
                  ? `Không có nhân viên nào khớp với "${search.trim()}" trong phòng ${department}.`
                  : `Chưa có nhân viên nào thuộc phòng ${department}.`
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="h-[48px] bg-[#f5f7fa] text-[14px] font-semibold text-[#526478]">
                  <th className="px-6">Mã NV</th>
                  <th className="px-6">Họ và tên</th>
                  <th className="px-6">Phòng ban</th>
                  <th className="px-6">Chức danh</th>
                  <th className="px-6">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e6ed] bg-white text-[14px]">
                {employees.map((emp) => (
                  <tr key={emp.id} className="h-[64px] hover:bg-[#f5f7fa]/50">
                    <td className="px-6 text-[#243447]">{emp.code}</td>
                    <td className="px-6 text-[#243447]">{emp.fullName}</td>
                    <td className="px-6 text-[#243447]">{emp.department}</td>
                    <td className="px-6 text-[#243447]">{emp.jobTitle}</td>
                    <td
                      className={`px-6 font-medium ${getEmployeeStatusTextClass(
                        emp.status,
                      )}`}
                    >
                      {emp.statusLabel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
