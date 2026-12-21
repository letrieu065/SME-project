import { AlertCircle, CheckCircle2, ChevronLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  MOCK_DEMO_CREDENTIALS,
  MOCK_EMPLOYEE_DEMO_CREDENTIALS,
  MOCK_MANAGER_DEMO_CREDENTIALS,
} from '../../data/authMock';
import { isMockMode } from '../../services/apiClient';
import type { AsyncStatus } from '../../types/common';

interface LoginFormProps {
  initialMode?: 'login' | 'forgot';
  initialIdentifier?: string;
  loginSuccessNotice?: string;
  onLogin: (identifier: string, password: string) => Promise<void>;
  onForgotPassword: (identifier: string) => Promise<string>;
  onForgotStepSuccess?: (identifier: string) => void;
  onModeChange?: (mode: 'login' | 'forgot') => void;
}

export function LoginForm({
  initialMode = 'login',
  initialIdentifier = '',
  loginSuccessNotice = '',
  onLogin,
  onForgotPassword,
  onForgotStepSuccess,
  onModeChange,
}: LoginFormProps) {
  const [mode, setMode] = useState<'login' | 'forgot'>(initialMode);
  const [identifier, setIdentifier] = useState<string>(initialIdentifier);
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [status, setStatus] = useState<AsyncStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [noticeMessage, setNoticeMessage] = useState<string>(loginSuccessNotice);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialIdentifier) {
      setIdentifier(initialIdentifier);
    }
  }, [initialIdentifier]);

  useEffect(() => {
    setNoticeMessage(loginSuccessNotice);
  }, [loginSuccessNotice]);

  const handleFillDemo = () => {
    setIdentifier(MOCK_DEMO_CREDENTIALS.identifier);
    setPassword(MOCK_DEMO_CREDENTIALS.password);
    setErrorMessage('');
  };

  const handleFillEmployeeDemo = () => {
    setIdentifier(MOCK_EMPLOYEE_DEMO_CREDENTIALS.identifier);
    setPassword(MOCK_EMPLOYEE_DEMO_CREDENTIALS.password);
    setErrorMessage('');
  };

  const handleFillManagerDemo = () => {
    setIdentifier(MOCK_MANAGER_DEMO_CREDENTIALS.identifier);
    setPassword(MOCK_MANAGER_DEMO_CREDENTIALS.password);
    setErrorMessage('');
  };

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const handleSubmitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier) {
      setErrorMessage('Vui lòng nhập email.');
      setStatus('error');
      return;
    }
    if (!isValidEmail(trimmedIdentifier)) {
      setErrorMessage('Email không đúng định dạng.');
      setStatus('error');
      return;
    }
    if (!password) {
      setErrorMessage('Vui lòng nhập mật khẩu.');
      setStatus('error');
      return;
    }

    setStatus('loading');
    try {
      await onLogin(trimmedIdentifier, password);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Đăng nhập thất bại. Vui lòng thử lại.',
      );
    }
  };

  const handleSubmitForgot = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier) {
      setErrorMessage('Vui lòng nhập email để khôi phục mật khẩu.');
      setStatus('error');
      return;
    }
    if (!isValidEmail(trimmedIdentifier)) {
      setErrorMessage('Email không đúng định dạng.');
      setStatus('error');
      return;
    }

    setStatus('loading');
    try {
      const message = await onForgotPassword(trimmedIdentifier);
      setStatus('success');
      if (onForgotStepSuccess) {
        onForgotStepSuccess(trimmedIdentifier);
      } else {
        setSuccessMessage(message);
      }
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể gửi yêu cầu khôi phục mật khẩu.',
      );
    }
  };

  const switchMode = (nextMode: 'login' | 'forgot') => {
    setMode(nextMode);
    setStatus('idle');
    setErrorMessage('');
    setSuccessMessage('');
    setNoticeMessage('');
    onModeChange?.(nextMode);
  };

  const isLoading = status === 'loading';

  return (
    <div className="flex w-full flex-1 items-center justify-center bg-white px-6 py-12 lg:w-1/2 lg:px-14">
      <div className="w-full max-w-[460px]">
        {/* Header with back chevron */}
        <div className="mb-7 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => switchMode('login')}
            aria-label={mode === 'forgot' ? 'Quay lại đăng nhập' : 'Quay lại'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#49a5c1] transition-colors hover:bg-[#e6faff]"
          >
            <ChevronLeft className="h-7 w-7" strokeWidth={2.2} />
          </button>
          <h2 className="text-[23px] font-semibold leading-[1.214] text-[#49a5c1]">
            {mode === 'login' ? 'Đăng nhập' : 'Quên mật khẩu'}
          </h2>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleSubmitLogin} noValidate className="flex flex-col">
            {/* Identifier Input */}
            <label htmlFor="login-identifier" className="sr-only">
              Email hoặc số điện thoại
            </label>
            <input
              id="login-identifier"
              type="email"
              autoComplete="username"
              value={identifier}
              onChange={(event) => {
                setIdentifier(event.target.value);
                if (errorMessage) setErrorMessage('');
                if (noticeMessage) setNoticeMessage('');
              }}
              placeholder="Email"
              disabled={isLoading}
              className="h-[62px] w-full bg-[#e6faff] px-[22px] text-[20px] font-light text-[#243447] placeholder:font-extralight placeholder:text-[#8590a4] focus:ring-2 focus:ring-[#49a5c1] focus:outline-none disabled:opacity-60 sm:text-[23px]"
            />

            {/* Password Input */}
            <div className="relative mt-[24px]">
              <label htmlFor="login-password" className="sr-only">
                Mật khẩu
              </label>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (errorMessage) setErrorMessage('');
                  if (noticeMessage) setNoticeMessage('');
                }}
                placeholder="Mật khẩu"
                disabled={isLoading}
                className="h-[62px] w-full bg-[#e6faff] px-[22px] pr-14 text-[20px] font-light text-[#243447] placeholder:font-extralight placeholder:text-[#8590a4] focus:ring-2 focus:ring-[#49a5c1] focus:outline-none disabled:opacity-60 sm:text-[23px]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer text-[#8590a4] transition-colors hover:text-[#49a5c1]"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            {/* Tài khoản demo chỉ hiển thị ở chế độ mock và liên kết quên mật khẩu */}
            <div className="mt-[18px] flex flex-wrap items-center justify-between gap-2">
              {isMockMode ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleFillDemo}
                    className="cursor-pointer text-xs font-medium text-[#49a5c1] hover:underline"
                  >
                    Điền nhanh tài khoản HR
                  </button>
                  <span className="text-xs text-[#dce3ea]">|</span>
                  <button
                    type="button"
                    onClick={handleFillManagerDemo}
                    className="cursor-pointer text-xs font-medium text-[#1b647a] hover:underline"
                  >
                    Điền nhanh tài khoản Manager
                  </button>
                  <span className="text-xs text-[#dce3ea]">|</span>
                  <button
                    type="button"
                    onClick={handleFillEmployeeDemo}
                    className="cursor-pointer text-xs font-medium text-[#247b95] hover:underline"
                  >
                    Điền nhanh tài khoản Nhân viên
                  </button>
                </div>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="cursor-pointer text-[19px] font-extralight leading-[1.214] text-[#8590a4] underline decoration-solid underline-offset-4 transition-colors hover:text-[#49a5c1] sm:text-[23px]"
              >
                Quên mật khẩu
              </button>
            </div>

            {/* Error Alert */}
            {errorMessage ? (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-lg bg-[#dc5252]/10 px-4 py-3 text-sm text-[#dc5252]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            ) : noticeMessage ? (
              <div
                role="status"
                className="mt-4 flex items-center gap-2 rounded-lg bg-[#49a5c1]/15 px-4 py-3 text-sm text-[#247b95]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{noticeMessage}</span>
              </div>
            ) : null}

            {/* Primary Submit Pill */}
            <div className="mt-[28px] flex justify-center">
              <button
                type="submit"
                disabled={isLoading}
                className="flex h-[61px] w-[307px] cursor-pointer items-center justify-center gap-2.5 rounded-[23px] border border-[#49a5c1] bg-[#49a5c1] text-[26px] font-semibold leading-[1.214] text-white transition-colors hover:bg-[#3d94af] disabled:cursor-not-allowed disabled:opacity-70 sm:text-[31px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span className="text-[22px]">Đang xử lý...</span>
                  </>
                ) : (
                  'Đăng nhập'
                )}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSubmitForgot} noValidate className="flex flex-col">
            <p className="mb-4 text-[15px] text-[#526478]">
              Nhập email hoặc số điện thoại đã đăng ký để nhận hướng dẫn đặt lại mật khẩu.
            </p>

            <label htmlFor="forgot-identifier" className="sr-only">
              Email hoặc số điện thoại
            </label>
            <input
              id="forgot-identifier"
              type="text"
              value={identifier}
              onChange={(event) => {
                setIdentifier(event.target.value);
                if (errorMessage) setErrorMessage('');
                if (noticeMessage) setNoticeMessage('');
              }}
              placeholder="Email hoặc số điện thoại"
              disabled={isLoading}
              className="h-[62px] w-full bg-[#e6faff] px-[22px] text-[20px] font-light text-[#243447] placeholder:font-extralight placeholder:text-[#8590a4] focus:ring-2 focus:ring-[#49a5c1] focus:outline-none disabled:opacity-60 sm:text-[23px]"
            />

            {errorMessage ? (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-lg bg-[#dc5252]/10 px-4 py-3 text-sm text-[#dc5252]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            {successMessage ? (
              <div
                role="status"
                className="mt-4 flex items-center gap-2 rounded-lg bg-[#49a5c1]/15 px-4 py-3 text-sm text-[#247b95]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{successMessage}</span>
              </div>
            ) : null}

            <div className="mt-7 flex flex-col items-center gap-3">
              <button
                type="submit"
                disabled={isLoading}
                className="flex h-[56px] w-[307px] cursor-pointer items-center justify-center gap-2 rounded-[23px] bg-[#49a5c1] text-[22px] font-semibold text-white transition-colors hover:bg-[#3d94af] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Đang gửi...</span>
                  </>
                ) : (
                  'Gửi yêu cầu'
                )}
              </button>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="cursor-pointer text-sm font-medium text-[#247b95] hover:underline"
              >
                Quay lại đăng nhập
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
