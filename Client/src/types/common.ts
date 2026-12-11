export type NavModuleKey =
  | 'dashboard'
  | 'employees'
  | 'requests'
  | 'attendance'
  | 'payroll'
  | 'settings';

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ApiErrorPayload {
  message: string;
  code?: string;
  details?: Record<string, string>;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
