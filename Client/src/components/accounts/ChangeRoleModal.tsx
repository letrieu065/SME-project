import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ACCOUNT_ROLE_OPTIONS } from '../../data/accountsMock';
import type { AccountRecord, AccountRole } from '../../types/account';
import { Modal } from '../common/Modal';

interface ChangeRoleModalProps {
  isOpen: boolean;
  account: AccountRecord | null;
  onClose: () => void;
  onSave: (accountId: string, role: AccountRole) => Promise<void>;
}

export function ChangeRoleModal({
  isOpen,
  account,
  onClose,
  onSave,
}: ChangeRoleModalProps) {
  const [selectedRole, setSelectedRole] = useState<AccountRole>('Nhân viên');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen && account) {
      setSelectedRole(account.role);
      setErrorMessage('');
      setIsSaving(false);
    }
  }, [isOpen, account]);

  if (!account) return null;

  const handleSave = async () => {
    setIsSaving(true);
    setErrorMessage('');
    try {
      await onSave(account.id, selectedRole);
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể thay đổi vai trò.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Thay đổi vai trò"
      subtitle={`${account.employeeName} · ${account.employeeCode}`}
      maxWidthClass="max-w-[500px]"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] transition-colors hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e687f] disabled:opacity-70"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>Lưu thay đổi</span>
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-3 pb-3">
        <p className="text-[13px] font-semibold text-[#243447]">Chọn vai trò mới</p>

        <div className="divide-y divide-slate-100 rounded-[10px] border border-[#dce3ea]">
          {ACCOUNT_ROLE_OPTIONS.map((role) => {
            const active = selectedRole === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => setSelectedRole(role)}
                className={`flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-[14px] transition-colors ${
                  active
                    ? 'bg-[#e6f3f7] font-semibold text-[#247b95]'
                    : 'bg-white text-[#243447] hover:bg-[#f5f7fa]'
                }`}
              >
                <span>{role}</span>
                {active ? <Check className="h-4 w-4 text-[#247b95]" /> : null}
              </button>
            );
          })}
        </div>

        <p className="text-[13px] font-medium text-[#247b95]">
          Vai trò đã chọn: {selectedRole}
        </p>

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
