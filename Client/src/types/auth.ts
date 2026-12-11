export type PortalRole = 'EMPLOYEE' | 'MANAGER' | 'HR' | 'DIRECTOR' | 'ADMIN';

export type WorkspaceMode = 'personal' | 'management';

export function hasManagementAccess(role: PortalRole): boolean {
  return role === 'MANAGER' || role === 'HR' || role === 'DIRECTOR' || role === 'ADMIN';
}

export function hasHrPortalAccess(role: PortalRole): boolean {
  return role === 'HR' || role === 'DIRECTOR' || role === 'ADMIN';
}

export function getManagementHomeRoute(role: PortalRole): string {
  return role === 'MANAGER' ? '/manager/approvals' : '/dashboard';
}

export function getDefaultHomeRoute(role: PortalRole): string {
  return role === 'EMPLOYEE' ? '/employee' : getManagementHomeRoute(role);
}

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  roleLabel: string;
  organization: string;
  portalRole: PortalRole;
  roles?: PortalRole[];
  employeeCode?: string;
  maPB?: string;
  department?: string;
  soPhepNamConLai?: number;
  avatarUrl?: string;
}

export interface AuthSession {
  accessToken: string;
  user: AuthUser;
}

export interface ForgotPasswordRequest {
  identifier: string;
}

export interface ForgotPasswordResponse {
  message: string;
  sentTo: string;
}

export interface ResetPasswordRequest {
  identifier: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
}
