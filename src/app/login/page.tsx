"use client";

import React, { useState } from 'react';
import { apiPost } from '@/utils/api';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthUser } from '@/hooks/useAuthUser';

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = params.get('next') || '/?tab=dashboard';
  const { refreshAuth, setUser } = useAuthUser();


  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const data = await apiPost('/api/auth/login', { email, password }, { credentials: 'include' });
      // Use returned user info to update context immediately and avoid race
      // where a follow-up /api/auth/me call might not see the cookie yet.
      try {
        if (data && typeof data === 'object') {
          const d = data as Record<string, unknown>;
          if (d.name || d.role || d.ok) {
            setUser({ authenticated: true, name: (d.name as string) ?? null, role: (d.role as string) ?? null });
          }
        }
      } catch {
        // ignore
      }
      // Also refresh as a fallback
      try {
        await refreshAuth();
      } catch {
        // ignore; we'll still navigate
      }
      // Navigate to the requested page
      router.replace(next);
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && err !== null && 'message' in err ? String((err as { message?: unknown }).message) : 'Login failed';
      setError(msg);
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow">
        <h1 className="text-2xl font-semibold mb-6">Sign in</h1>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Email</label>
            <input
              type="email"
              className="mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Password</label>
            <input
              type="password"
              className="mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-black text-white py-2 hover:opacity-90 disabled:opacity-50"
          >
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="mt-6 text-xs text-gray-500">
          Demo: Email(emp/se/manager@hr.local) with password <span className="font-mono">admin123</span>
        </p>
      </div>
    </div>
  );
}
