import {
  MOCK_AUTH_SESSION,
  MOCK_DEMO_CREDENTIALS,
  MOCK_ACCOUNTANT_AUTH_SESSION,
  MOCK_EMPLOYEE_AUTH_SESSION,
  MOCK_MANAGER_AUTH_SESSION,
} from '../data/authMock';
import type {
  AuthSession,
  AuthUser,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  LoginRequest,
  PortalRole,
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

interface ServerUserSummary {
  maNV: string;
  ten: string;
  email: string;
  maPB: string;
  tenPB?: string;
  chucVu?: string;
  roles: PortalRole[];
  soPhepNamConLai?: number;
}

interface ServerLoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: ServerUserSummary;
}

function resolvePortalRole(roles: PortalRole[] | undefined): PortalRole {
  if (!Array.isArray(roles) || roles.length === 0) return 'EMPLOYEE';
  if (roles.includes('ADMIN')) return 'ADMIN';
  if (roles.includes('ACCOUNTANT')) return 'ACCOUNTANT';
  if (roles.includes('HR')) return 'HR';
  if (roles.includes('MANAGER')) return 'MANAGER';
  return 'EMPLOYEE';
}

function getRoleDisplayLabel(role: PortalRole, chucVu?: string): string {
  if (chucVu && chucVu.trim().length > 0) return chucVu;
  switch (role) {
    case 'ADMIN':
      return 'Quản trị hệ thống';
    case 'ACCOUNTANT':
      return 'Kế toán';
    case 'HR':
      return 'Nhân sự (HR)';
    case 'MANAGER':
      return 'Trưởng phòng';
    default:
      return 'Nhân viên';
  }
}

function mapServerUserToAuthUser(user: ServerUserSummary): AuthUser {
  const portalRole = resolvePortalRole(user.roles);
  return {
    id: user.maNV,
    employeeCode: user.maNV,
    fullName: user.ten,
    email: user.email,
    phone: '',
    roleLabel: getRoleDisplayLabel(portalRole, user.chucVu),
    organization: 'PTIT HRM SME',
    portalRole,
    roles: user.roles,
    maPB: user.maPB,
    department: user.tenPB ?? user.maPB,
    soPhepNamConLai: user.soPhepNamConLai,
  };
}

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
      user.portalRole = 'EMPLOYEE';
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
        throw new ApiClientError('Email hoặc mật khẩu không chính xác.', 401, 'INVALID_CREDENTIALS');
      }

      const normalized = identifier.toLowerCase();
      const isManagerLogin =
        normalized === 'manager@ptit.edu.vn' ||
        normalized === '0912345688' ||
        normalized.includes('manager');
      const isAccountantLogin =
        normalized === 'accountant@ptit.edu.vn' || normalized.includes('accountant');
      const isEmployeeLogin =
        normalized === 'user1@company.com' ||
        normalized === '0900000001' ||
        normalized.startsWith('nv') ||
        normalized.includes('employee');

      const baseSession = isManagerLogin
        ? MOCK_MANAGER_AUTH_SESSION
        : isAccountantLogin
          ? MOCK_ACCOUNTANT_AUTH_SESSION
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

    const res = await apiClient.post<ApiResponse<ServerLoginResponse>, { email: string; password: string }>(
      '/auth/login',
      {
        email: payload.identifier.trim(),
        password: payload.password,
      },
    );
    const session: AuthSession = {
      accessToken: res.data.accessToken,
      user: mapServerUserToAuthUser(res.data.user),
    };
    persistSession(session);
    return session;
  },

  async logout(): Promise<void> {
    if (isMockMode) {
      clearStoredSession();
      await mockDelay(undefined, 150);
      return;
    }

    try {
      await apiClient.post<ApiResponse<null>, Record<string, never>>('/auth/logout', {});
    } catch {
      // Clear local session even if token already expired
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
    const res = await apiClient.get<ApiResponse<ServerUserSummary>>('/auth/me');
    const user = mapServerUserToAuthUser(res.data);
    persistSession({ accessToken: existing.accessToken, user });
    return user;
  },

  async requestPasswordReset(payload: ForgotPasswordRequest): Promise<ForgotPasswordResponse> {
    const target = payload.identifier.trim();
    if (isMockMode) {
      if (!target) {
        throw new ApiClientError('Vui lòng nhập email.', 400, 'VALIDATION_ERROR');
      }
      return mockDelay(
        {
          message: 'Đã gửi hướng dẫn đặt lại mật khẩu.',
          sentTo: target,
        },
        450,
      );
    }

    const res = await apiClient.post<ApiResponse<null>, { email: string }>(
      '/auth/forgot-password',
      { email: target },
    );
    return {
      message: res.message ?? 'Nếu email tồn tại trong hệ thống, mã OTP đã được gửi đến hộp thư của bạn.',
      sentTo: target,
    };
  },

  async resetPassword(payload: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    const target = payload.identifier.trim();
    const otp = payload.otp.trim();

    if (isMockMode) {
      if (!target) {
        throw new ApiClientError('Vui lòng nhập email.', 400, 'VALIDATION_ERROR');
      }
      if (!/^\d{6}$/.test(otp)) {
        throw new ApiClientError('Mã OTP phải gồm đúng 6 chữ số.', 400, 'INVALID_OTP');
      }
      if (payload.newPassword.length < 8) {
        throw new ApiClientError('Mật khẩu mới phải có ít nhất 8 ký tự.', 400, 'WEAK_PASSWORD');
      }
      if (payload.newPassword !== payload.confirmPassword) {
        throw new ApiClientError('Mật khẩu xác nhận không khớp.', 400, 'PASSWORD_MISMATCH');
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

    const res = await apiClient.post<
      ApiResponse<null>,
      { email: string; otp: string; newPassword: string; confirmPassword: string }
    >('/auth/reset-password', {
      email: target,
      otp,
      newPassword: payload.newPassword,
      confirmPassword: payload.confirmPassword,
    });
    return {
      message: res.message ?? 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay bây giờ.',
    };
  },
};
