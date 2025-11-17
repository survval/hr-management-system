import { NextResponse } from 'next/server';

const BACKEND_URL = 'http://localhost:8081';

export async function POST(req: Request) {
  const body = await req.json();

  const res = await fetch(`${BACKEND_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    return NextResponse.json(error, { status: res.status });
  }

  const data = await res.json(); // { token, name, role }

  const resp = NextResponse.json({
    ok: true,
    name: data.name,
    role: data.role,
  });

  // store JWT in HttpOnly cookie so browser JS can't read it directly
  resp.cookies.set('session', data.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 8, // 8 hours
  });

  return resp;
}
