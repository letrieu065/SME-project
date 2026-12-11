import type { ApiErrorPayload } from '../types/common';

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL;
export const API_BASE_URL: string =
  typeof RAW_BASE_URL === 'string' && RAW_BASE_URL.trim().length > 0
    ? RAW_BASE_URL.trim().replace(/\/+$/, '')
    : 'http://localhost:8080/api/v1';

export const isMockMode: boolean = (import.meta.env.VITE_USE_MOCK ?? 'true') !== 'false';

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

async function request<TResponse, TBody = undefined>(
  options: RequestOptions<TBody>,
): Promise<TResponse> {
  const { method, path, body, headers, signal } = options;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  const token = getStoredToken();
  const mergedHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  const response = await fetch(url, {
    method,
    headers: mergedHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (!response.ok) {
    let payload: ApiErrorPayload = {
      message: `Lỗi kết nối máy chủ (HTTP ${response.status})`,
    };
    try {
      const parsed = (await response.json()) as Partial<ApiErrorPayload>;
      if (parsed && typeof parsed.message === 'string') {
        payload = {
          message: parsed.message,
          code: parsed.code,
          details: parsed.details,
        };
      }
    } catch {
      // Keep default HTTP error message when response body is not JSON
    }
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
};

export function mockDelay<T>(data: T, ms = 320): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(structuredClone(data));
    }, ms);
  });
}
