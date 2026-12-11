import {
  MOCK_AUTH_SESSION,
  MOCK_DEMO_CREDENTIALS,
  MOCK_DIRECTOR_AUTH_SESSION,
  MOCK_EMPLOYEE_AUTH_SESSION,
  MOCK_MANAGER_AUTH_SESSION,
} from '../data/authMock';
import type {
  AuthSession,
  AuthUser,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  LoginRequest,
  ResetPasswordRequest,
  ResetPasswordResponse,
} from '../types/auth';
import type { ApiResponse } from '../types/common';
import {
  AUTH_TOKEN_STORAGE_KEY,
  AUTH_USER_STORAGE_KEY,
  ApiClientError,
  apiClient,
  isMockMode,
  mockDelay,
} from './apiClient';

function persistSession(session: AuthSession): void {
  try {
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, session.accessToken);
    localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(session.user));
  } catch {
    // Ignore storage quota errors
  }
}

export function readStoredSession(): AuthSession | null {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    const rawUser = localStorage.getItem(AUTH_USER_STORAGE_KEY);
    if (!token || !rawUser) {
      return null;
    }
    const user = JSON.parse(rawUser) as AuthUser;
    if (!user.portalRole) {
      user.portalRole = 'HR';
    }
    return { accessToken: token, user };
  } catch {
    return null;
  }
}

export function clearStoredSession(): void {
  try {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export const authService = {
  async login(payload: LoginRequest): Promise<AuthSession> {
    if (isMockMode) {
      const identifier = payload.identifier.trim();
      const password = payload.password;

      if (!identifier || !password) {
        throw new ApiClientError('Vui lòng nhập đầy đủ thông tin đăng nhập.', 400, 'VALIDATION_ERROR');
      }

      if (password.length < 4) {
        throw new ApiClientError('Email/số điện thoại hoặc mật khẩu không chính xác.', 401, 'INVALID_CREDENTIALS');
      }

      const normalized = identifier.toLowerCase();
      const isManagerLogin =
        normalized === 'manager@ptit.edu.vn' ||
        normalized === '0912345688' ||
        normalized.includes('manager');
      const isDirectorLogin =
        normalized === 'director@ptit.edu.vn' || normalized.includes('director');
      const isEmployeeLogin =
        normalized === 'user1@company.com' ||
        normalized === '0900000001' ||
        normalized.startsWith('nv') ||
        normalized.includes('employee');

      const baseSession = isManagerLogin
        ? MOCK_MANAGER_AUTH_SESSION
        : isDirectorLogin
          ? MOCK_DIRECTOR_AUTH_SESSION
          : isEmployeeLogin
            ? MOCK_EMPLOYEE_AUTH_SESSION
            : MOCK_AUTH_SESSION;

      const session: AuthSession = {
        ...baseSession,
        user: {
          ...baseSession.user,
          email: identifier.includes('@') ? identifier : baseSession.user.email,
        },
      };
      persistSession(session);
      return mockDelay(session, 450);
    }

    const res = await apiClient.post<ApiResponse<AuthSession>, LoginRequest>('/auth/login', payload);
    persistSession(res.data);
    return res.data;
  },

  async logout(): Promise<void> {
    if (isMockMode) {
      clearStoredSession();
      await mockDelay(undefined, 150);
      return;
    }

    try {
      await apiClient.post<ApiResponse<null>, Record<string, never>>('/auth/logout', {});
    } finally {
      clearStoredSession();
    }
  },

  async getCurrentUser(): Promise<AuthUser | null> {
    const existing = readStoredSession();
    if (isMockMode) {
      return mockDelay(existing ? existing.user : null, 150);
    }

    if (!existing) {
      return null;
    }
    const res = await apiClient.get<ApiResponse<AuthUser>>('/auth/me');
    return res.data;
  },

  async requestPasswordReset(payload: ForgotPasswordRequest): Promise<ForgotPasswordResponse> {
    if (isMockMode) {
      const target = payload.identifier.trim();
      if (!target) {
        throw new ApiClientError('Vui lòng nhập email hoặc số điện thoại.', 400, 'VALIDATION_ERROR');
      }
      return mockDelay(
        {
          message: 'Đã gửi hướng dẫn đặt lại mật khẩu.',
          sentTo: target,
        },
        450,
      );
    }

    const res = await apiClient.post<ApiResponse<ForgotPasswordResponse>, ForgotPasswordRequest>(
      '/auth/forgot-password',
      payload,
    );
    return res.data;
  },

  async resetPassword(payload: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    if (isMockMode) {
      const target = payload.identifier.trim();
      const otp = payload.otp.trim();

      if (!target) {
        throw new ApiClientError(
          'Vui lòng nhập email hoặc số điện thoại.',
          400,
          'VALIDATION_ERROR',
        );
      }

      if (!/^\d{6}$/.test(otp)) {
        throw new ApiClientError('Mã OTP phải gồm đúng 6 chữ số.', 400, 'INVALID_OTP');
      }

      if (payload.newPassword.length < 6) {
        throw new ApiClientError(
          'Mật khẩu mới phải có ít nhất 6 ký tự.',
          400,
          'WEAK_PASSWORD',
        );
      }

      if (payload.newPassword !== payload.confirmPassword) {
        throw new ApiClientError(
          'Mật khẩu xác nhận không khớp.',
          400,
          'PASSWORD_MISMATCH',
        );
      }

      if (payload.newPassword === MOCK_DEMO_CREDENTIALS.password) {
        throw new ApiClientError(
          'Mật khẩu mới không được trùng với mật khẩu trước đó.',
          400,
          'PASSWORD_REUSED',
        );
      }

      return mockDelay(
        {
          message: 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.',
        },
        450,
      );
    }

    const res = await apiClient.post<ApiResponse<ResetPasswordResponse>, ResetPasswordRequest>(
      '/auth/reset-password',
      payload,
    );
    return res.data;
  },
};
