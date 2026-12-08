import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setSessionExpiredHandler, tokenStore } from './api';
import type { User } from './types';

interface Session {
  accessToken: string;
  user: User;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(logout);
    if (!tokenStore.get()) return;
    api<User>('/auth/me')
      .then(setUser)
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [logout]);

  const value = useMemo<AuthContextValue>(() => {
    const start = (session: Session) => {
      tokenStore.set(session.accessToken);
      setUser(session.user);
    };
    return {
      user,
      loading,
      logout,
      login: async (email, password) =>
        start(await api<Session>('/auth/login', { method: 'POST', body: { email, password } })),
      register: async (name, email, password) =>
        start(await api<Session>('/auth/register', { method: 'POST', body: { name, email, password } })),
    };
  }, [user, loading, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
