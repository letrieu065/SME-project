import { ChevronLeft, ChevronRight, Eye, KeyRound, MoreHorizontal, Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { EmployeeRecord } from '../../types/employee';
import type { PortalRole } from '../../types/auth';
import { EmptyState } from '../common/EmptyState';

interface EmployeeTableProps {
  employees: EmployeeRecord[];
  totalCount: number;
  currentRole: PortalRole;
  onEdit: (employee: EmployeeRecord) => void;
  onResetPassword: (employee: EmployeeRecord) => void;
  onClearFilters?: () => void;
}

const PAGE_SIZE = 10;

export function EmployeeTable({
  employees,
  totalCount,
  currentRole,
  onEdit,
  onResetPassword,
  onClearFilters,
}: EmployeeTableProps) {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  const totalPages = Math.max(1, Math.ceil(employees.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageItems = employees.slice(startIndex, startIndex + PAGE_SIZE);

  useEffect(() => {
    setCurrentPage(1);
  }, [employees.length]);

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

  if (employees.length === 0) {
    return (
      <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
        <EmptyState
          title="Không tìm thấy nhân viên phù hợp"
          description="Thử thay đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc hiện tại."
          action={
            onClearFilters ? (
              <button
                type="button"
                onClick={onClearFilters}
                className="cursor-pointer rounded-lg bg-[#49a5c1] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#3d94af]"
              >
                Đặt lại bộ lọc
              </button>
            ) : undefined
          }
        />
      </div>
    );
  }

  return (
    <div
      ref={menuContainerRef}
      className="rounded-[12px] bg-white p-5 shadow-[0_1px_2px_rgba(36,52,71,0.03)]"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <thead>
            <tr className="bg-[#f3f6f9] text-[13px] font-semibold text-[#526478]">
              <th className="rounded-l-md px-4 py-3">Tên nhân viên</th>
              <th className="px-4 py-3">Mã NV</th>
              <th className="px-4 py-3">Số điện thoại</th>
              <th className="px-4 py-3">Vai trò</th>
              <th className="px-4 py-3">Phòng ban</th>
              <th className="px-4 py-3">Chức danh</th>
              <th className="px-4 py-3">Ngày vào làm</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="w-12 rounded-r-md px-3 py-3 text-right">
                <span className="sr-only">Thao tác</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[14px] text-[#243447]">
            {pageItems.map((emp) => {
              const isMenuOpen = openMenuId === emp.id;
              const canEdit = currentRole === 'ADMIN' ||
                !['Nhân sự', 'Kế toán', 'Admin'].includes(emp.role);
              const canResetPassword = currentRole === 'ADMIN' ||
                !['Kế toán', 'Admin'].includes(emp.role);
              return (
                <tr
                  key={emp.id}
                  onClick={() => navigate(`/employees/${emp.id}`)}
                  className="h-[56px] cursor-pointer transition-colors hover:bg-[#f5f7fa]/70"
                >
                  <td className="px-4 font-medium text-[#243447]">{emp.fullName}</td>
                  <td className="px-4 text-[#526478]">{emp.code}</td>
                  <td className="px-4 text-[#243447]">{emp.phone}</td>
                  <td className="px-4 text-[#243447]">{emp.role}</td>
                  <td className="px-4 text-[#243447]">{emp.department}</td>
                  <td className="px-4 text-[#243447]">{emp.jobTitle}</td>
                  <td className="px-4 text-[#526478]">{emp.joinDate}</td>
                  <td className="px-4">
                    <span
                      className={
                        emp.status === 'active'
                          ? 'text-[#243447]'
                          : emp.status === 'on_leave'
                            ? 'font-medium text-[#e6a23c]'
                            : 'text-[#8590a4]'
                      }
                    >
                      {emp.statusLabel}
                    </span>
                  </td>
                  <td
                    className="relative px-3 text-right"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <button
                      type="button"
                      aria-label={`Thao tác với ${emp.fullName}`}
                      onClick={() =>
                        setOpenMenuId((prev) => (prev === emp.id ? null : emp.id))
                      }
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#526478] transition-colors hover:bg-slate-100 hover:text-[#243447]"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>

                    {isMenuOpen ? (
                      <div className="absolute top-12 right-3 z-30 w-48 rounded-[10px] border border-slate-100 bg-white py-1.5 text-left shadow-xl">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            navigate(`/employees/${emp.id}`);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#243447] transition-colors hover:bg-[#f5f7fa]"
                        >
                          <Eye className="h-4 w-4 text-[#247b95]" />
                          <span>Xem hồ sơ</span>
                        </button>
                        {canEdit ? (
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onEdit(emp);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#243447] transition-colors hover:bg-[#f5f7fa]"
                          >
                            <Pencil className="h-4 w-4 text-[#247b95]" />
                            <span>Chỉnh sửa</span>
                          </button>
                        ) : null}
                        {canResetPassword ? (
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onResetPassword(emp);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#243447] transition-colors hover:bg-[#f5f7fa]"
                          >
                            <KeyRound className="h-4 w-4 text-[#247b95]" />
                            <span>Đặt lại mật khẩu</span>
                          </button>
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

      {/* Footer & Pagination */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2 text-[13px] text-[#526478]">
        <p>
          Hiển thị {String(pageItems.length).padStart(2, '0')}/
          {String(totalCount).padStart(2, '0')} nhân viên
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            aria-label="Trang trước"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#526478] transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-medium text-[#243447]">
            {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            aria-label="Trang sau"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#526478] transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
