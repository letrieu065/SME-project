import { AlertCircle, Loader2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { AttendanceLogRecord } from '../../types/attendance';
import { Modal } from '../common/Modal';

interface AttendanceLogDetailModalProps {
  isOpen: boolean;
  log: AttendanceLogRecord | null;
  onClose: () => void;
  canAdjust: boolean;
  onAdjust: (
    logId: string,
    checkIn: string,
    checkOut: string,
    note: string,
  ) => Promise<void>;
}

export function AttendanceLogDetailModal({
  isOpen,
  log,
  onClose,
  canAdjust,
  onAdjust,
}: AttendanceLogDetailModalProps) {
  const [checkIn, setCheckIn] = useState<string>('');
  const [checkOut, setCheckOut] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen && log) {
      setCheckIn(log.checkIn === '—' ? '08:00' : log.checkIn);
      setCheckOut(log.checkOut === '—' ? '17:00' : log.checkOut);
      setNote(log.note ?? '');
      setErrorMessage('');
      setIsSubmitting(false);
    }
  }, [isOpen, log]);

  if (!log) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    if (!checkIn.trim() || !checkOut.trim()) {
      setErrorMessage('Vui lòng nhập đầy đủ giờ vào và giờ ra.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onAdjust(log.id, checkIn.trim(), checkOut.trim(), note.trim());
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể điều chỉnh giờ công.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Chi tiết chấm công ngày"
      subtitle={`${log.employeeName} (${log.employeeCode}) · Ngày ${log.date}`}
      maxWidthClass="max-w-[500px]"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
          >
            Đóng
          </button>
          {canAdjust ? (
            <button
              type="submit"
              form="adjust-log-form"
              disabled={isSubmitting}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f] disabled:opacity-70"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>Xác nhận điều chỉnh</span>
            </button>
          ) : null}
        </>
      }
    >
      <form
        id="adjust-log-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 pb-3 text-[14px]"
      >
        <div className="grid grid-cols-2 gap-3 rounded-[10px] bg-[#f5f7fa] p-4">
          <div>
            <p className="text-[12px] text-[#526478]">Phòng ban</p>
            <p className="mt-0.5 font-medium text-[#243447]">{log.department}</p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Ngày làm việc</p>
            <p className="mt-0.5 font-medium text-[#243447]">{log.date}</p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Trạng thái hiện tại</p>
            <p className="mt-0.5 font-semibold text-[#247b95]">
              {log.statusLabel}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Giờ công</p>
            <p className="mt-0.5 text-[#243447]">{log.workHours}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="adj-checkin"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Giờ vào
            </label>
            <input
              id="adj-checkin"
              type="text"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              readOnly={!canAdjust}
              placeholder="08:00"
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="adj-checkout"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Giờ ra
            </label>
            <input
              id="adj-checkout"
              type="text"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              readOnly={!canAdjust}
              placeholder="17:00"
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="adj-note"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Ghi chú điều chỉnh
          </label>
          <input
            id="adj-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            readOnly={!canAdjust}
            placeholder="Nhập lý do điều chỉnh..."
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>

        {!canAdjust ? (
          <p className="rounded-lg bg-slate-100 px-3.5 py-2.5 text-[13px] text-[#526478]">
            Tài khoản hiện tại chỉ có quyền xem dữ liệu chấm công.
          </p>
        ) : null}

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
