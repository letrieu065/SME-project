import { AlertCircle, ChevronDown, Loader2, Paperclip } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { LEAVE_TYPE_OPTIONS } from '../../data/requestsMock';
import type { CreateRequestPayload, RequestType } from '../../types/request';
import { Modal } from '../common/Modal';

interface CreateRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateRequestPayload) => Promise<void>;
}

export function CreateRequestModal({
  isOpen,
  onClose,
  onSubmit,
}: CreateRequestModalProps) {
  const [type, setType] = useState<RequestType>('leave');
  const [leaveType, setLeaveType] = useState<string>(LEAVE_TYPE_OPTIONS[0]);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [startTime, setStartTime] = useState<string>('');
  const [endTime, setEndTime] = useState<string>('');
  const [customTitle, setCustomTitle] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [attachmentName, setAttachmentName] = useState<string>('');
  const [attachmentFile, setAttachmentFile] = useState<File | undefined>(undefined);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setType('leave');
      setLeaveType(LEAVE_TYPE_OPTIONS[0]);
      setStartDate('');
      setEndDate('');
      setStartTime('');
      setEndTime('');
      setCustomTitle('');
      setReason('');
      setAttachmentName('');
      setAttachmentFile(undefined);
      setErrorMessage('');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setAttachmentName(file ? file.name : '');
    setAttachmentFile(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    if (!startDate.trim()) {
      setErrorMessage(
        type === 'leave' ? 'Vui lòng nhập ngày bắt đầu.' : 'Vui lòng nhập ngày.',
      );
      return;
    }
    if (type === 'leave' && !endDate.trim()) {
      setErrorMessage('Vui lòng nhập ngày kết thúc.');
      return;
    }
    if (type === 'overtime' && (!startTime.trim() || !endTime.trim())) {
      setErrorMessage('Vui lòng nhập giờ bắt đầu và giờ kết thúc.');
      return;
    }
    if (type === 'attendance_explanation' && !startTime.trim()) {
      setErrorMessage('Vui lòng nhập giờ thực tế cần giải trình.');
      return;
    }
    if (type === 'other' && !customTitle.trim()) {
      setErrorMessage('Vui lòng nhập tiêu đề yêu cầu.');
      return;
    }
    if (!reason.trim()) {
      setErrorMessage('Vui lòng nhập lý do cụ thể.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        type,
        leaveType: type === 'leave' ? leaveType : undefined,
        startDate: startDate.trim(),
        endDate: type === 'leave' ? endDate.trim() : undefined,
        startTime:
          type === 'overtime' || type === 'attendance_explanation'
            ? startTime.trim()
            : undefined,
        endTime: type === 'overtime' ? endTime.trim() : undefined,
        customTitle: type === 'other' ? customTitle.trim() : undefined,
        reason: reason.trim(),
        attachmentName: attachmentName || undefined,
        attachmentFile,
      });
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể gửi yêu cầu.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo yêu cầu mới"
      maxWidthClass="max-w-[540px]"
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
            form="create-request-form"
            disabled={isSubmitting}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f] disabled:opacity-70"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>Gửi yêu cầu</span>
          </button>
        </>
      }
    >
      <form
        id="create-request-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 pb-3"
      >
        {/* Request Type */}
        <div>
          <label
            htmlFor="req-type"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Loại yêu cầu <span className="text-[#dc5252]">*</span>
          </label>
          <div className="relative">
            <select
              id="req-type"
              value={type}
              onChange={(e) => {
                setType(e.target.value as RequestType);
                setErrorMessage('');
              }}
              className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              <option value="leave">Nghỉ phép</option>
              <option value="overtime">Làm thêm giờ</option>
              <option value="attendance_explanation">Giải trình công</option>
              <option value="other">Khác</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>
        </div>

        {/* Dynamic Fields by Type */}
        {type === 'leave' ? (
          <>
            <div>
              <label
                htmlFor="req-leave-type"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                Loại phép <span className="text-[#dc5252]">*</span>
              </label>
              <div className="relative">
                <select
                  id="req-leave-type"
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
                >
                  {LEAVE_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
              </div>
            </div>

            <div>
              <label
                htmlFor="req-start-date"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                Ngày bắt đầu <span className="text-[#dc5252]">*</span>
              </label>
              <input
                id="req-start-date"
                type="text"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="dd/mm/yyyy"
                className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="req-end-date"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                Ngày kết thúc <span className="text-[#dc5252]">*</span>
              </label>
              <input
                id="req-end-date"
                type="text"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder="dd/mm/yyyy"
                className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
              />
              <p className="mt-1.5 text-[12px] text-[#526478]">
                Gửi đơn trước ngày nghỉ ít nhất 3 ngày.
              </p>
            </div>
          </>
        ) : null}

        {type === 'overtime' ? (
          <>
            <div>
              <label
                htmlFor="req-ot-date"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                Ngày làm thêm <span className="text-[#dc5252]">*</span>
              </label>
              <input
                id="req-ot-date"
                type="text"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="dd/mm/yyyy"
                className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="req-ot-start"
                  className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
                >
                  Giờ bắt đầu <span className="text-[#dc5252]">*</span>
                </label>
                <input
                  id="req-ot-start"
                  type="text"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  placeholder="18:00"
                  className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="req-ot-end"
                  className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
                >
                  Giờ kết thúc <span className="text-[#dc5252]">*</span>
                </label>
                <input
                  id="req-ot-end"
                  type="text"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  placeholder="21:00"
                  className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
                />
              </div>
            </div>
          </>
        ) : null}

        {type === 'attendance_explanation' ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="req-exp-date"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                Ngày cần giải trình <span className="text-[#dc5252]">*</span>
              </label>
              <input
                id="req-exp-date"
                type="text"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="dd/mm/yyyy"
                className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="req-exp-time"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                Giờ thực tế <span className="text-[#dc5252]">*</span>
              </label>
              <input
                id="req-exp-time"
                type="text"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                placeholder="VD: Giờ ra 17:30"
                className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
              />
            </div>
          </div>
        ) : null}

        {type === 'other' ? (
          <>
            <div>
              <label
                htmlFor="req-other-title"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                Tiêu đề yêu cầu <span className="text-[#dc5252]">*</span>
              </label>
              <input
                id="req-other-title"
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="VD: Đề nghị cấp giấy xác nhận công tác"
                className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="req-other-date"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                Ngày áp dụng <span className="text-[#dc5252]">*</span>
              </label>
              <input
                id="req-other-date"
                type="text"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="dd/mm/yyyy"
                className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
              />
            </div>
          </>
        ) : null}

        {/* Reason */}
        <div>
          <label
            htmlFor="req-reason"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Lý do <span className="text-[#dc5252]">*</span>
          </label>
          <textarea
            id="req-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Nhập lý do cụ thể..."
            className="w-full rounded-[8px] border border-[#dce3ea] px-3.5 py-2.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>

        {/* Attachment */}
        <div>
          <p className="mb-1.5 text-[12px] text-[#526478]">
            Minh chứng đính kèm (nếu có)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[13px] font-medium text-[#243447] hover:bg-slate-50"
            >
              <Paperclip className="h-3.5 w-3.5 text-[#526478]" />
              <span>Chọn tệp</span>
            </button>
            {attachmentName ? (
              <span className="truncate text-[13px] text-[#247b95]">
                {attachmentName}
              </span>
            ) : null}
          </div>
        </div>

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
