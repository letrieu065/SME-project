import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import ptitLogoTeal from '../../assets/ptit-hrm-logo-teal.png';
import type { ResetPasswordRequest, ResetPasswordResponse } from '../../types/auth';

interface ResetPasswordStepProps {
  identifier: string;
  onBack: () => void;
  onGoToLogin: () => void;
  onResetPassword: (payload: ResetPasswordRequest) => Promise<ResetPasswordResponse>;
  onResendOtp: (identifier: string) => Promise<string>;
  onResetSuccess: (message: string) => void;
}

export function ResetPasswordStep({
  identifier,
  onBack,
  onGoToLogin,
  onResetPassword,
  onResendOtp,
  onResetSuccess,
}: ResetPasswordStepProps) {
  const [otp, setOtp] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const [isResending, setIsResending] = useState<boolean>(false);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [resendMessage, setResendMessage] = useState<string>('');
  const [resendError, setResendError] = useState<string>('');

  useEffect(() => {
    if (resendCooldown <= 0) {
      return;
    }
    const timerId = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => {
      window.clearInterval(timerId);
    };
  }, [resendCooldown]);

  const hasPasswordMismatch =
    confirmPassword.length > 0 && confirmPassword !== newPassword;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    const trimmedOtp = otp.trim();
    if (!/^\d{6}$/.test(trimmedOtp)) {
      setErrorMessage('Vui lòng nhập mã OTP gồm đúng 6 chữ số.');
      return;
    }

    if (
      newPassword.length < 8 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      setErrorMessage(
        'Mật khẩu mới phải có ít nhất 8 ký tự, gồm chữ hoa, chữ thường và chữ số.',
      );
      return;
    }

    if (!confirmPassword || newPassword !== confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không khớp với mật khẩu mới.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await onResetPassword({
        identifier,
        otp: trimmedOtp,
        newPassword,
        confirmPassword,
      });
      onResetSuccess(response.message);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Không thể đặt lại mật khẩu. Vui lòng thử lại.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (isResending || isSubmitting || resendCooldown > 0) {
      return;
    }

    setResendMessage('');
    setResendError('');
    setIsResending(true);

    try {
      const msg = await onResendOtp(identifier);
      setResendMessage(msg);
      setResendCooldown(30);
    } catch (error) {
      setResendError(
        error instanceof Error
          ? error.message
          : 'Không thể gửi lại mã OTP. Vui lòng thử lại.',
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f5f7fa] pb-12">
      {/* Top-left PTIT HRM Logo */}
      <header className="px-6 pt-[10px] sm:px-[40px]">
        <button
          type="button"
          onClick={onGoToLogin}
          aria-label="Quay về trang đăng nhập"
          className="inline-flex cursor-pointer items-center gap-[10px] text-left focus:outline-none"
        >
          <img
            src={ptitLogoTeal}
            alt="PTIT HRM"
            className="h-[45px] w-[46px] shrink-0 object-cover"
          />
          <div className="text-[23px] font-extrabold leading-[0.98] tracking-[0.47em] text-[#49a5c1]">
            <p className="mb-0">ptit</p>
            <p>hrm</p>
          </div>
        </button>
      </header>

      {/* Centered Content Column */}
      <main className="mx-auto mt-10 w-full max-w-[580px] px-4 sm:mt-[68px] sm:px-0">
        {/* Step 2 Instruction Card */}
        <section className="rounded-[10px] bg-[#eaf5f8] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[12px] font-semibold text-[#247b95]">
              BƯỚC 2 / 2
            </span>
            {identifier.trim() ? (
              <span className="text-[12px] font-normal text-[#526478]">
                • {identifier.trim()}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-[15px] font-medium text-[#243447]">
            Nhập mã OTP được gửi đến email đã đăng ký.
          </p>
          <p className="mt-1 text-[13px] font-normal text-[#526478]">
            Mật khẩu mới không được trùng với mật khẩu trước đó.
          </p>
        </section>

        {/* Reset Password Form Card */}
        <section className="mt-[19px] rounded-[12px] bg-white p-6">
          <h1 className="text-[28px] font-semibold leading-tight text-[#243447]">
            Đặt lại mật khẩu
          </h1>

          <form onSubmit={handleSubmit} noValidate className="mt-4 flex flex-col gap-4">
            {/* Mã OTP */}
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="reset-otp"
                className="text-[13px] font-medium text-[#243447]"
              >
                Mã OTP
              </label>
              <input
                id="reset-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                onChange={(event) => {
                  const digitsOnly = event.target.value.replace(/\D/g, '').slice(0, 6);
                  setOtp(digitsOnly);
                  if (errorMessage) setErrorMessage('');
                }}
                placeholder="Nhập mã 6 chữ số"
                disabled={isSubmitting}
                className="h-[40px] w-full rounded-[8px] border border-[#dce3ea] bg-white px-3 text-[14px] text-[#243447] placeholder:text-[#64748b] focus:border-[#247b95] focus:ring-2 focus:ring-[#247b95]/20 focus:outline-none disabled:opacity-60"
              />
            </div>

            {/* Mật khẩu mới */}
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="reset-new-password"
                className="text-[13px] font-medium text-[#243447]"
              >
                Mật khẩu mới
              </label>
              <div className="relative">
                <input
                  id="reset-new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => {
                    setNewPassword(event.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="Nhập mật khẩu mới"
                  disabled={isSubmitting}
                  className="h-[40px] w-full rounded-[8px] border border-[#dce3ea] bg-white px-3 pr-10 text-[14px] text-[#243447] placeholder:text-[#64748b] focus:border-[#247b95] focus:ring-2 focus:ring-[#247b95]/20 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Ẩn mật khẩu mới' : 'Hiện mật khẩu mới'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#64748b] transition-colors hover:text-[#247b95]"
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Xác nhận mật khẩu */}
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="reset-confirm-password"
                className="text-[13px] font-medium text-[#243447]"
              >
                Xác nhận mật khẩu
              </label>
              <div className="relative">
                <input
                  id="reset-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="Nhập lại mật khẩu"
                  disabled={isSubmitting}
                  className="h-[40px] w-full rounded-[8px] border border-[#dce3ea] bg-white px-3 pr-10 text-[14px] text-[#243447] placeholder:text-[#64748b] focus:border-[#247b95] focus:ring-2 focus:ring-[#247b95]/20 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? 'Ẩn xác nhận mật khẩu'
                      : 'Hiện xác nhận mật khẩu'
                  }
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#64748b] transition-colors hover:text-[#247b95]"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {hasPasswordMismatch ? (
                <p className="text-[12px] text-[#dc5252]">
                  Mật khẩu xác nhận chưa khớp với mật khẩu mới.
                </p>
              ) : null}
            </div>

            {/* Error Alert Banner */}
            {errorMessage ? (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-[8px] bg-[#dc5252]/10 px-3.5 py-2.5 text-[13px] text-[#dc5252]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            {/* Actions */}
            <div className="flex h-[44px] items-center justify-end gap-3">
              <button
                type="button"
                onClick={onBack}
                disabled={isSubmitting}
                className="h-[40px] cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-[18px] text-[14px] font-medium text-[#526478] transition-colors hover:bg-[#f5f7fa] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Quay lại
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-[40px] cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#247b95] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e687e] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang xử lý...</span>
                  </>
                ) : (
                  'Đặt lại mật khẩu'
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Resend OTP Footer */}
        <div className="mt-[18px] flex flex-wrap items-center gap-4 sm:gap-[32px]">
          <button
            type="button"
            onClick={handleResend}
            disabled={isResending || isSubmitting || resendCooldown > 0}
            className="inline-flex h-[40px] cursor-pointer items-center justify-center gap-2 rounded-[8px] border border-[#e0e6ed] bg-white px-[18px] text-[14px] font-medium text-[#243447] transition-colors hover:bg-[#eaf5f8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isResending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Đang gửi...</span>
              </>
            ) : resendCooldown > 0 ? (
              `Gửi lại mã OTP (${resendCooldown}s)`
            ) : (
              'Gửi lại mã OTP'
            )}
          </button>
          <p className="text-[13px] font-normal text-[#526478]">
            Chưa nhận được mã? Kiểm tra hộp thư đến và thư rác.
          </p>
        </div>

        {/* Resend Feedback */}
        {resendMessage ? (
          <div
            role="status"
            className="mt-3 flex items-center gap-2 rounded-[8px] bg-[#eaf5f8] px-3.5 py-2.5 text-[13px] text-[#247b95]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{resendMessage}</span>
          </div>
        ) : null}

        {resendError ? (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-[8px] bg-[#dc5252]/10 px-3.5 py-2.5 text-[13px] text-[#dc5252]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{resendError}</span>
          </div>
        ) : null}
      </main>
    </div>
  );
}
