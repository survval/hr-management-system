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

    (async () => {
      try {
        const data = await apiGet<AuthUser>('/api/auth/me', { cache: 'no-store' });
        if (!ignore) setUser(data);
      } catch {
        if (!ignore) {
          setUser({ authenticated: false, name: null, role: null });
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => {
      ignore = true;
    };
  }, []);

  return { user, loading };
}
