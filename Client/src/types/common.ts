export type NavModuleKey =
  | 'dashboard'
  | 'employees'
  | 'requests'
  | 'attendance'
  | 'payroll'
  | 'settings';

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ServerFieldError {
  field: string;
  message: string;
}

export interface ApiErrorPayload {
  message: string;
  code?: string;
  errorCode?: string;
  details?: Record<string, string>;
  errors?: ServerFieldError[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode?: number;
  data: T;
  message?: string;
  pagination?: PaginationMeta;
}
