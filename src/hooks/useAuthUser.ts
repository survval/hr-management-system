"use client";

import { useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';

export interface AuthUser {
  authenticated: boolean;
  name: string | null;
  role: string | null;
}

export function useAuthUser() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    // Fallback: return a minimal shape if not wrapped in provider
    return {
      user: { authenticated: false, name: null, role: null } as AuthUser,
      loading: false,
      refreshAuth: async () => {},
      setUser: (_u: AuthUser) => {},
    };
  }
  return ctx;
}
