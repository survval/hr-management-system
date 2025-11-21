// Lightweight typed API client for the app
// Usage:
// - Client code should use `process.env.NEXT_PUBLIC_API_BASE` which is available in the browser
// - Server code can import this module too; for server-only secrets prefer `process.env.API_BASE` without NEXT_PUBLIC

import type { RequestInit } from 'next/dist/server/web/spec-extension/request';

const DEFAULT_TIMEOUT = 15000; // ms

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function getBaseUrl() {
  // Prefer NEXT_PUBLIC_API_BASE (exposed to client). For server-side rendering you may want a server-only env var.
  return process.env.NEXT_PUBLIC_API_BASE || process.env.API_BASE || '';
}

export interface ApiError {
  status: number;
  message: string;
  details?: unknown;
}

async function timeoutPromise<T>(ms: number, promise: Promise<T>): Promise<T> {
  let id: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    id = setTimeout(() => reject(new Error('Request timed out')), ms);
  });
  return Promise.race([promise.finally(() => clearTimeout(id)), timeout]);
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {},
  timeout = DEFAULT_TIMEOUT
): Promise<T> {
  // Build request URL depending on runtime environment.
  const isBrowser = typeof window !== 'undefined';

  // Backend resources that we proxy through Next.js server when called from the browser.
  const PROXY_PREFIXES = ['/auth', '/employees', '/leave', '/inventory', '/employee', '/admin'];

  let url: string;
  if (isBrowser) {
    // If caller is already targeting an internal API route, keep as-is (starts with /api/)
    if (path.startsWith('/api/')) {
      url = path;
    } else {
      // If path looks like a backend resource and is in the proxy list, route via proxy
      const trimmed = path.startsWith('/') ? path : '/' + path;
      const first = '/' + trimmed.split('/').filter(Boolean)[0];
      if (PROXY_PREFIXES.includes(first)) {
        url = `/api/proxy${trimmed}`;
      } else {
        const base = process.env.NEXT_PUBLIC_API_BASE || process.env.API_BASE || '';
        url = base ? new URL(path, base).toString() : path;
      }
    }
  } else {
    const base = getBaseUrl();
    // On the server we require an absolute backend base URL (API_BASE). If
    // it's not configured, fail early with a clear error instead of trying
    // to fetch a relative path which causes opaque runtime errors.
    if (!base) {
      throw { status: 500, message: 'Server API base is not configured (API_BASE missing)' } as ApiError;
    }
    url = new URL(path, base).toString();
  }

  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  const fetchOptions: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...(options.headers || {}),
    },
    // keep credentials behavior explicit; adjust to 'include' if you use cookies
    credentials: (options as RequestInit).credentials ?? 'same-origin',
  };

  try {
    const res = await timeoutPromise(
      timeout,
      fetch(url, fetchOptions as RequestInit)
    );

    if (!(res as Response).ok) {
      // try to parse JSON body for error info
      let body: unknown = null;
      try {
        body = await (res as Response).json();
      } catch {
        // ignore
      }
      const err: ApiError = {
        status: (res as Response).status || 500,
        message: isRecord(body) && typeof body.message === 'string'
          ? String(body.message)
          : (res as Response).statusText || 'Unknown error',
        details: body,
      };
      throw err;
    }

    // parse JSON (if any)
    const text = await (res as Response).text();
    if (!text) return (null as unknown) as T;
    try {
      return JSON.parse(text) as T;
    } catch {
      // not JSON
      return (text as unknown) as T;
    }
  } catch (e: unknown) {
    const maybe = e as ApiError | undefined;
    if (maybe && typeof maybe.status === 'number') throw e;
    const message = isRecord(e) && typeof e.message === 'string' ? String(e.message) : 'Network error';
    throw { status: 0, message, details: e } as ApiError;
  }
}

// Helper to make GET requests
export function apiGet<T = unknown>(path: string, init?: RequestInit) {
  return apiFetch<T>(path, { ...init, method: 'GET' });
}

// Helper to make POST requests with JSON body
export function apiPost<T = unknown>(path: string, body?: unknown, init?: RequestInit) {
  return apiFetch<T>(path, { ...init, method: 'POST', body: body ? JSON.stringify(body) : undefined });
}

// Example: add auth token easily
export function authHeaders(token?: string): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}
