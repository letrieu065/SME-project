import { AlertCircle, Loader2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { RequestRecord } from '../../types/request';
import { Modal } from '../common/Modal';

interface ReviewRequestModalProps {
  isOpen: boolean;
  request: RequestRecord | null;
  decision: 'approved' | 'rejected';
  onClose: () => void;
  onConfirm: (requestId: string, decision: 'approved' | 'rejected', note?: string) => Promise<void>;
}

export function ReviewRequestModal({
  isOpen,
  request,
  decision,
  onClose,
  onConfirm,
}: ReviewRequestModalProps) {
  const [note, setNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setNote('');
      setErrorMessage('');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!request) return null;

  const isReject = decision === 'rejected';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    if (isReject && !note.trim()) {
      setErrorMessage('Vui lòng nhập lý do từ chối.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onConfirm(request.id, decision, note.trim() || undefined);
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể xử lý yêu cầu.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isReject ? 'Từ chối yêu cầu' : 'Chấp thuận yêu cầu'}
      subtitle={`${request.code} · ${request.typeLabel} · ${request.employeeName}`}
      maxWidthClass="max-w-[500px]"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="review-request-form"
            disabled={isSubmitting}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f] disabled:opacity-70"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>{isReject ? 'Từ chối' : 'Chấp thuận'}</span>
          </button>
        </>
      }
    >
      <form
        id="review-request-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-3 pb-3"
      >
        {isReject ? (
          <div>
            <label
              htmlFor="review-note"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Lý do <span className="text-[#dc5252]">*</span>
            </label>
            <textarea
              id="review-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Nhập lý do cụ thể..."
              className="w-full rounded-[8px] border border-[#dce3ea] px-3.5 py-2.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="rounded-[10px] bg-[#e6f3f7] p-4 text-[14px] text-[#243447]">
              Xác nhận chấp thuận yêu cầu <span className="font-semibold">{request.code}</span> (
              {request.typeLabel}) của <span className="font-semibold">{request.employeeName}</span>?
            </div>
            <div>
              <label
                htmlFor="review-note-opt"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                Ghi chú phê duyệt (không bắt buộc)
              </label>
              <input
                id="review-note-opt"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Nhập ghi chú..."
                className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
              />
            </div>
          </div>
        )}

        {errorMessage ? (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg bg-[#dc5252]/10 px-3.5 py-2.5 text-[13px] text-[#dc5252]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        ) : null}
      </form>
    </Modal>
  );
}
