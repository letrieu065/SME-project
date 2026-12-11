import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoginBrandPanel } from '../components/auth/LoginBrandPanel';
import { LoginForm } from '../components/auth/LoginForm';
import { ResetPasswordStep } from '../components/auth/ResetPasswordStep';
import { authService } from '../services/authService';
import {
  getDefaultHomeRoute,
  type AuthSession,
  type ResetPasswordRequest,
  type ResetPasswordResponse,
} from '../types/auth';

type LoginAuthStep = 'login' | 'forgot-step-1' | 'forgot-step-2';

interface LoginPageProps {
  onLoginSuccess: (session: AuthSession) => void;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const navigate = useNavigate();
  const [authStep, setAuthStep] = useState<LoginAuthStep>('login');
  const [forgotIdentifier, setForgotIdentifier] = useState<string>('');
  const [loginNotice, setLoginNotice] = useState<string>('');

  const handleLogin = async (identifier: string, password: string) => {
    const session = await authService.login({ identifier, password });
    onLoginSuccess(session);
    navigate(getDefaultHomeRoute(session.user.portalRole), {
      replace: true,
    });
  };

  const handleForgotPassword = async (identifier: string): Promise<string> => {
    const result = await authService.requestPasswordReset({ identifier });
    return `${result.message} (${result.sentTo})`;
  };

  const handleForgotStepSuccess = (identifier: string) => {
    setForgotIdentifier(identifier);
    setLoginNotice('');
    setAuthStep('forgot-step-2');
  };

  const handleResetPassword = async (
    payload: ResetPasswordRequest,
  ): Promise<ResetPasswordResponse> => {
    return authService.resetPassword(payload);
  };

  const handleResetSuccess = (message: string) => {
    setLoginNotice(message);
    setAuthStep('login');
  };

  if (authStep === 'forgot-step-2') {
    return (
      <ResetPasswordStep
        identifier={forgotIdentifier}
        onBack={() => setAuthStep('forgot-step-1')}
        onGoToLogin={() => {
          setLoginNotice('');
          setAuthStep('login');
        }}
        onResetPassword={handleResetPassword}
        onResendOtp={handleForgotPassword}
        onResetSuccess={handleResetSuccess}
      />
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-white lg:flex-row">
      <LoginBrandPanel />
      <LoginForm
        initialMode={authStep === 'forgot-step-1' ? 'forgot' : 'login'}
        initialIdentifier={forgotIdentifier}
        loginSuccessNotice={loginNotice}
        onLogin={handleLogin}
        onForgotPassword={handleForgotPassword}
        onForgotStepSuccess={handleForgotStepSuccess}
        onModeChange={(nextMode) => {
          setLoginNotice('');
          setAuthStep(nextMode === 'forgot' ? 'forgot-step-1' : 'login');
        }}
      />
    </div>
  );
}
