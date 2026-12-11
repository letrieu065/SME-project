import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  FileCheck2,
  FileX2,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { ContractDetailModal } from '../components/contracts/ContractDetailModal';
import { ContractFormModal } from '../components/contracts/ContractFormModal';
import { DeleteContractModal } from '../components/contracts/DeleteContractModal';
import { HrSidebar } from '../components/employees/HrSidebar';
import {
  CONTRACT_STATUS_OPTIONS,
  CONTRACT_TYPE_OPTIONS,
} from '../data/contractsMock';
import { DEPARTMENT_OPTIONS } from '../data/employeesMock';
import { contractService } from '../services/contractService';
import type { AsyncStatus } from '../types/common';
import type {
  ContractFilterParams,
  ContractRecord,
  ContractStats,
  ContractStatus,
  ContractType,
  CreateContractPayload,
  UpdateContractPayload,
} from '../types/contract';

const INITIAL_FILTERS: ContractFilterParams = {
  search: '',
  type: 'all',
  status: 'all',
  department: 'all',
};

const INITIAL_STATS: ContractStats = {
  active: 0,
  pending: 0,
  expired: 0,
};

const PAGE_SIZE = 10;

export function ContractsPage() {
  const [contracts, setContracts] = useState<ContractRecord[]>([]);
  const [stats, setStats] = useState<ContractStats>(INITIAL_STATS);
  const [filters, setFilters] = useState<ContractFilterParams>(INITIAL_FILTERS);

  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  const [formState, setFormState] = useState<{
    isOpen: boolean;
    mode: 'create' | 'edit';
    contract: ContractRecord | null;
  }>({ isOpen: false, mode: 'create', contract: null });
  const [detailTarget, setDetailTarget] = useState<ContractRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContractRecord | null>(null);

  const loadContracts = useCallback(async (activeFilters: ContractFilterParams) => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const res = await contractService.getContracts(activeFilters);
      setContracts(res.items);
      setStats(res.stats);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Không thể tải danh sách hợp đồng.',
      );
    }
  }, []);

  useEffect(() => {
    void loadContracts(filters);
    setCurrentPage(1);
  }, [filters, loadContracts]);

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

  const handleCreate = async (payload: CreateContractPayload) => {
    const created = await contractService.createContract(payload);
    setToastMessage(`Đã tạo hợp đồng ${created.code} thành công.`);
    await loadContracts(filters);
  };

  const handleUpdate = async (id: string, payload: UpdateContractPayload) => {
    const updated = await contractService.updateContract(id, payload);
    setToastMessage(`Đã cập nhật hợp đồng ${updated.code}.`);
    await loadContracts(filters);
  };

  const handleDelete = async (id: string) => {
    await contractService.deleteContract(id);
    setToastMessage('Đã xóa hợp đồng khỏi hệ thống.');
    await loadContracts(filters);
  };

  const handleExportCsv = () => {
    if (contracts.length === 0) return;
    const header = [
      'Mã HĐ',
      'Nhân viên',
      'Loại hợp đồng',
      'Phòng ban',
      'Ngày bắt đầu',
      'Ngày kết thúc',
      'Trạng thái',
    ];
    const rows = contracts.map((c) => [
      c.code,
      c.employeeName,
      c.type,
      c.department,
      c.startDate,
      c.endDate,
      c.statusLabel,
    ]);
    const csv =
      '\uFEFF' +
      [header, ...rows]
        .map((cols) =>
          cols.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','),
        )
        .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'danh-sach-hop-dong.csv';
    link.click();
    URL.revokeObjectURL(url);
    setToastMessage('Đã xuất danh sách hợp đồng ra file CSV.');
  };

  const totalPages = Math.max(1, Math.ceil(contracts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = contracts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );
  const hasFilter =
    filters.search.trim() !== '' ||
    filters.type !== 'all' ||
    filters.status !== 'all' ||
    filters.department !== 'all';

  return (
    <div className="flex flex-col lg:flex-row">
      <HrSidebar />

      <div className="flex flex-1 flex-col gap-5 px-4 py-6 sm:px-8 lg:py-7">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-bold leading-tight text-[#243447]">
              Hợp đồng
            </h1>
            <p className="mt-1 text-[14px] text-[#526478]">
              Quản lý hợp đồng lao động của nhân viên
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={contracts.length === 0}
              className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>Xuất file</span>
              <ChevronDown className="h-4 w-4 text-[#526478]" />
            </button>

            <button
              type="button"
              onClick={() =>
                setFormState({ isOpen: true, mode: 'create', contract: null })
              }
              className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#1e687f]"
            >
              <Plus className="h-4 w-4" />
              <span>Hợp đồng mới</span>
            </button>
          </div>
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

        {/* 3 Stat Cards matching Figma 222:2211 */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex h-[126px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <FileCheck2 className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
            <p className="text-[32px] font-bold leading-none text-[#247b95]">
              {String(stats.active).padStart(2, '0')}
            </p>
            <p className="text-[13px] text-[#526478]">Đang hiệu lực</p>
          </div>

          <div className="flex h-[126px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <Clock className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
            <p className="text-[32px] font-bold leading-none text-[#247b95]">
              {String(stats.pending).padStart(2, '0')}
            </p>
            <p className="text-[13px] text-[#526478]">Chưa có hiệu lực</p>
          </div>

          <div className="flex h-[126px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <FileX2 className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
            <p className="text-[32px] font-bold leading-none text-[#247b95]">
              {String(stats.expired).padStart(2, '0')}
            </p>
            <p className="text-[13px] text-[#526478]">Đã hết hạn</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-[40px] w-full items-center rounded-[8px] border border-[#dce3ea] bg-white px-3 sm:w-[280px]">
            <Search className="mr-2 h-4 w-4 shrink-0 text-[#526478]" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              placeholder="Tìm mã hợp đồng, nhân viên..."
              className="w-full bg-transparent text-[14px] text-[#243447] placeholder:text-[#64748b] focus:outline-none"
            />
          </div>

          <div className="relative">
            <select
              aria-label="Lọc theo loại hợp đồng"
              value={filters.type}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  type: e.target.value as ContractType | 'all',
                })
              }
              className="h-[40px] w-[190px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              <option value="all">Loại hợp đồng</option>
              {CONTRACT_TYPE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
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
                  status: e.target.value as ContractStatus | 'all',
                })
              }
              className="h-[40px] w-[170px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              <option value="all">Trạng thái</option>
              {CONTRACT_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>

          <div className="relative">
            <select
              aria-label="Lọc theo phòng ban"
              value={filters.department}
              onChange={(e) =>
                setFilters({ ...filters, department: e.target.value })
              }
              className="h-[40px] w-[170px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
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
          <LoadingState variant="page" label="Đang tải danh sách hợp đồng..." />
        ) : status === 'error' ? (
          <ErrorState
            title="Không thể tải danh sách hợp đồng"
            message={errorMessage}
            onRetry={() => void loadContracts(filters)}
          />
        ) : contracts.length === 0 ? (
          <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <EmptyState
              title="Không có hợp đồng phù hợp"
              description="Không tìm thấy hợp đồng lao động nào khớp với điều kiện tìm kiếm."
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
              <table className="w-full min-w-[860px] border-collapse text-left">
                <thead>
                  <tr className="bg-[#f3f6f9] text-[13px] font-semibold text-[#526478]">
                    <th className="rounded-l-md px-4 py-3">Mã HĐ</th>
                    <th className="px-4 py-3">Nhân viên</th>
                    <th className="px-4 py-3">Loại hợp đồng</th>
                    <th className="px-4 py-3">Phòng ban</th>
                    <th className="px-4 py-3">Ngày bắt đầu</th>
                    <th className="px-4 py-3">Ngày kết thúc</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="w-12 rounded-r-md px-3 py-3 text-right">
                      <span className="sr-only">Thao tác</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[14px] text-[#243447]">
                  {pageItems.map((item) => {
                    const isMenuOpen = openMenuId === item.id;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => setDetailTarget(item)}
                        className="h-[56px] cursor-pointer transition-colors hover:bg-[#f5f7fa]/70"
                      >
                        <td className="px-4 font-medium">{item.code}</td>
                        <td className="px-4">{item.employeeName}</td>
                        <td className="px-4">{item.type}</td>
                        <td className="px-4">{item.department}</td>
                        <td className="px-4 text-[#526478]">{item.startDate}</td>
                        <td className="px-4 text-[#526478]">{item.endDate}</td>
                        <td className="px-4">
                          <span
                            className={`font-medium ${
                              item.status === 'active'
                                ? 'text-[#247b95]'
                                : item.status === 'pending'
                                  ? 'text-[#49a5c1]'
                                  : 'text-[#8590a4]'
                            }`}
                          >
                            {item.statusLabel}
                          </span>
                        </td>
                        <td
                          className="relative px-3 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            aria-label={`Thao tác hợp đồng ${item.code}`}
                            onClick={() =>
                              setOpenMenuId((prev) =>
                                prev === item.id ? null : item.id,
                              )
                            }
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#526478] hover:bg-slate-100 hover:text-[#243447]"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>

                          {isMenuOpen ? (
                            <div className="absolute top-12 right-3 z-30 w-44 rounded-[10px] border border-slate-100 bg-white py-1.5 text-left shadow-xl">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setDetailTarget(item);
                                }}
                                className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#243447] hover:bg-[#f5f7fa]"
                              >
                                <Eye className="h-4 w-4 text-[#247b95]" />
                                <span>Xem chi tiết</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setFormState({
                                    isOpen: true,
                                    mode: 'edit',
                                    contract: item,
                                  });
                                }}
                                className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#243447] hover:bg-[#f5f7fa]"
                              >
                                <Pencil className="h-4 w-4 text-[#247b95]" />
                                <span>Chỉnh sửa</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setDeleteTarget(item);
                                }}
                                className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#dc5252] hover:bg-[#dc5252]/5"
                              >
                                <Trash2 className="h-4 w-4" />
                                <span>Xóa hợp đồng</span>
                              </button>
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
                Hiển thị {pageItems.length}/{contracts.length} hợp đồng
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
      <ContractFormModal
        isOpen={formState.isOpen}
        mode={formState.mode}
        contract={formState.contract}
        onClose={() =>
          setFormState({ isOpen: false, mode: 'create', contract: null })
        }
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />

      <ContractDetailModal
        isOpen={detailTarget !== null}
        contract={detailTarget}
        onClose={() => setDetailTarget(null)}
        onEdit={(c) =>
          setFormState({ isOpen: true, mode: 'edit', contract: c })
        }
      />

      <DeleteContractModal
        isOpen={deleteTarget !== null}
        contract={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
