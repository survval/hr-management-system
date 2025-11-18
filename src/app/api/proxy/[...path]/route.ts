// Catch-all proxy for selected backend paths.
// Browser -> Next.js (same origin) -> this proxy -> Spring Boot (API_BASE).
// This avoids CORS and keeps `API_BASE` server-only.

import { NextResponse } from 'next/server';

const ALLOWED_PREFIXES = ['/auth', '/employees', '/leave', '/inventory']; // adjust as needed

function buildBackendUrl(pathSegments: string[], req: Request) {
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

async function forwardRequest(req: Request, backendUrl: string) {
  const incoming = req.headers;

  // Forward safe headers (authorization/cookie/content-type)
  const headers = new Headers();
  const auth = incoming.get('authorization');
  if (auth) headers.set('authorization', auth);
  const cookie = incoming.get('cookie');
  if (cookie) headers.set('cookie', cookie);
  const contentType = incoming.get('content-type');
  if (contentType) headers.set('content-type', contentType);

  const method = req.method.toUpperCase();
  const body = method === 'GET' || method === 'HEAD' ? undefined : await req.text();

  const backendRes = await fetch(backendUrl, {
    method,
    headers,
    body,
  });

  const text = await backendRes.text();
  const responseHeaders = new Headers(backendRes.headers as any);
  // remove hop-by-hop headers
  responseHeaders.delete('transfer-encoding');
  responseHeaders.delete('connection');

  // Return Response so Next passes it through to the browser.
  return new Response(text, {
    status: backendRes.status,
    headers: responseHeaders,
  });
}

function isAllowed(pathSegments: string[]) {
  const prefix = '/' + (pathSegments[0] || '');
  return ALLOWED_PREFIXES.some((p) => prefix.startsWith(p));
}

export async function GET(req: Request, ctx: any) {
  const pathSegments = ctx?.params?.path ?? [];
  if (!isAllowed(pathSegments)) return NextResponse.json({ message: 'Not allowed' }, { status: 403 });
  const backendUrl = buildBackendUrl(pathSegments, req);
  return forwardRequest(req, backendUrl);
}

export async function POST(req: Request, ctx: any) {
  const pathSegments = ctx?.params?.path ?? [];
  if (!isAllowed(pathSegments)) return NextResponse.json({ message: 'Not allowed' }, { status: 403 });
  const backendUrl = buildBackendUrl(pathSegments, req);
  return forwardRequest(req, backendUrl);
}

export async function PUT(req: Request, ctx: any) {
  const pathSegments = ctx?.params?.path ?? [];
  if (!isAllowed(pathSegments)) return NextResponse.json({ message: 'Not allowed' }, { status: 403 });
  const backendUrl = buildBackendUrl(pathSegments, req);
  return forwardRequest(req, backendUrl);
}

export async function PATCH(req: Request, ctx: any) {
  const pathSegments = ctx?.params?.path ?? [];
  if (!isAllowed(pathSegments)) return NextResponse.json({ message: 'Not allowed' }, { status: 403 });
  const backendUrl = buildBackendUrl(pathSegments, req);
  return forwardRequest(req, backendUrl);
}

export async function DELETE(req: Request, ctx: any) {
  const pathSegments = ctx?.params?.path ?? [];
  if (!isAllowed(pathSegments)) return NextResponse.json({ message: 'Not allowed' }, { status: 403 });
  const backendUrl = buildBackendUrl(pathSegments, req);
  return forwardRequest(req, backendUrl);
}
