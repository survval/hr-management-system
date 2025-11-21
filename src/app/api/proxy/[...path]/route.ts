// Catch-all proxy for selected backend paths.
// Browser -> Next.js (same origin) -> this proxy -> Spring Boot (API_BASE).
// This avoids CORS and keeps `API_BASE` server-only.

import { NextResponse } from 'next/server';

const ALLOWED_PREFIXES = ['/auth', '/employees', '/leave', '/inventory', '/employee', '/admin']; // adjust as needed

function buildBackendUrl(pathSegments: string[], req: Request): string {
  const backendBase = process.env.API_BASE;
  if (!backendBase) throw new Error('API_BASE is not set on the server');
  const path = pathSegments.join('/');
  const url = new URL(path, backendBase);
  // preserve query string
  try {
    const reqUrl = new URL(req.url);
    url.search = reqUrl.search;
  } catch {
    // ignore
  }
  return url.toString();
}

async function forwardRequest(req: Request, backendUrl: string): Promise<Response> {
  const incoming = req.headers;

  // Forward safe headers (authorization/cookie/content-type)
  const headers = new Headers();
  const auth = incoming.get('authorization');
  if (auth) headers.set('authorization', auth);
  const cookie = incoming.get('cookie');
  // If authorization header is missing but we have a session cookie (HttpOnly),
  // convert it to an Authorization header so the backend (which expects JWT)
  // receives the token. Cookie format: "session=<token>; ..."
  let authSource: 'incoming' | 'cookie' | 'none' = 'none';
  if (auth) authSource = 'incoming';
  if (!auth && cookie) {
    const match = cookie.match(/(?:^|; )session=([^;]+)/);
    if (match && match[1]) {
      try {
        const tokenValue = decodeURIComponent(match[1]);
        headers.set('authorization', `Bearer ${tokenValue}`);
        // In dev, attempt to decode the JWT payload to surface role/claims
        // without logging the token itself. This helps diagnose 403s when
        // admin endpoints are rejected due to missing roles.
        if (process.env.NODE_ENV !== 'production') {
          try {
            const parts = tokenValue.split('.');
            if (parts.length >= 2) {
              const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
              const padded = b64.padEnd(Math.ceil(b64.length / 4) * 4, '=');
              const json = Buffer.from(padded, 'base64').toString('utf8');
              const payload = JSON.parse(json);
              // Only surface non-sensitive claims like role (mask others)
              const info: Record<string, unknown> = {};
              if (payload && typeof payload === 'object') {
                if ('role' in payload) info.role = (payload as any).role;
                if ('roles' in payload) info.roles = (payload as any).roles;
                if ('sub' in payload) info.sub = String((payload as any).sub).slice(0, 8) + '...';
              }
              // eslint-disable-next-line no-console
              console.debug('[proxy] token-payload', info);
              // Don't forward raw cookie to backend to avoid session confusion.
              // In dev, add a masked header so backend logs can correlate the user.
              try {
                const maskedSub = typeof info.sub === 'string' ? String(info.sub).slice(0, 8) + '...' : undefined;
                const proxyUser = { role: info.role, sub: maskedSub } as Record<string, unknown>;
                headers.set('x-proxy-user', JSON.stringify(proxyUser));
              } catch {
                // ignore
              }
            }
          } catch {
            // ignore any decode errors in dev logging
          }
        }
      } catch {
        headers.set('authorization', `Bearer ${match[1]}`);
      }
      authSource = 'cookie';
    }
  }
  const contentType = incoming.get('content-type');
  if (contentType) headers.set('content-type', contentType);

  const method = req.method.toUpperCase();
  const body = method === 'GET' || method === 'HEAD' ? undefined : await req.text();

  const backendRes = await fetch(backendUrl, {
    method,
    headers,
    body,
  });
  // Debug log: indicate whether Authorization was present and where it came from.
  // Do not log token contents. Only log in non-production to aid local debugging.
  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.debug('[proxy] forward', { method, backendUrl, authSource });
  }
  const text = await backendRes.text();
  // If backend returned an error (403 etc), surface a masked summary in dev
  if (process.env.NODE_ENV !== 'production' && backendRes.status >= 400) {
    try {
      let summary: Record<string, unknown> = { status: backendRes.status };
      try {
        const json = JSON.parse(text);
        if (json && typeof json === 'object') {
          // prefer common message fields
          summary.message = (json as any).message ?? (json as any).error ?? undefined;
        }
      } catch {
        // not JSON — include a small snippet
        summary.snippet = String(text).slice(0, 200);
      }
      // eslint-disable-next-line no-console
      console.debug('[proxy] backend-error', summary);
    } catch {
      // ignore any logging errors
    }
  }
  // Copy headers safely
  const responseHeaders = new Headers();
  backendRes.headers.forEach((value: string, key: string) => {
    responseHeaders.set(key, value);
  });
  // remove hop-by-hop headers
  responseHeaders.delete('transfer-encoding');
  responseHeaders.delete('connection');

  // Return Response so Next passes it through to the browser.
  return new Response(text, {
    status: backendRes.status,
    headers: responseHeaders,
  });
}

function isAllowed(pathSegments: string[]): boolean {
  const prefix = '/' + (pathSegments[0] || '');
  return ALLOWED_PREFIXES.some((p) => prefix.startsWith(p));
}

async function getPathSegments(ctx: unknown): Promise<string[]> {
  if (typeof ctx !== 'object' || ctx === null) return [];
  const c = ctx as Record<string, unknown>;
  let params = c.params as unknown;
  // In Next's dynamic api context `params` may be a Promise; await if so
  if (params && typeof (params as any).then === 'function') {
    try {
      params = await (params as any);
    } catch {
      params = undefined;
    }
  }
  const p = params as Record<string, unknown> | undefined;
  const path = p?.path as unknown;
  if (Array.isArray(path)) return (path as unknown[]).map(String);
  return [];
}

export async function GET(req: Request, ctx: unknown) {
  const pathSegments = await getPathSegments(ctx);
  if (!isAllowed(pathSegments)) return NextResponse.json({ message: 'Not allowed' }, { status: 403 });
  try {
    const backendUrl = buildBackendUrl(pathSegments, req);
    return await forwardRequest(req, backendUrl);
  } catch (err) {
    console.error('Proxy GET error:', err);
    const maybe = err as { message?: string } | undefined;
    return NextResponse.json({ message: maybe?.message ?? 'Proxy error' }, { status: 500 });
  }
}

export async function POST(req: Request, ctx: unknown) {
  const pathSegments = await getPathSegments(ctx);
  if (!isAllowed(pathSegments)) return NextResponse.json({ message: 'Not allowed' }, { status: 403 });
  try {
    const backendUrl = buildBackendUrl(pathSegments, req);
    return await forwardRequest(req, backendUrl);
  } catch (err) {
    console.error('Proxy POST error:', err);
    const maybe = err as { message?: string } | undefined;
    return NextResponse.json({ message: maybe?.message ?? 'Proxy error' }, { status: 500 });
  }
}

export async function PUT(req: Request, ctx: unknown) {
  const pathSegments = await getPathSegments(ctx);
  if (!isAllowed(pathSegments)) return NextResponse.json({ message: 'Not allowed' }, { status: 403 });
  try {
    const backendUrl = buildBackendUrl(pathSegments, req);
    return await forwardRequest(req, backendUrl);
  } catch (err) {
    console.error('Proxy PUT error:', err);
    const maybe = err as { message?: string } | undefined;
    return NextResponse.json({ message: maybe?.message ?? 'Proxy error' }, { status: 500 });
  }
}

export async function PATCH(req: Request, ctx: unknown) {
  const pathSegments = await getPathSegments(ctx);
  if (!isAllowed(pathSegments)) return NextResponse.json({ message: 'Not allowed' }, { status: 403 });
  try {
    const backendUrl = buildBackendUrl(pathSegments, req);
    return await forwardRequest(req, backendUrl);
  } catch (err) {
    console.error('Proxy PATCH error:', err);
    const maybe = err as { message?: string } | undefined;
    return NextResponse.json({ message: maybe?.message ?? 'Proxy error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, ctx: unknown) {
  const pathSegments = await getPathSegments(ctx);
  if (!isAllowed(pathSegments)) return NextResponse.json({ message: 'Not allowed' }, { status: 403 });
  try {
    const backendUrl = buildBackendUrl(pathSegments, req);
    return await forwardRequest(req, backendUrl);
  } catch (err) {
    console.error('Proxy DELETE error:', err);
    const maybe = err as { message?: string } | undefined;
    return NextResponse.json({ message: maybe?.message ?? 'Proxy error' }, { status: 500 });
  }
}
