import type { ApiErrorPayload, ServerFieldError } from '../types/common';

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL;
export const API_BASE_URL: string =
  typeof RAW_BASE_URL === 'string' && RAW_BASE_URL.trim().length > 0
    ? RAW_BASE_URL.trim().replace(/\/+$/, '')
    : 'http://localhost:5000/api/v1';

export const isMockMode: boolean = import.meta.env.VITE_USE_MOCK === 'true';

export const AUTH_TOKEN_STORAGE_KEY = 'ptit_hrm_access_token';
export const AUTH_USER_STORAGE_KEY = 'ptit_hrm_auth_user';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code?: string;
  public readonly details?: Record<string, string>;

  constructor(message: string, status: number, code?: string, details?: Record<string, string>) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface RequestOptions<TBody> {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  body?: TBody;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

function getStoredToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function handleUnauthorizedSession(path: string): void {
  if (path.startsWith('/auth/login') || path.startsWith('/auth/reset-password')) {
    return;
  }
  try {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
    window.dispatchEvent(new CustomEvent('auth:unauthorized'));
  }
}

function mapErrorsToDetails(errors?: ServerFieldError[]): Record<string, string> | undefined {
  if (!Array.isArray(errors) || errors.length === 0) return undefined;
  const mapped: Record<string, string> = {};
  for (const item of errors) {
    if (item && typeof item.field === 'string' && typeof item.message === 'string') {
      mapped[item.field] = item.message;
    }
  }
  return Object.keys(mapped).length > 0 ? mapped : undefined;
}

async function parseErrorResponse(response: Response): Promise<ApiErrorPayload> {
  let payload: ApiErrorPayload = {
    message: `Lỗi kết nối máy chủ (HTTP ${response.status})`,
  };
  try {
    const parsed = (await response.json()) as Partial<ApiErrorPayload>;
    if (parsed && typeof parsed.message === 'string') {
      const details = parsed.details ?? mapErrorsToDetails(parsed.errors);
      const firstFieldMsg =
        Array.isArray(parsed.errors) && parsed.errors.length > 0 ? parsed.errors[0].message : undefined;
      payload = {
        message: firstFieldMsg && parsed.message === 'Dữ liệu đầu vào không hợp lệ.' ? firstFieldMsg : parsed.message,
        code: parsed.errorCode ?? parsed.code,
        details,
      };
    }
  } catch {
    // Keep default HTTP error message when response body is not JSON
  }
  return payload;
}

async function request<TResponse, TBody = undefined>(
  options: RequestOptions<TBody>,
): Promise<TResponse> {
  const { method, path, body, headers, signal } = options;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const token = getStoredToken();
  const mergedHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(!isFormData && body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  const response = await fetch(url, {
    method,
    headers: mergedHeaders,
    body: body !== undefined ? (isFormData ? (body as unknown as BodyInit) : JSON.stringify(body)) : undefined,
    signal,
  });

  if (!response.ok) {
    if (response.status === 401) {
      handleUnauthorizedSession(normalizedPath);
    }
    const payload = await parseErrorResponse(response);
    throw new ApiClientError(payload.message, response.status, payload.code, payload.details);
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  return (await response.json()) as TResponse;
}

export const apiClient = {
  get<TResponse>(path: string, signal?: AbortSignal): Promise<TResponse> {
    return request<TResponse>({ method: 'GET', path, signal });
  },
  post<TResponse, TBody>(path: string, body: TBody, signal?: AbortSignal): Promise<TResponse> {
    return request<TResponse, TBody>({ method: 'POST', path, body, signal });
  },
  put<TResponse, TBody>(path: string, body: TBody, signal?: AbortSignal): Promise<TResponse> {
    return request<TResponse, TBody>({ method: 'PUT', path, body, signal });
  },
  patch<TResponse, TBody>(path: string, body: TBody, signal?: AbortSignal): Promise<TResponse> {
    return request<TResponse, TBody>({ method: 'PATCH', path, body, signal });
  },
  delete<TResponse>(path: string, signal?: AbortSignal): Promise<TResponse> {
    return request<TResponse>({ method: 'DELETE', path, signal });
  },
  async downloadBlob(path: string, fallbackFilename: string): Promise<void> {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const url = `${API_BASE_URL}${normalizedPath}`;
    const token = getStoredToken();
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!response.ok) {
      if (response.status === 401) {
        handleUnauthorizedSession(normalizedPath);
      }
      const payload = await parseErrorResponse(response);
      throw new ApiClientError(payload.message, response.status, payload.code, payload.details);
    }
    const blob = await response.blob();
    const disposition = response.headers.get('Content-Disposition') ?? '';
    const match = disposition.match(/filename="?([^";]+)"?/i);
    const filename = match?.[1] ? decodeURIComponent(match[1]) : fallbackFilename;

    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(blobUrl);
  },
};

export function mockDelay<T>(data: T, ms = 320): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(structuredClone(data));
    }, ms);
  });
}
