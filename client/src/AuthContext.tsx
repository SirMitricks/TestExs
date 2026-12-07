import { createContext, useContext, useState, type ReactNode } from 'react';
import { api } from './api/client';
import type { AuthResponse, User } from './types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  login: (login: string, password: string) => Promise<User>;
  register: (login: string, password: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Проверяем, не истёк ли токен (exp в payload JWT)
function isTokenValid(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return typeof payload.exp === 'number' && payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function loadSaved(): AuthResponse | null {
  try {
    const raw = localStorage.getItem('auth');
    if (!raw) return null;
    const saved = JSON.parse(raw) as AuthResponse;
    return isTokenValid(saved.token) ? saved : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthResponse | null>(loadSaved);

  const save = (data: AuthResponse) => {
    setAuth(data);
    localStorage.setItem('auth', JSON.stringify(data));
    return data.user;
  };

  const value: AuthContextValue = {
    user: auth?.user ?? null,
    token: auth?.token ?? null,
    login: async (l, p) => save(await api.login(l, p)),
    register: async (l, p) => save(await api.register(l, p)),
    logout: () => {
      setAuth(null);
      localStorage.removeItem('auth');
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth должен использоваться внутри AuthProvider');
  return ctx;
}
