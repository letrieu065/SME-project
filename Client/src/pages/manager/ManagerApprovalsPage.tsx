import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { MOCK_MANAGER_DEPARTMENT } from '../../data/managerMock';
import { managerService } from '../../services/managerService';
import type { AuthUser } from '../../types/auth';
import type { AsyncStatus } from '../../types/common';
import type { RequestRecord, RequestStats, RequestStatus } from '../../types/request';

interface ManagerApprovalsPageProps {
  user: AuthUser | null;
}

function getStatusColor(status: RequestStatus): string {
  switch (status) {
    case 'pending':
      return 'text-[#92400e]';
    case 'approved':
      return 'text-[#16724d]';
    case 'rejected':
      return 'text-[#dc5252]';
  }
}

export function ManagerApprovalsPage({ user }: ManagerApprovalsPageProps) {
  const department = user?.department?.trim() || MOCK_MANAGER_DEPARTMENT;

  const [filterStatus, setFilterStatus] = useState<'pending' | 'all'>('pending');
  const [requests, setRequests] = useState<RequestRecord[]>([]);
  const [stats, setStats] = useState<RequestStats>({
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [selectedId, setSelectedId] = useState<string>('');
  const [loadStatus, setLoadStatus] = useState<AsyncStatus>('loading');
  const [loadError, setLoadError] = useState<string>('');

  const [isRejecting, setIsRejecting] = useState<boolean>(false);
  const [rejectNote, setRejectNote] = useState<string>('');
  const [reviewError, setReviewError] = useState<string>('');
  const [isReviewing, setIsReviewing] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('');

  const loadRequests = useCallback(async () => {
    setLoadStatus('loading');
    setLoadError('');
    try {
      const result = await managerService.getDepartmentRequests({
        status: filterStatus,
        department,
      });
      setRequests(result.items);
      setStats(result.stats);
      setSelectedId((prev) => {
        if (prev && result.items.some((item) => item.id === prev)) {
          return prev;
        }
        return result.items[0]?.id ?? '';
      });
      setLoadStatus('success');
    } catch (error) {
      setLoadStatus('error');
      setLoadError(
        error instanceof Error
          ? error.message
          : 'Không thể tải danh sách đơn phòng ban.',
      );
    }
  }, [department, filterStatus]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    if (!toastMessage) return;
    const timerId = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(timerId);
  }, [toastMessage]);

  const selectedRequest =
    requests.find((item) => item.id === selectedId) ?? requests[0] ?? null;

  const handleSelectRequest = (requestId: string) => {
    setSelectedId(requestId);
    setIsRejecting(false);
    setRejectNote('');
    setReviewError('');
  };

  const handleApprove = async () => {
    if (!selectedRequest || isReviewing) return;
    setReviewError('');
    setIsReviewing(true);
    try {
      const updated = await managerService.reviewDepartmentRequest({
        requestId: selectedRequest.id,
        decision: 'approved',
      });
      setToastMessage(`Đã chấp thuận đơn ${updated.code} của ${updated.employeeName}.`);
      setIsRejecting(false);
      setRejectNote('');
      await loadRequests();
    } catch (error) {
      setReviewError(
        error instanceof Error ? error.message : 'Không thể phê duyệt yêu cầu.',
      );
    } finally {
      setIsReviewing(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!selectedRequest || isReviewing) return;
    const trimmed = rejectNote.trim();
    if (!trimmed) {
      setReviewError('Vui lòng nhập lý do từ chối.');
      return;
    }

    setReviewError('');
    setIsReviewing(true);
    try {
      const updated = await managerService.reviewDepartmentRequest({
        requestId: selectedRequest.id,
        decision: 'rejected',
        note: trimmed,
      });
      setToastMessage(`Đã từ chối đơn ${updated.code} của ${updated.employeeName}.`);
      setIsRejecting(false);
      setRejectNote('');
      await loadRequests();
    } catch (error) {
      setReviewError(
        error instanceof Error ? error.message : 'Không thể từ chối yêu cầu.',
      );
    } finally {
      setIsReviewing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <p className="text-[14px] font-medium text-[#247b95]">
          MANAGER · Phạm vi phòng ban của bạn
        </p>
        <h1 className="mt-2 text-[28px] font-semibold leading-tight text-[#243447]">
          Duyệt đơn phòng ban
        </h1>
        <p className="mt-1.5 text-[15px] font-normal text-[#526478]">
          Chỉ hiển thị yêu cầu của nhân viên thuộc phạm vi quản lý.
        </p>
      </div>

      {/* Feedback Toast */}
      {toastMessage ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[10px] border border-[#49a5c1]/30 bg-[#eaf5f8] px-4 py-3 text-[14px] font-medium text-[#247b95]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      ) : null}

      {/* Master-Detail Split */}
      {loadStatus === 'loading' ? (
        <LoadingState label="Đang tải danh sách đơn phòng ban..." />
      ) : loadStatus === 'error' ? (
        <ErrorState
          title="Không thể tải đơn phòng ban"
          message={loadError}
          onRetry={loadRequests}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,560px)_1fr]">
          {/* Left Panel: Request List */}
          <section className="flex min-h-[560px] flex-col rounded-[12px] border border-[#e0e6ed] bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-[18px] font-semibold text-[#243447]">
                  {filterStatus === 'pending' ? 'Đơn chờ duyệt' : 'Tất cả đơn phòng ban'}
                </h2>
                <p className="mt-1 text-[14px] text-[#526478]">
                  Phòng {department} · {requests.length} yêu cầu
                </p>
              </div>

              <div className="inline-flex rounded-[8px] border border-[#e0e6ed] bg-[#f5f7fa] p-0.5">
                <button
                  type="button"
                  onClick={() => setFilterStatus('pending')}
                  className={`cursor-pointer rounded-[6px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
                    filterStatus === 'pending'
                      ? 'bg-white text-[#247b95] shadow-xs'
                      : 'text-[#526478] hover:text-[#243447]'
                  }`}
                >
                  Chờ duyệt ({stats.pending})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus('all')}
                  className={`cursor-pointer rounded-[6px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
                    filterStatus === 'all'
                      ? 'bg-white text-[#247b95] shadow-xs'
                      : 'text-[#526478] hover:text-[#243447]'
                  }`}
                >
                  Tất cả ({stats.pending + stats.approved + stats.rejected})
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-1 flex-col gap-3.5">
              {requests.length === 0 ? (
                <div className="flex flex-1 items-center justify-center py-10">
                  <EmptyState
                    compact
                    title="Không có đơn nào"
                    description={
                      filterStatus === 'pending'
                        ? `Hiện không còn đơn chờ duyệt nào tại phòng ${department}.`
                        : `Chưa có dữ liệu đơn từ tại phòng ${department}.`
                    }
                  />
                </div>
              ) : (
                requests.map((item) => {
                  const isSelected = selectedRequest?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectRequest(item.id)}
                      className={`w-full cursor-pointer rounded-[8px] border border-[#e0e6ed] px-4 py-3.5 text-left transition-colors ${
                        isSelected
                          ? 'bg-[#eaf5f8]'
                          : 'bg-white hover:bg-[#f5f7fa]/70'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[16px] font-semibold text-[#243447]">
                          {item.code} · {item.employeeName}
                        </p>
                        <span
                          className={`shrink-0 text-[13px] font-medium ${getStatusColor(
                            item.status,
                          )}`}
                        >
                          {item.statusLabel}
                        </span>
                      </div>
                      <p className="mt-2 text-[14px] text-[#526478]">
                        {item.typeLabel} · {item.submittedDate}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Right Panel: Selected Request Details */}
          <section className="flex min-h-[560px] flex-col rounded-[12px] border border-[#e0e6ed] bg-white p-6">
            {selectedRequest ? (
              <>
                <div>
                  <h2 className="text-[20px] font-semibold text-[#243447]">
                    Chi tiết yêu cầu · {selectedRequest.code}
                  </h2>

                  <dl className="mt-6 space-y-6">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_1fr]">
                      <dt className="text-[13px] text-[#526478]">Người gửi</dt>
                      <dd className="text-[15px] font-medium text-[#243447]">
                        {selectedRequest.employeeName}
                      </dd>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_1fr]">
                      <dt className="text-[13px] text-[#526478]">Phòng ban</dt>
                      <dd className="text-[15px] font-medium text-[#243447]">
                        {selectedRequest.department ?? department}
                      </dd>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_1fr]">
                      <dt className="text-[13px] text-[#526478]">Loại đơn</dt>
                      <dd className="text-[15px] font-medium text-[#243447]">
                        {selectedRequest.typeLabel}
                      </dd>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_1fr]">
                      <dt className="text-[13px] text-[#526478]">Thời gian</dt>
                      <dd className="text-[15px] font-medium text-[#243447]">
                        {selectedRequest.timeDetail}
                      </dd>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_1fr]">
                      <dt className="text-[13px] text-[#526478]">Lý do</dt>
                      <dd className="text-[15px] font-medium text-[#243447]">
                        {selectedRequest.summaryReason}
                      </dd>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_1fr]">
                      <dt className="text-[13px] text-[#526478]">Trạng thái</dt>
                      <dd
                        className={`text-[15px] font-medium ${getStatusColor(
                          selectedRequest.status,
                        )}`}
                      >
                        {selectedRequest.statusLabel}
                      </dd>
                    </div>
                    {selectedRequest.reviewNote ? (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_1fr]">
                        <dt className="text-[13px] text-[#526478]">Ghi chú phê duyệt</dt>
                        <dd className="text-[15px] font-medium text-[#243447]">
                          {selectedRequest.reviewNote}
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                </div>

                {/* Action Area */}
                {selectedRequest.status === 'pending' ? (
                  <div className="mt-8 border-t border-slate-100 pt-5">
                    <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.04em] text-[#526478]">
                      Xử lý yêu cầu đang chọn
                    </p>
                    {isRejecting ? (
                      <div className="space-y-3">
                        <label
                          htmlFor="manager-reject-reason"
                          className="block text-[13px] font-medium text-[#243447]"
                        >
                          Lý do từ chối
                        </label>
                        <textarea
                          id="manager-reject-reason"
                          rows={2}
                          value={rejectNote}
                          onChange={(event) => {
                            setRejectNote(event.target.value);
                            if (reviewError) setReviewError('');
                          }}
                          placeholder="Nhập lý do từ chối yêu cầu..."
                          disabled={isReviewing}
                          className="w-full rounded-[8px] border border-[#dce3ea] bg-white px-3 py-2 text-[14px] text-[#243447] placeholder:text-[#64748b] focus:border-[#247b95] focus:ring-2 focus:ring-[#247b95]/20 focus:outline-none disabled:opacity-60"
                        />
                        {reviewError ? (
                          <div
                            role="alert"
                            className="flex items-center gap-2 rounded-[8px] bg-[#dc5252]/10 px-3 py-2 text-[13px] text-[#dc5252]"
                          >
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{reviewError}</span>
                          </div>
                        ) : null}
                        <div className="flex flex-wrap items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setIsRejecting(false);
                              setReviewError('');
                            }}
                            disabled={isReviewing}
                            className="h-[40px] cursor-pointer rounded-[8px] border border-[#e0e6ed] bg-white px-5 text-[14px] font-medium text-[#243447] transition-colors hover:bg-[#f5f7fa] disabled:opacity-60"
                          >
                            Hủy
                          </button>
                          <button
                            type="button"
                            onClick={handleConfirmReject}
                            disabled={isReviewing}
                            className="inline-flex h-[40px] cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#dc5252] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#c54242] disabled:opacity-70"
                          >
                            {isReviewing ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Đang xử lý...</span>
                              </>
                            ) : (
                              'Xác nhận từ chối'
                            )}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {reviewError ? (
                          <div
                            role="alert"
                            className="flex items-center gap-2 rounded-[8px] bg-[#dc5252]/10 px-3 py-2 text-[13px] text-[#dc5252]"
                          >
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{reviewError}</span>
                          </div>
                        ) : null}
                        <div className="flex flex-wrap items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setIsRejecting(true);
                              setReviewError('');
                            }}
                            disabled={isReviewing}
                            className="h-[40px] cursor-pointer rounded-[8px] border border-[#e0e6ed] bg-white px-5 text-[14px] font-medium text-[#243447] transition-colors hover:bg-[#f5f7fa] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Từ chối
                          </button>
                          <button
                            type="button"
                            onClick={handleApprove}
                            disabled={isReviewing}
                            className="inline-flex h-[40px] cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#1e687e] disabled:cursor-not-allowed disabled:opacity-70"
                          >
                            {isReviewing ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Đang xử lý...</span>
                              </>
                            ) : (
                              'Chấp thuận'
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center py-10">
                <EmptyState
                  compact
                  title="Chưa chọn yêu cầu"
                  description="Chọn một yêu cầu ở danh sách bên trái để xem chi tiết."
                />
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
