import { createContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getCurrentUser, loginUser, logoutUser, registerUser } from './services/auth.api';
import type { AuthUser } from './types';

interface AuthContextValue {
  user: AuthUser | null;
  isBootstrapping: boolean;
  isAuthenticating: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  register: (payload: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = 'job-tracker-user';

function readStoredUser(): AuthUser | null {
  try {
    const rawUser = localStorage.getItem(STORAGE_KEY);
    return rawUser ? (JSON.parse(rawUser) as AuthUser) : null;
  } catch {
    return null;
  }
}

function writeStoredUser(user: AuthUser | null): void {
  if (!user) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser());
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  useEffect(() => {
    let active = true;

    async function bootstrap(): Promise<void> {
      try {
        const currentUser = await getCurrentUser();
        if (active) {
          setUser(currentUser);
          writeStoredUser(currentUser);
        }
      } catch {
        if (active) {
          setUser(null);
          writeStoredUser(null);
        }
      } finally {
        if (active) {
          setIsBootstrapping(false);
        }
      }
    }

    bootstrap();

    return () => {
      active = false;
    };
  }, []);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      user,
      isBootstrapping,
      isAuthenticating,
      login: async (payload) => {
        setIsAuthenticating(true);
        try {
          const currentUser = await loginUser(payload);
          setUser(currentUser);
          writeStoredUser(currentUser);
        } finally {
          setIsAuthenticating(false);
        }
      },
      register: async (payload) => {
        setIsAuthenticating(true);
        try {
          const currentUser = await registerUser(payload);
          setUser(currentUser);
          writeStoredUser(currentUser);
        } finally {
          setIsAuthenticating(false);
        }
      },
      logout: async () => {
        setIsAuthenticating(true);
        try {
          await logoutUser();
        } finally {
          setUser(null);
          writeStoredUser(null);
          setIsAuthenticating(false);
        }
      },
    }),
    [isAuthenticating, isBootstrapping, user]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}
