export type PortalRole = 'EMPLOYEE' | 'MANAGER' | 'HR' | 'ACCOUNTANT' | 'ADMIN';

export type WorkspaceMode = 'personal' | 'management';

export function hasManagementAccess(role: PortalRole): boolean {
  return role === 'MANAGER' || role === 'HR' || role === 'ADMIN';
}

export function canSwitchWorkspace(role: PortalRole): boolean {
  return hasManagementAccess(role) || role === 'ACCOUNTANT';
}

export function hasHrPortalAccess(role: PortalRole): boolean {
  return role === 'HR' || role === 'ADMIN';
}

export function canAdjustAttendance(role: PortalRole): boolean {
  return role === 'HR' || role === 'ADMIN';
}

export function canExportAttendance(role: PortalRole): boolean {
  return role === 'HR' || role === 'ADMIN';
}

export function canFreezeAttendance(role: PortalRole): boolean {
  return role === 'HR' || role === 'ACCOUNTANT';
}

export function canCalculatePayroll(role: PortalRole): boolean {
  return role === 'HR' || role === 'ACCOUNTANT';
}

export function canPublishPayroll(role: PortalRole): boolean {
  return role === 'ACCOUNTANT';
}

export function canExportPayroll(role: PortalRole): boolean {
  return role === 'HR' || role === 'ADMIN';
}

export function getManagementHomeRoute(role: PortalRole): string {
  if (role === 'MANAGER') return '/manager/approvals';
  if (role === 'ACCOUNTANT') return '/payroll';
  return '/dashboard';
}

export function getDefaultHomeRoute(role: PortalRole): string {
  if (role === 'EMPLOYEE') return '/employee';
  if (role === 'ACCOUNTANT') return '/payroll';
  return getManagementHomeRoute(role);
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
