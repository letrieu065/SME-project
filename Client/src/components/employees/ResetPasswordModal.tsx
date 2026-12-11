import { AlertCircle, Loader2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { EmployeeRecord } from '../../types/employee';
import { Modal } from '../common/Modal';

interface ResetPasswordModalProps {
  isOpen: boolean;
  employee: EmployeeRecord | null;
  onClose: () => void;
  onSubmit: (employeeId: string, newPassword: string) => Promise<void>;
}

export function ResetPasswordModal({
  isOpen,
  employee,
  onClose,
  onSubmit,
}: ResetPasswordModalProps) {
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setNewPassword('');
      setConfirmPassword('');
      setErrorMessage('');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!employee) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    if (newPassword.length < 6) {
      setErrorMessage('Mật khẩu mới phải có tối thiểu 6 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Xác nhận mật khẩu mới không khớp.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(employee.id, newPassword);
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể đặt lại mật khẩu.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Đặt lại mật khẩu"
      subtitle="Thiết lập mật khẩu mới cho tài khoản nhân viên"
      maxWidthClass="max-w-[500px]"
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
            form="reset-password-form"
            disabled={isSubmitting}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e687f] disabled:opacity-70"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>Xác nhận</span>
          </button>
        </>
      }
    >
      <form
        id="reset-password-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 pb-3"
      >
        {/* Summary Card */}
        <div className="rounded-[10px] bg-[#f5f7fa] p-4">
          <p className="text-[15px] font-bold text-[#243447]">{employee.fullName}</p>
          <p className="mt-1 text-[13px] text-[#526478]">
            Mã nhân viên: {employee.code}
          </p>
          <p className="mt-0.5 text-[13px] text-[#526478]">
            Số điện thoại: {employee.phone}
          </p>
        </div>

        <div>
          <label
            htmlFor="reset-new-pw"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Mật khẩu mới <span className="text-[#dc5252]">*</span>
          </label>
          <input
            id="reset-new-pw"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Nhập mật khẩu mới"
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="reset-confirm-pw"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Xác nhận mật khẩu <span className="text-[#dc5252]">*</span>
          </label>
          <input
            id="reset-confirm-pw"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Nhập lại mật khẩu mới"
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>

        <p className="text-[12px] text-[#526478]">
          Mật khẩu cũ sẽ không còn hiệu lực sau khi xác nhận.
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
      </form>
    </Modal>
  );
}
