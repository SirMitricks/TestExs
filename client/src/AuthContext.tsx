import { createContext, useContext, useState, type ReactNode } from 'react';
import { api, type Credentials } from './api/client';
import type { User } from './types';

interface AuthContextValue {
  user: User | null;
  creds: Credentials | null; // логин и пароль для запросов админа
  login: (login: string, password: string) => Promise<User>;
  register: (login: string, password: string) => Promise<User>;
  logout: () => void;
}

interface Saved {
  user: User;
  creds: Credentials;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Данные входа хранятся в localStorage до нажатия «Выйти»
function loadSaved(): Saved | null {
  try {
    return JSON.parse(localStorage.getItem('auth') || 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<Saved | null>(loadSaved);

  const save = (user: User, creds: Credentials) => {
    setAuth({ user, creds });
    try {
      localStorage.setItem('auth', JSON.stringify({ user, creds }));
    } catch {
      /* localStorage недоступен — просто не запоминаем */
    }
    return user;
  };

  const value: AuthContextValue = {
    user: auth?.user ?? null,
    creds: auth?.creds ?? null,
    login: async (login, password) => save(await api.login(login, password), { login, password }),
    register: async (login, password) => save(await api.register(login, password), { login, password }),
    logout: () => {
      setAuth(null);
      try {
        localStorage.removeItem('auth');
      } catch {
        /* ignore */
      }
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth должен использоваться внутри AuthProvider');
  return ctx;
}
