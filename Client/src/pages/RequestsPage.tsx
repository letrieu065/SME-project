import {
  CheckCircle2,
  ChevronDown,
  Clock,
  FileX2,
  Plus,
  Search,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { CreateRequestModal } from '../components/requests/CreateRequestModal';
import { RequestDetailPanel } from '../components/requests/RequestDetailPanel';
import { ReviewRequestModal } from '../components/requests/ReviewRequestModal';
import {
  REQUEST_STATUS_OPTIONS,
  REQUEST_TYPE_TABS,
} from '../data/requestsMock';
import { requestService } from '../services/requestService';
import type { AsyncStatus } from '../types/common';
import type {
  CreateRequestPayload,
  RequestFilterParams,
  RequestRecord,
  RequestScope,
  RequestStats,
  RequestStatus,
} from '../types/request';

interface RequestsPageProps {
  currentUserName: string;
}

const INITIAL_STATS: RequestStats = {
  pending: 0,
  approved: 0,
  rejected: 0,
};

function getStatusColorClass(status: RequestStatus): string {
  switch (status) {
    case 'pending':
      return 'text-[#b45309]';
    case 'approved':
      return 'text-[#15803d]';
    case 'rejected':
      return 'text-[#dc5252]';
  }
}

export function RequestsPage({ currentUserName }: RequestsPageProps) {
  const [filters, setFilters] = useState<RequestFilterParams>({
    scope: 'all',
    search: '',
    type: 'all',
    status: 'all',
  });
  const [requests, setRequests] = useState<RequestRecord[]>([]);
  const [stats, setStats] = useState<RequestStats>(INITIAL_STATS);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [reviewModal, setReviewModal] = useState<{
    isOpen: boolean;
    request: RequestRecord | null;
    decision: 'approved' | 'rejected';
  }>({ isOpen: false, request: null, decision: 'approved' });

  const loadRequests = useCallback(async (activeFilters: RequestFilterParams) => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const res = await requestService.getRequests(activeFilters);
      setRequests(res.items);
      setStats(res.stats);
      setSelectedId((prev) => {
        if (prev && res.items.some((item) => item.id === prev)) {
          return prev;
        }
        return res.items[0]?.id ?? null;
      });
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Không thể tải danh sách yêu cầu.',
      );
    }
  }, []);

  useEffect(() => {
    void loadRequests(filters);
  }, [filters, loadRequests]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleScopeChange = (scope: RequestScope) => {
    setFilters((prev) => ({ ...prev, scope }));
  };

  const handleCreateRequest = async (payload: CreateRequestPayload) => {
    const created = await requestService.createRequest(payload, currentUserName);
    setToastMessage(`Đã gửi yêu cầu ${created.code} (${created.typeLabel}).`);
    setSelectedId(created.id);
    await loadRequests(filters);
  };

  const handleReviewConfirm = async (
    requestId: string,
    decision: 'approved' | 'rejected',
    note?: string,
  ) => {
    const updated = await requestService.reviewRequest({
      requestId,
      decision,
      note,
    });
    setToastMessage(
      decision === 'approved'
        ? `Đã chấp thuận yêu cầu ${updated.code}.`
        : `Đã từ chối yêu cầu ${updated.code}.`,
    );
    await loadRequests(filters);
  };

  const selectedRequest =
    requests.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-tight text-[#243447]">
            Quản lý yêu cầu
          </h1>
          <p className="mt-1 text-[14px] text-[#526478]">
            Theo dõi và xét duyệt yêu cầu của nhân viên
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#1e687f]"
        >
          <Plus className="h-4 w-4" />
          <span>Tạo yêu cầu</span>
        </button>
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

      {/* 3 Colored Stat Cards matching Figma 259:4119 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex h-[116px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
          <Clock className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
          <p className="text-[30px] font-bold leading-none text-[#b45309]">
            {filters.scope === 'mine'
              ? String(stats.pending).padStart(2, '0')
              : stats.pending}
          </p>
          <p className="text-[13px] text-[#b45309]">Chờ duyệt</p>
        </div>

        <div className="flex h-[116px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
          <CheckCircle2 className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
          <p className="text-[30px] font-bold leading-none text-[#15803d]">
            {filters.scope === 'mine'
              ? String(stats.approved).padStart(2, '0')
              : stats.approved}
          </p>
          <p className="text-[13px] text-[#15803d]">Đã duyệt</p>
        </div>

        <div className="flex h-[116px] flex-col justify-between rounded-[12px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
          <FileX2 className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
          <p className="text-[30px] font-bold leading-none text-[#dc5252]">
            {filters.scope === 'mine'
              ? String(stats.rejected).padStart(2, '0')
              : stats.rejected}
          </p>
          <p className="text-[13px] text-[#dc5252]">Đã từ chối</p>
        </div>
      </div>

      {/* Scope Tabs */}
      <div className="flex items-center gap-8 border-b border-slate-200">
        <button
          type="button"
          onClick={() => handleScopeChange('all')}
          className={`cursor-pointer border-b-2 pb-2.5 text-[14px] transition-colors ${
            filters.scope === 'all'
              ? 'border-[#247b95] font-semibold text-[#247b95]'
              : 'border-transparent font-normal text-[#526478] hover:text-[#243447]'
          }`}
        >
          Tất cả yêu cầu
        </button>
        <button
          type="button"
          onClick={() => handleScopeChange('mine')}
          className={`cursor-pointer border-b-2 pb-2.5 text-[14px] transition-colors ${
            filters.scope === 'mine'
              ? 'border-[#247b95] font-semibold text-[#247b95]'
              : 'border-transparent font-normal text-[#526478] hover:text-[#243447]'
          }`}
        >
          Yêu cầu của tôi
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex h-[38px] w-full items-center rounded-[8px] border border-[#dce3ea] bg-white px-3 sm:w-[270px]">
          <Search className="mr-2 h-4 w-4 shrink-0 text-[#526478]" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, search: e.target.value }))
            }
            placeholder="Tìm tên, mã yêu cầu..."
            className="w-full bg-transparent text-[14px] text-[#243447] placeholder:text-[#64748b] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {REQUEST_TYPE_TABS.map((tab) => {
            const active = filters.type === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({ ...prev, type: tab.value }))
                }
                className={`h-[38px] cursor-pointer rounded-[8px] border px-3.5 text-[13px] transition-colors ${
                  active
                    ? 'border-[#49a5c1] bg-[#e6f3f7] font-semibold text-[#247b95]'
                    : 'border-[#dce3ea] bg-white font-normal text-[#243447] hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <select
            aria-label="Lọc theo trạng thái yêu cầu"
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                status: e.target.value as RequestStatus | 'all',
              }))
            }
            className="h-[38px] w-[170px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[13px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
          >
            <option value="all">Tất cả trạng thái</option>
            {REQUEST_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
        </div>
      </div>

      {/* Master-Detail View */}
      {status === 'loading' ? (
        <LoadingState variant="page" label="Đang tải danh sách yêu cầu..." />
      ) : status === 'error' ? (
        <ErrorState
          title="Không thể tải danh sách yêu cầu"
          message={errorMessage}
          onRetry={() => void loadRequests(filters)}
        />
      ) : requests.length === 0 ? (
        <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
          <EmptyState
            title="Không có yêu cầu nào"
            description="Chưa có yêu cầu phù hợp với bộ lọc hoặc tab hiện tại."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          {/* Left List */}
          <div className="overflow-hidden rounded-[12px] bg-white shadow-[0_1px_2px_rgba(36,52,71,0.03)] lg:col-span-4">
            <div className="border-b border-slate-100 px-4 py-3 text-[13px] text-[#526478]">
              {requests.length} yêu cầu
            </div>

            <div className="divide-y divide-slate-100">
              {requests.map((item) => {
                const isSelected = item.id === selectedId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`flex w-full cursor-pointer flex-col gap-1 px-4 py-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-l-4 border-[#49a5c1] bg-[#e6f7fb]'
                        : 'border-l-4 border-transparent bg-white hover:bg-[#f5f7fa]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-[#243447]">
                        {item.employeeName}
                      </span>
                      <span className="text-[12px] text-[#526478]">
                        {item.code}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#243447]">{item.typeLabel}</p>
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className={`font-medium ${getStatusColorClass(item.status)}`}>
                        {item.statusLabel}
                      </span>
                      <span className="text-[#526478]">{item.submittedDate}</span>
                    </div>
                    <p className="truncate text-[12px] text-[#526478]">
                      {item.summaryReason}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Detail Panel */}
          <div className="lg:col-span-8">
            <RequestDetailPanel
              request={selectedRequest}
              showReviewActions={filters.scope === 'all'}
              onApprove={(req) =>
                setReviewModal({
                  isOpen: true,
                  request: req,
                  decision: 'approved',
                })
              }
              onReject={(req) =>
                setReviewModal({
                  isOpen: true,
                  request: req,
                  decision: 'rejected',
                })
              }
            />
          </div>
        </div>
      )}

      {/* Modals */}
      <CreateRequestModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateRequest}
      />

      <ReviewRequestModal
        isOpen={reviewModal.isOpen}
        request={reviewModal.request}
        decision={reviewModal.decision}
        onClose={() =>
          setReviewModal({
            isOpen: false,
            request: null,
            decision: 'approved',
          })
        }
        onConfirm={handleReviewConfirm}
      />
    </div>
  );
}
