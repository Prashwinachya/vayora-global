import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ApiError, api } from '../lib/api';
import type { AdminUser } from '../lib/types';
import { useLocation } from 'react-router-dom';

interface AuthContextValue {
  admin: AdminUser | null;
  loading: boolean;
  authenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const shouldRestoreSession = pathname.startsWith('/admin');
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!shouldRestoreSession) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    api
      .get<{ admin: AdminUser }>('/auth/me', true)
      .then((response) => {
        if (active) setAdmin(response.admin);
      })
      .catch(() => {
        if (!active) return;
        setAdmin(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [shouldRestoreSession]);

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post<{ admin: AdminUser }>(
      '/auth/login',
      { email, password },
      false,
    );
    setAdmin(response.admin);
  }, []);

  const logout = useCallback(async () => {
    await api.post('/auth/logout', undefined, true);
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
