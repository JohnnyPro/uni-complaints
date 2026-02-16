'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { apiClient } from './api-client';

export type UserRole = 'student' | 'staff' | 'complaint_director' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    name: string,
    role?: UserRole,
  ) => Promise<{ pending: boolean }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore session via HTTP-only cookie — the cookie is sent automatically
    apiClient
      .get<User>('/auth/me')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await apiClient.post('/auth/login', { email, password });
    const userData = await apiClient.get<User>('/auth/me');
    setUser(userData);
  }, []);

  const register = useCallback(
    async (
      email: string,
      password: string,
      name: string,
      role?: UserRole,
    ): Promise<{ pending: boolean }> => {
      const result = await apiClient.post<{ success: boolean; pending: boolean }>(
        '/auth/register',
        { email, password, name, role },
      );

      if (!result.pending) {
        const userData = await apiClient.get<User>('/auth/me');
        setUser(userData);
      }

      return { pending: result.pending };
    },
    [],
  );

  const logout = useCallback(async () => {
    await apiClient.post('/auth/logout', {});
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
