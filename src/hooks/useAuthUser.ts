'use client';

import { useEffect, useState } from 'react';
import { apiGet } from '@/utils/api';

export interface AuthUser {
  authenticated: boolean;
  name: string | null;
  role: string | null;
}

export function useAuthUser() {
  const [user, setUser] = useState<AuthUser>({
    authenticated: false,
    name: null,
    role: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    const fetchAuth = async () => {
      try {
        const data = await apiGet<AuthUser>('/api/auth/me', { cache: 'no-store' });
        if (!ignore) setUser(data);
      } catch {
        if (!ignore) setUser({ authenticated: false, name: null, role: null });
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchAuth();

    // Listen for manual auth change notifications (logout/login)
    const onAuthChanged = () => {
      ignore = false; // allow updating
      setLoading(true);
      fetchAuth();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('auth-changed', onAuthChanged as EventListener);
    }

    return () => {
      ignore = true;
      if (typeof window !== 'undefined') {
        window.removeEventListener('auth-changed', onAuthChanged as EventListener);
      }
    };
  }, []);

  return { user, loading };
}
