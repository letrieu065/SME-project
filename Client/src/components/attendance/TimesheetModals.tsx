import { AlertCircle, AlertTriangle, Loader2, Lock } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { EmployeeTimesheetRow, TimesheetDayCell } from '../../types/attendance';
import { Modal } from '../common/Modal';

interface TimesheetCellModalProps {
  isOpen: boolean;
  row: EmployeeTimesheetRow | null;
  cell: TimesheetDayCell | null;
  isLocked: boolean;
  canAdjust: boolean;
  onClose: () => void;
  onAdjust: (
    employeeId: string,
    day: number,
    checkIn: string,
    checkOut: string,
    recordId?: string,
  ) => Promise<void>;
}

export function TimesheetCellModal({
  isOpen,
  row,
  cell,
  isLocked,
  canAdjust,
  onClose,
  onAdjust,
}: TimesheetCellModalProps) {
  const [checkIn, setCheckIn] = useState<string>('08:00');
  const [checkOut, setCheckOut] = useState<string>('17:00');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen && cell) {
      setCheckIn(cell.checkIn === '—' ? '08:00' : cell.checkIn);
      setCheckOut(cell.checkOut === '—' ? '17:00' : cell.checkOut);
      setErrorMessage('');
      setIsSubmitting(false);
    }
  }, [isOpen, cell]);

  if (!row || !cell) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!checkIn.trim() || !checkOut.trim()) {
      setErrorMessage('Vui lòng nhập đầy đủ giờ vào và giờ ra.');
      return;
    }
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await onAdjust(row.employeeId, cell.day, checkIn.trim(), checkOut.trim(), cell.id);
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể cập nhật ngày công.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Chi tiết ngày công ${String(cell.day).padStart(2, '0')}/12/2026`}
      subtitle={`${row.employeeName} (${row.employeeCode}) · Phòng ${row.department}`}
      maxWidthClass="max-w-[480px]"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
          >
            Đóng
          </button>
          {!isLocked && canAdjust ? (
            <button
              type="submit"
              form="timesheet-cell-form"
              disabled={isSubmitting}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f] disabled:opacity-70"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>Lưu công</span>
            </button>
          ) : null}
        </>
      }
    >
      <form
        id="timesheet-cell-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 pb-3 text-[14px]"
      >
        <div className="grid grid-cols-2 gap-3 rounded-[10px] bg-[#f5f7fa] p-4">
          <div>
            <p className="text-[12px] text-[#526478]">Ký hiệu ngày công</p>
            <p className="mt-0.5 font-semibold text-[#243447]">
              {cell.daySymbol}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Giờ công ghi nhận</p>
            <p className="mt-0.5 font-semibold text-[#247b95]">
              {cell.hoursText}
            </p>
          </div>
        </div>

        {isLocked ? (
          <div className="flex items-center gap-2 rounded-[8px] bg-slate-100 px-3.5 py-2.5 text-[13px] text-[#526478]">
            <Lock className="h-4 w-4 shrink-0" />
            <span>Bảng công tháng đã chốt, không thể chỉnh sửa dữ liệu.</span>
          </div>
        ) : canAdjust ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="ts-in"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                Giờ vào
              </label>
              <input
                id="ts-in"
                type="text"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="ts-out"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                Giờ ra
              </label>
              <input
                id="ts-out"
                type="text"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <div className="rounded-[8px] bg-slate-100 px-3.5 py-2.5 text-[13px] text-[#526478]">
            Tài khoản hiện tại chỉ có quyền xem bảng công.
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

interface LockTimesheetModalProps {
  isOpen: boolean;
  monthLabel: string;
  unresolvedErrorCount: number;
  onClose: () => void;
  onGoFixErrors: () => void;
  onConfirmLock: () => Promise<void>;
}

export function LockTimesheetModal({
  isOpen,
  monthLabel,
  unresolvedErrorCount,
  onClose,
  onGoFixErrors,
  onConfirmLock,
}: LockTimesheetModalProps) {
  const [isLocking, setIsLocking] = useState<boolean>(false);
  const hasErrors = unresolvedErrorCount > 0;

  const handleLock = async () => {
    setIsLocking(true);
    try {
      await onConfirmLock();
      onClose();
    } finally {
      setIsLocking(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={hasErrors ? 'Chưa thể chốt bảng công' : 'Xác nhận chốt bảng công'}
      subtitle={monthLabel}
      maxWidthClass="max-w-[460px]"
      footer={
        hasErrors ? (
          <>
            <button
              type="button"
              onClick={onClose}
              className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoFixErrors();
              }}
              className="h-10 cursor-pointer rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f]"
            >
              Xem công lỗi
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onClose}
              className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleLock}
              disabled={isLocking}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f] disabled:opacity-70"
            >
              {isLocking ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>Chốt &amp; khóa</span>
            </button>
          </>
        )
      }
    >
      <div className="pb-3 text-[14px]">
        {hasErrors ? (
          <div className="flex items-start gap-3 rounded-[10px] bg-[#e6a23c]/15 p-4 text-[#243447]">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#b45309]" />
            <p>
              Hiện còn <span className="font-semibold">{unresolvedErrorCount}</span> bản
              ghi <span className="font-semibold">Công lỗi</span> chưa được giải
              trình hoặc điều chỉnh. Vui lòng xử lý hết trước khi chốt bảng công.
            </p>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-[10px] bg-[#e6f3f7] p-4 text-[#243447]">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#247b95]" />
            <p>
              Sau khi chốt bảng công <span className="font-semibold">{monthLabel}</span>,
              dữ liệu sẽ được khóa để chuyển sang kỳ tính lương. Bạn có chắc chắn muốn
              tiếp tục?
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
