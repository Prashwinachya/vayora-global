import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ApiError, api, tokenStore } from '../lib/api';
import type { AdminUser } from '../lib/types';

interface AuthContextValue {
  admin: AdminUser | null;
  loading: boolean;
  authenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(() => Boolean(tokenStore.get()));

  useEffect(() => {
    const token = tokenStore.get();
    if (!token) {
      setLoading(false);
      return;
    }

    let active = true;
    api
      .get<{ admin: AdminUser }>('/auth/me', true)
      .then((response) => {
        if (active) setAdmin(response.admin);
      })
      .catch(() => {
        if (!active) return;
        tokenStore.clear();
        setAdmin(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post<{ token: string; admin: AdminUser }>(
      '/auth/login',
      { email, password },
      false,
    );
    tokenStore.set(response.token);
    setAdmin(response.admin);
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setAdmin(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ admin, loading, authenticated: Boolean(admin), login, logout }),
    [admin, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}

export function describeAuthError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return 'We could not sign you in. Please try again.';
}
