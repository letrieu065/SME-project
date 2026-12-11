import { AlertCircle, ChevronDown, Loader2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  CONTRACT_STATUS_OPTIONS,
  CONTRACT_TYPE_OPTIONS,
} from '../../data/contractsMock';
import { MOCK_EMPLOYEES } from '../../data/employeesMock';
import type {
  ContractRecord,
  ContractStatus,
  ContractType,
  CreateContractPayload,
  UpdateContractPayload,
} from '../../types/contract';
import { Modal } from '../common/Modal';

interface ContractFormModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  contract: ContractRecord | null;
  onClose: () => void;
  onCreate: (payload: CreateContractPayload) => Promise<void>;
  onUpdate: (id: string, payload: UpdateContractPayload) => Promise<void>;
}

export function ContractFormModal({
  isOpen,
  mode,
  contract,
  onClose,
  onCreate,
  onUpdate,
}: ContractFormModalProps) {
  const [employeeId, setEmployeeId] = useState<string>('');
  const [code, setCode] = useState<string>('');
  const [type, setType] = useState<ContractType | ''>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [status, setStatus] = useState<ContractStatus>('active');
  const [baseSalary, setBaseSalary] = useState<string>('');
  const [allowance, setAllowance] = useState<string>('0');
  const [notes, setNotes] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    setIsSubmitting(false);

    if (mode === 'edit' && contract) {
      setEmployeeId(contract.employeeId);
      setCode(contract.code);
      setType(contract.type);
      setStartDate(contract.startDate);
      setEndDate(contract.endDate === '—' ? '' : contract.endDate);
      setStatus(contract.status);
      setBaseSalary(String(contract.baseSalary));
      setAllowance(String(contract.allowance));
      setNotes(contract.notes);
    } else {
      setEmployeeId('');
      setCode('');
      setType('');
      setStartDate('');
      setEndDate('');
      setStatus('active');
      setBaseSalary('');
      setAllowance('0');
      setNotes('');
    }
  }, [isOpen, mode, contract]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    if (!employeeId) {
      setErrorMessage('Vui lòng chọn nhân viên.');
      return;
    }
    if (!code.trim()) {
      setErrorMessage('Vui lòng nhập mã hợp đồng.');
      return;
    }
    if (!type) {
      setErrorMessage('Vui lòng chọn loại hợp đồng.');
      return;
    }
    if (!startDate.trim()) {
      setErrorMessage('Vui lòng nhập ngày bắt đầu.');
      return;
    }
    const parsedSalary = Number(baseSalary);
    if (!baseSalary.trim() || Number.isNaN(parsedSalary) || parsedSalary <= 0) {
      setErrorMessage('Vui lòng nhập mức lương cơ bản hợp lệ.');
      return;
    }
    const parsedAllowance = allowance.trim() === '' ? 0 : Number(allowance);
    if (Number.isNaN(parsedAllowance) || parsedAllowance < 0) {
      setErrorMessage('Phụ cấp không hợp lệ.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'create') {
        await onCreate({
          employeeId,
          code: code.trim(),
          type,
          startDate: startDate.trim(),
          endDate: endDate.trim(),
          baseSalary: parsedSalary,
          allowance: parsedAllowance,
          notes: notes.trim(),
        });
      } else if (contract) {
        await onUpdate(contract.id, {
          employeeId,
          code: code.trim(),
          type,
          startDate: startDate.trim(),
          endDate: endDate.trim(),
          status,
          baseSalary: parsedSalary,
          allowance: parsedAllowance,
          notes: notes.trim(),
        });
      }
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể lưu hợp đồng.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'create' ? 'Tạo hợp đồng mới' : 'Chỉnh sửa hợp đồng'}
      subtitle={
        mode === 'create'
          ? 'Khai báo thông tin hợp đồng lao động'
          : `Cập nhật hợp đồng ${contract?.code ?? ''}`
      }
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] transition-colors hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="contract-form"
            disabled={isSubmitting}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e687f] disabled:opacity-70"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>{mode === 'create' ? 'Tạo hợp đồng' : 'Lưu thay đổi'}</span>
          </button>
        </>
      }
    >
      <form
        id="contract-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 pb-3"
      >
        <div>
          <label
            htmlFor="contract-employee"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Nhân viên <span className="text-[#dc5252]">*</span>
          </label>
          <div className="relative">
            <select
              id="contract-employee"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              <option value="">Chọn nhân viên</option>
              {MOCK_EMPLOYEES.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.fullName} ({emp.code} · {emp.department})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>
        </div>

        <div>
          <label
            htmlFor="contract-code"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Mã hợp đồng <span className="text-[#dc5252]">*</span>
          </label>
          <input
            id="contract-code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="HD000"
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contract-type"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Loại hợp đồng <span className="text-[#dc5252]">*</span>
          </label>
          <div className="relative">
            <select
              id="contract-type"
              value={type}
              onChange={(e) => setType(e.target.value as ContractType | '')}
              className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              <option value="">Chọn loại hợp đồng</option>
              {CONTRACT_TYPE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contract-start"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Ngày bắt đầu <span className="text-[#dc5252]">*</span>
            </label>
            <input
              id="contract-start"
              type="text"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="dd/mm/yyyy"
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contract-end"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Ngày kết thúc
            </label>
            <input
              id="contract-end"
              type="text"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder="dd/mm/yyyy"
              disabled={type === 'Không xác định thời hạn'}
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none disabled:bg-slate-50"
            />
          </div>
        </div>

        <p className="-mt-2 text-[12px] text-[#526478]">
          Để trống ngày kết thúc nếu không xác định thời hạn.
        </p>

        {mode === 'edit' ? (
          <div>
            <label
              htmlFor="contract-status"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Trạng thái hiệu lực
            </label>
            <div className="relative">
              <select
                id="contract-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ContractStatus)}
                className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
              >
                {CONTRACT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
            </div>
          </div>
        ) : null}

        <p className="pt-1 text-[12px] font-bold uppercase tracking-wide text-[#247b95]">
          THÔNG TIN LƯƠNG
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contract-salary"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Lương cơ bản (VNĐ) <span className="text-[#dc5252]">*</span>
            </label>
            <input
              id="contract-salary"
              type="number"
              min={0}
              value={baseSalary}
              onChange={(e) => setBaseSalary(e.target.value)}
              placeholder="Nhập số tiền"
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contract-allowance"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Phụ cấp (VNĐ)
            </label>
            <input
              id="contract-allowance"
              type="number"
              min={0}
              value={allowance}
              onChange={(e) => setAllowance(e.target.value)}
              placeholder="0"
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contract-notes"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Ghi chú
          </label>
          <textarea
            id="contract-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Thông tin bổ sung (nếu có)"
            className="w-full rounded-[8px] border border-[#dce3ea] px-3.5 py-2.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
          />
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
