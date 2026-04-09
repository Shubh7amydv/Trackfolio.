import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute({ children }: { children: ReactNode }): JSX.Element {
  const { user, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 text-center text-slate-200">
        <div className="glass-panel-strong max-w-md px-8 py-10">
          <p className="brand-chip mb-4">Loading workspace</p>
          <h1 className="text-2xl font-semibold text-white">Restoring your tracker session</h1>
          <p className="mt-2 text-sm text-slate-300">Checking your login state and loading the board.</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
