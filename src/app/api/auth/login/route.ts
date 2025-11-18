import { NextResponse } from 'next/server';
import { apiPost } from '@/utils/api';

export async function POST(req: Request) {
  const body = await req.json();

  try {
    const data = await apiPost<{ token: string; name?: string; role?: string }>('/auth/login', body);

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
  } catch (err: unknown) {
    // Log the error server-side for debugging (Vercel logs)
    // eslint-disable-next-line no-console
    console.error('API /auth/login error:', err);
    const maybe = err as { status?: number; message?: string } | undefined;
    const status = typeof maybe?.status === 'number' && maybe!.status >= 100 ? maybe!.status : 500;
    const message = maybe?.message ?? 'Login failed';
    return NextResponse.json({ message }, { status });
  }
}
