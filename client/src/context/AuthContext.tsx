import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { EntryPass, User } from '../types';

const PASS_CACHE_KEY = 'abhyudaya_cached_pass_v1';

interface AuthContextValue {
  user: User | null;
  pass: EntryPass | null;
  loading: boolean;
  setSession: (user: User, pass: EntryPass | null) => void;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [pass, setPass] = useState<EntryPass | null>(() => {
    try {
      const raw = localStorage.getItem(PASS_CACHE_KEY);
      return raw ? (JSON.parse(raw) as EntryPass) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const persistPass = (nextPass: EntryPass | null) => {
    setPass(nextPass);
    try {
      if (nextPass) {
        localStorage.setItem(PASS_CACHE_KEY, JSON.stringify(nextPass));
      } else {
        localStorage.removeItem(PASS_CACHE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  };

  const setSession = (nextUser: User, nextPass: EntryPass | null) => {
    setUser(nextUser);
    persistPass(nextPass);
  };

  const refreshSession = async () => {
    try {
      const data = await apiFetch<{ user: User; pass: EntryPass | null }>('/auth/me');
      setUser(data.user);
      persistPass(data.pass);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      persistPass(null);
    }
  };

  useEffect(() => {
    refreshSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, pass, loading, setSession, refreshSession, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
