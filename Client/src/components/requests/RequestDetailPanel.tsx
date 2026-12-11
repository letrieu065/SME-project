import { Paperclip } from 'lucide-react';
import type { RequestRecord, RequestStatus, TimelineTone } from '../../types/request';
import { EmptyState } from '../common/EmptyState';

interface RequestDetailPanelProps {
  request: RequestRecord | null;
  showReviewActions: boolean;
  onApprove: (request: RequestRecord) => void;
  onReject: (request: RequestRecord) => void;
}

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

function getToneDotClass(tone: TimelineTone): string {
  switch (tone) {
    case 'neutral':
      return 'bg-[#526478]';
    case 'pending':
      return 'bg-[#b45309]';
    case 'approved':
      return 'bg-[#15803d]';
    case 'rejected':
      return 'bg-[#dc5252]';
  }
}

function getToneTextClass(tone: TimelineTone): string {
  switch (tone) {
    case 'neutral':
      return 'text-[#243447]';
    case 'pending':
      return 'text-[#b45309]';
    case 'approved':
      return 'text-[#15803d]';
    case 'rejected':
      return 'text-[#dc5252]';
  }
}

export function RequestDetailPanel({
  request,
  showReviewActions,
  onApprove,
  onReject,
}: RequestDetailPanelProps) {
  if (!request) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
        <EmptyState
          title="Chưa chọn yêu cầu"
          description="Chọn một yêu cầu ở danh sách bên trái để xem thông tin chi tiết."
        />
      </div>
    );
  }

  const canReview = showReviewActions && request.status === 'pending' && !request.isMine;

  return (
    <section className="flex flex-col gap-5 rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
      {/* Detail Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-bold text-[#243447]">
            {request.typeLabel}
          </h2>
          <p className="mt-1 text-[13px] text-[#526478]">
            {request.code} &nbsp;•&nbsp; Ngày gửi {request.submittedDate}
          </p>
        </div>

        <div className="flex flex-col items-end gap-3">
          <span
            className={`text-[14px] font-semibold ${getStatusColorClass(request.status)}`}
          >
            {request.statusLabel}
          </span>

          {canReview ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onReject(request)}
                className="h-9 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[13px] font-medium text-[#243447] transition-colors hover:bg-slate-50"
              >
                Từ chối
              </button>
              <button
                type="button"
                onClick={() => onApprove(request)}
                className="h-9 cursor-pointer rounded-[8px] bg-[#247b95] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#1e687f]"
              >
                Chấp thuận
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Block 1: Request Metadata */}
      <div className="rounded-[10px] bg-[#f5f7fa] p-4">
        <p className="mb-3 text-[12px] font-bold uppercase tracking-wide text-[#526478]">
          THÔNG TIN YÊU CẦU
        </p>
        <div className="grid grid-cols-1 gap-y-2.5 text-[14px]">
          <div className="grid grid-cols-12 items-center">
            <span className="col-span-4 text-[#526478]">Người yêu cầu</span>
            <span className="col-span-8 font-medium text-[#243447]">
              {request.employeeName}
            </span>
          </div>
          <div className="grid grid-cols-12 items-center">
            <span className="col-span-4 text-[#526478]">Loại yêu cầu</span>
            <span className="col-span-8 text-[#243447]">{request.typeLabel}</span>
          </div>
          <div className="grid grid-cols-12 items-center">
            <span className="col-span-4 text-[#526478]">Ngày gửi</span>
            <span className="col-span-8 text-[#243447]">
              {request.submittedDate}
            </span>
          </div>
          <div className="grid grid-cols-12 items-center">
            <span className="col-span-4 text-[#526478]">Trạng thái</span>
            <span
              className={`col-span-8 font-semibold ${getStatusColorClass(request.status)}`}
            >
              {request.statusLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Block 2: Details */}
      <div className="rounded-[10px] bg-[#f5f7fa] p-4">
        <p className="mb-3 text-[12px] font-bold uppercase tracking-wide text-[#526478]">
          THÔNG TIN CHI TIẾT
        </p>
        <div className="grid grid-cols-1 gap-y-2.5 text-[14px]">
          <div className="grid grid-cols-12 items-start">
            <span className="col-span-4 text-[#526478]">Thời gian</span>
            <span className="col-span-8 text-[#243447]">{request.timeDetail}</span>
          </div>
          {request.extraDetailLabel && request.extraDetailValue ? (
            <div className="grid grid-cols-12 items-start">
              <span className="col-span-4 text-[#526478]">
                {request.extraDetailLabel}
              </span>
              <span className="col-span-8 text-[#243447]">
                {request.extraDetailValue}
              </span>
            </div>
          ) : null}
          <div className="grid grid-cols-12 items-start">
            <span className="col-span-4 text-[#526478]">Lý do</span>
            <span className="col-span-8 text-[#243447]">
              {request.summaryReason}
            </span>
          </div>
          {request.attachmentName ? (
            <div className="grid grid-cols-12 items-center">
              <span className="col-span-4 text-[#526478]">Đính kèm</span>
              <span className="col-span-8 inline-flex items-center gap-1.5 text-[#247b95]">
                <Paperclip className="h-3.5 w-3.5" />
                <span>{request.attachmentName}</span>
              </span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Block 3: Approval Timeline */}
      <div className="rounded-[10px] bg-[#f5f7fa] p-4">
        <p className="mb-3 text-[12px] font-bold uppercase tracking-wide text-[#526478]">
          TIẾN TRÌNH DUYỆT
        </p>
        <div className="flex flex-col gap-3 text-[14px]">
          {request.timeline.map((step) => (
            <div key={step.id} className="grid grid-cols-12 items-center gap-2">
              <div className="col-span-5 flex items-center gap-2.5 sm:col-span-4">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${getToneDotClass(step.tone)}`}
                />
                <span className={`font-medium ${getToneTextClass(step.tone)}`}>
                  {step.label}
                </span>
              </div>
              <span className="col-span-7 text-[#243447] sm:col-span-8">
                {step.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
