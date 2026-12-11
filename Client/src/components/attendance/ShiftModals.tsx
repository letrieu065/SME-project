import { AlertCircle, ChevronDown, Loader2, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { WEEK_DAYS } from '../../data/attendanceMock';
import type { EmployeeWeeklySchedule, ShiftTemplate } from '../../types/attendance';
import { Modal } from '../common/Modal';

interface CreateShiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: {
    code: string;
    name: string;
    startTime: string;
    endTime: string;
  }) => Promise<void>;
}

export function CreateShiftModal({
  isOpen,
  onClose,
  onCreate,
}: CreateShiftModalProps) {
  const [code, setCode] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [startTime, setStartTime] = useState<string>('08:00');
  const [endTime, setEndTime] = useState<string>('17:00');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setCode('');
      setName('');
      setStartTime('08:00');
      setEndTime('17:00');
      setErrorMessage('');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    if (!code.trim()) {
      setErrorMessage('Vui lòng nhập mã ca.');
      return;
    }
    if (!name.trim()) {
      setErrorMessage('Vui lòng nhập tên ca làm.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreate({ code, name, startTime, endTime });
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tạo ca làm.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo ca làm mới"
      subtitle="Thêm mẫu ca làm việc vào danh sách phân ca"
      maxWidthClass="max-w-[480px]"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="create-shift-form"
            disabled={isSubmitting}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f] disabled:opacity-70"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>Tạo ca làm</span>
          </button>
        </>
      }
    >
      <form
        id="create-shift-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 pb-3"
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="shift-code"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Mã ca <span className="text-[#dc5252]">*</span>
            </label>
            <input
              id="shift-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="VD: CT"
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="shift-name"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Tên ca <span className="text-[#dc5252]">*</span>
            </label>
            <input
              id="shift-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Ca tối"
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="shift-start"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Giờ bắt đầu
            </label>
            <input
              id="shift-start"
              type="text"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="shift-end"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Giờ kết thúc
            </label>
            <input
              id="shift-end"
              type="text"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            />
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

interface AssignShiftModalProps {
  isOpen: boolean;
  schedules: EmployeeWeeklySchedule[];
  templates: ShiftTemplate[];
  presetEmployeeId?: string;
  presetDayKey?: string;
  onClose: () => void;
  onAssign: (
    employeeId: string,
    dayKey: string,
    shiftCode: string | 'remove',
  ) => Promise<void>;
}

export function AssignShiftModal({
  isOpen,
  schedules,
  templates,
  presetEmployeeId,
  presetDayKey,
  onClose,
  onAssign,
}: AssignShiftModalProps) {
  const [employeeId, setEmployeeId] = useState<string>('');
  const [dayKey, setDayKey] = useState<string>(WEEK_DAYS[0].key);
  const [shiftCode, setShiftCode] = useState<string>(templates[0]?.code ?? 'HC');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setEmployeeId(presetEmployeeId ?? schedules[0]?.employeeId ?? '');
      setDayKey(presetDayKey ?? WEEK_DAYS[0].key);
      setShiftCode(templates[0]?.code ?? 'HC');
      setErrorMessage('');
      setIsSubmitting(false);
    }
  }, [isOpen, presetEmployeeId, presetDayKey, schedules, templates]);

  const currentEmployee = schedules.find((s) => s.employeeId === employeeId);
  const currentCell = currentEmployee?.cells[dayKey];
  const hasExistingShift = currentCell?.type === 'shift';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!employeeId) {
      setErrorMessage('Vui lòng chọn nhân viên.');
      return;
    }
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await onAssign(employeeId, dayKey, shiftCode);
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể phân ca.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemove = async () => {
    if (!employeeId) return;
    setIsSubmitting(true);
    try {
      await onAssign(employeeId, dayKey, 'remove');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={hasExistingShift ? 'Chi tiết / Sửa phân ca' : 'Phân ca làm việc'}
      subtitle="Chọn nhân viên, ngày làm việc và ca áp dụng"
      maxWidthClass="max-w-[500px]"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <div>
            {hasExistingShift ? (
              <button
                type="button"
                onClick={handleRemove}
                disabled={isSubmitting}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#dc5252]/30 bg-white px-3.5 text-[13px] font-medium text-[#dc5252] hover:bg-[#dc5252]/5"
              >
                <Trash2 className="h-4 w-4" />
                <span>Xóa phân ca</span>
              </button>
            ) : null}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="assign-shift-form"
              disabled={isSubmitting}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f] disabled:opacity-70"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>Lưu phân ca</span>
            </button>
          </div>
        </div>
      }
    >
      <form
        id="assign-shift-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 pb-3"
      >
        <div>
          <label
            htmlFor="assign-emp"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Nhân viên
          </label>
          <div className="relative">
            <select
              id="assign-emp"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              {schedules.map((emp) => (
                <option key={emp.employeeId} value={emp.employeeId}>
                  {emp.employeeName} ({emp.employeeCode})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>
        </div>

        <div>
          <label
            htmlFor="assign-day"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Ngày trong tuần
          </label>
          <div className="relative">
            <select
              id="assign-day"
              value={dayKey}
              onChange={(e) => setDayKey(e.target.value)}
              className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              {WEEK_DAYS.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>
        </div>

        <div>
          <label
            htmlFor="assign-shift"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Ca làm việc
          </label>
          <div className="relative">
            <select
              id="assign-shift"
              value={shiftCode}
              onChange={(e) => setShiftCode(e.target.value)}
              className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              {templates.map((t) => (
                <option key={t.id} value={t.code}>
                  {t.code} — {t.name} ({t.startTime} – {t.endTime})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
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
