import { AlertCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import type { ContractRecord } from '../../types/contract';
import { Modal } from '../common/Modal';

interface DeleteContractModalProps {
  isOpen: boolean;
  contract: ContractRecord | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export function DeleteContractModal({
  isOpen,
  contract,
  onClose,
  onConfirm,
}: DeleteContractModalProps) {
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  if (!contract) return null;

  const handleConfirm = async () => {
    setIsDeleting(true);
    setErrorMessage('');
    try {
      await onConfirm(contract.id);
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể xóa hợp đồng.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Xác nhận xóa hợp đồng"
      subtitle="Thao tác này không thể hoàn tác"
      maxWidthClass="max-w-[460px]"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] transition-colors hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#dc5252] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#c84343] disabled:opacity-70"
          >
            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>Xóa hợp đồng</span>
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-3 pb-3 text-[14px]">
        <div className="flex items-start gap-3 rounded-[10px] bg-[#dc5252]/10 p-4 text-[#243447]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#dc5252]" />
          <p>
            Bạn có chắc chắn muốn xóa hợp đồng{' '}
            <span className="font-semibold">{contract.code}</span> của nhân viên{' '}
            <span className="font-semibold">{contract.employeeName}</span>?
          </p>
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
      </div>
    </Modal>
  );
}
