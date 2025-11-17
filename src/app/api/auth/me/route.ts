import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const BACKEND_URL = 'http://localhost:8081';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;

  if (!token) {
    return NextResponse.json({ authenticated: false, name: null, role: null });
  }

  const res = await fetch(`${BACKEND_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    return NextResponse.json({ authenticated: false, name: null, role: null });
  }

  const data = await res.json(); // { authenticated, name, role }
  return NextResponse.json(data);
}
