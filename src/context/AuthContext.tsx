"use client";

import React, { createContext, useCallback, useState, useEffect } from 'react';
import { apiGet } from '@/utils/api';

export interface AuthUser {
  authenticated: boolean;
  name: string | null;
  role: string | null;
}

interface AuthContextValue {
  user: AuthUser;
  loading: boolean;
  refreshAuth: () => Promise<void>;
  setUser: (u: AuthUser) => void;
}

const defaultUser: AuthUser = { authenticated: false, name: null, role: null };

export const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser>(defaultUser);
  const [loading, setLoading] = useState(true);

  const fetchAuth = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiGet<AuthUser>('/api/auth/me', { cache: 'no-store' });
      setUser(data);
    } catch {
      setUser(defaultUser);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAuth();
  }, [fetchAuth]);

  const value: AuthContextValue = {
    user,
    loading,
    refreshAuth: fetchAuth,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
