import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Logo } from '../brand/Logo';
import { Spinner } from '../ui/Feedback';
import { useAuth } from '../../context/AuthContext';

/** Gates the admin area; redirects to the sign-in screen when unauthenticated. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { authenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-navy-950">
        <Logo size="md" tone="light" animate />
        <div className="flex items-center gap-3 text-white/50">
          <Spinner className="text-gold-400" />
          <span className="font-sans text-[11px] uppercase tracking-[0.22em]">Verifying session</span>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

export default RequireAdmin;
