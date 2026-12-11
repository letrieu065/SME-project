import { ChevronDown, Search, X } from 'lucide-react';
import {
  DEPARTMENT_OPTIONS,
  JOB_TITLE_OPTIONS,
  ROLE_OPTIONS,
  STATUS_OPTIONS,
} from '../../data/employeesMock';
import type {
  EmployeeFilterParams,
  EmployeeRole,
  EmployeeStatus,
} from '../../types/employee';

interface EmployeeFilterBarProps {
  filters: EmployeeFilterParams;
  onChange: (next: EmployeeFilterParams) => void;
  onReset: () => void;
}

export function EmployeeFilterBar({
  filters,
  onChange,
  onReset,
}: EmployeeFilterBarProps) {
  const hasActiveFilter =
    filters.search.trim() !== '' ||
    filters.status !== 'all' ||
    filters.department !== 'all' ||
    filters.jobTitle !== 'all' ||
    filters.role !== 'all';

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search Input */}
      <div className="relative flex h-[40px] w-full items-center rounded-[8px] border border-[#dce3ea] bg-white px-3 sm:w-[300px]">
        <Search className="mr-2 h-4 w-4 shrink-0 text-[#526478]" />
        <input
          type="text"
          value={filters.search}
          onChange={(event) =>
            onChange({ ...filters, search: event.target.value })
          }
          placeholder="Tìm theo tên, mã NV, số điện thoại..."
          aria-label="Tìm theo tên, mã NV, số điện thoại"
          className="w-full bg-transparent text-[14px] text-[#243447] placeholder:text-[#64748b] focus:outline-none"
        />
      </div>

      {/* Status Filter */}
      <div className="relative">
        <select
          aria-label="Lọc theo trạng thái"
          value={filters.status}
          onChange={(event) =>
            onChange({
              ...filters,
              status: event.target.value as EmployeeStatus | 'all',
            })
          }
          className="h-[40px] w-[160px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
        >
          <option value="all">Trạng thái</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
      </div>

      {/* Department Filter */}
      <div className="relative">
        <select
          aria-label="Lọc theo phòng ban"
          value={filters.department}
          onChange={(event) =>
            onChange({ ...filters, department: event.target.value })
          }
          className="h-[40px] w-[160px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
        >
          <option value="all">Phòng ban</option>
          {DEPARTMENT_OPTIONS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
      </div>

      {/* Job Title Filter */}
      <div className="relative">
        <select
          aria-label="Lọc theo chức danh"
          value={filters.jobTitle}
          onChange={(event) =>
            onChange({ ...filters, jobTitle: event.target.value })
          }
          className="h-[40px] w-[160px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
        >
          <option value="all">Chức danh</option>
          {JOB_TITLE_OPTIONS.map((title) => (
            <option key={title} value={title}>
              {title}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
      </div>

      {/* Role Filter */}
      <div className="relative">
        <select
          aria-label="Lọc theo vai trò"
          value={filters.role}
          onChange={(event) =>
            onChange({
              ...filters,
              role: event.target.value as EmployeeRole | 'all',
            })
          }
          className="h-[40px] w-[160px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
        >
          <option value="all">Vai trò</option>
          {ROLE_OPTIONS.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
      </div>

      {hasActiveFilter ? (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-[40px] cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium text-[#247b95] transition-colors hover:bg-[#e6faff]"
        >
          <X className="h-4 w-4" />
          <span>Xóa bộ lọc</span>
        </button>
      ) : null}
    </div>
  );
}
