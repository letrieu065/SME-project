import { AlertCircle, Loader2, Lock, Unlock } from 'lucide-react';
import { useState } from 'react';
import type { AccountRecord } from '../../types/account';
import { Modal } from '../common/Modal';

interface ToggleAccountLockModalProps {
  isOpen: boolean;
  account: AccountRecord | null;
  onClose: () => void;
  onConfirm: (accountId: string, lock: boolean) => Promise<void>;
}

export function ToggleAccountLockModal({
  isOpen,
  account,
  onClose,
  onConfirm,
}: ToggleAccountLockModalProps) {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  if (!account) return null;

  const isLocking = account.status === 'active';

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await onConfirm(account.id, isLocking);
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể thay đổi trạng thái tài khoản.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isLocking ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
      subtitle={`${account.employeeName} · ${account.employeeCode}`}
      maxWidthClass="max-w-[460px]"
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
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] px-5 text-[14px] font-semibold text-white disabled:opacity-70 ${
              isLocking
                ? 'bg-[#dc5252] hover:bg-[#c84343]'
                : 'bg-[#247b95] hover:bg-[#1e687f]'
            }`}
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>{isLocking ? 'Xác nhận khóa' : 'Xác nhận mở khóa'}</span>
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-3 pb-3 text-[14px]">
        <div
          className={`flex items-start gap-3 rounded-[10px] p-4 ${
            isLocking ? 'bg-[#dc5252]/10' : 'bg-[#e6f3f7]'
          }`}
        >
          {isLocking ? (
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#dc5252]" />
          ) : (
            <Unlock className="mt-0.5 h-5 w-5 shrink-0 text-[#247b95]" />
          )}
          <p className="text-[#243447]">
            {isLocking
              ? `Tài khoản của ${account.employeeName} (${account.employeeCode}) sẽ không thể đăng nhập cho đến khi được mở khóa lại.`
              : `Khôi phục quyền đăng nhập hệ thống cho tài khoản ${account.employeeName} (${account.employeeCode}).`}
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
