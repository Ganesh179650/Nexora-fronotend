import type { ApiResponse, Pagination } from '@/types';

const BASE_URL = '/api/v1';

function apiUrl(path: string) {
  const origin = typeof window === 'undefined' ? 'http://localhost' : window.location.origin;
  return new URL(`${BASE_URL}${path}`, origin);
}

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  signal?: AbortSignal;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<{ data: T; pagination?: Pagination; message?: string }> {
  const { method = 'GET', body, query, signal } = options;

  const url = apiUrl(path);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
    }
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET') {
    const csrf = getCookie('nexora_csrf');
    if (csrf) headers['x-csrf-token'] = csrf;
  }

  let res: Response;
  try {
    res = await fetch(url.toString(), {
      method,
      headers,
      credentials: 'include',
      signal,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('NETWORK_ERROR', 'Cannot reach the server. Check your connection and try again.', 0);
  }

  if (res.status === 204) return { data: null as T };

  let json: ApiResponse<T>;
  try {
    json = await res.json();
  } catch {
    throw new ApiError('BAD_RESPONSE', 'Server returned an unexpected response.', res.status);
  }

  if (!json.success) {
    const code = json.error?.code ?? 'ERROR';
    const message = json.error?.message ?? 'Request failed';
    if (res.status === 401 && typeof window !== 'undefined' && !path.startsWith('/auth/')) {
      // Session expired — redirect handled by auth provider
      window.dispatchEvent(new CustomEvent('nexora:unauthorized'));
    }
    throw new ApiError(code, message, res.status);
  }

  return { data: json.data as T, pagination: json.pagination, message: json.message };
}

export const api = {
  get: <T>(path: string, query?: RequestOptions['query'], signal?: AbortSignal) =>
    request<T>(path, { method: 'GET', query, signal }),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PATCH', body }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

/** Download a CSV/text endpoint with auth cookies. */
export async function downloadCsv(path: string, filename: string, query?: RequestOptions['query']) {
  const url = apiUrl(path);
  if (query) for (const [k, v] of Object.entries(query)) if (v) url.searchParams.set(k, String(v));
  const res = await fetch(url.toString(), { credentials: 'include' });
  if (!res.ok) throw new ApiError('EXPORT_FAILED', 'Export failed', res.status);
  const blob = await res.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
