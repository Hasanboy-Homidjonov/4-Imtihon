/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loginAdmin } from '../api/blogifyApi';

const TOKEN_STORAGE_KEY = 'blogify_auth_token';
const USER_STORAGE_KEY = 'blogify_auth_user';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const logout = useCallback(() => {
    setToken('');
    setUser(null);
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('blogify:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('blogify:unauthorized', handleUnauthorized);
    };
  }, [logout]);

  const login = useCallback(async ({ login: loginValue, password }) => {
    const data = await loginAdmin({ login: loginValue, password });
    const nextToken = data?.token;
    if (!nextToken) {
      throw new Error('Token qaytmadi. Iltimos qaytadan urinib ko‘ring.');
    }
    const nextUser = data?.user || {
      login: loginValue.trim(),
      role: 'admin',
      name: 'Admin',
    };

    setToken(nextToken);
    setUser(nextUser);
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // ignore storage errors
    }
    return data;
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
