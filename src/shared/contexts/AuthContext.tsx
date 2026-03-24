/**
 * Auth context — same shape as web AuthContext.tsx.
 * Swaps localStorage for storage adapter (SecureStore/AsyncStorage).
 * Navigation reset on logout is handled via the `isAuthenticated` state
 * that the root navigator watches.
 */
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authAPI } from '../api/client';
import { storage } from '../api/storage';

export interface User {
  id?: string;
  email: string;
  name?: string;
  is_verified?: boolean;
  subscription?: { plan?: string; valid_until?: string };
  bonus_messages?: { messages_bonus?: number; daily_bonus?: number };
  settings?: { preferred_language?: string; astrology_mode?: string };
  referral_code?: string;
  referral_bonus_balance?: number;
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string, referral_code?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on app start
  useEffect(() => {
    (async () => {
      try {
        const token = await storage.getItem('authToken');
        if (!token) { setIsLoading(false); return; }
        const cached = await storage.getItem('user');
        if (cached) setUser(JSON.parse(cached));
        // Refresh user from backend in background
        const res = await authAPI.getMe();
        const freshUser = res.data;
        setUser(freshUser);
        await storage.setItem('user', JSON.stringify(freshUser));
      } catch {
        await storage.clearAuth();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authAPI.login(email, password);
    const { access_token, refresh_token, user: userData } = res.data;
    await storage.setItem('authToken', access_token);
    await storage.setItem('refreshToken', refresh_token);
    await storage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const register = useCallback(async (
    email: string, password: string, name?: string, referral_code?: string
  ) => {
    await authAPI.register(email, password, name, referral_code);
    // Registration requires email verification — don't set user yet
  }, []);

  const logout = useCallback(async () => {
    await storage.clearAuth();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authAPI.getMe();
      setUser(res.data);
      await storage.setItem('user', JSON.stringify(res.data));
    } catch {
      // Silently fail — auth interceptor handles 401
    }
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => prev ? { ...prev, ...updates } : prev);
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      register,
      logout,
      refreshUser,
      updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
