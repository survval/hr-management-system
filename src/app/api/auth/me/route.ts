import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { apiFetch } from '@/utils/api';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;

  if (!token) {
    return NextResponse.json({ authenticated: false, name: null, role: null });
  }

  try {
    const data = await apiFetch('/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ authenticated: false, name: null, role: null });
  }
}
