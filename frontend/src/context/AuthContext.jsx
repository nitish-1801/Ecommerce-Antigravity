import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { AUTH_STORAGE_KEY } from '../services/api.js';

const AuthContext = createContext(null);

const readStoredAuth = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { user: null, token: null };
    const parsed = JSON.parse(raw);
    if (parsed?.user && parsed?.token) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return { user: null, token: null };
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(readStoredAuth);

  const persistAuth = useCallback((nextAuth) => {
    setAuth(nextAuth);
    if (nextAuth.token && nextAuth.user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, []);

  const login = useCallback(
    async (email, password) => {
      const { data } = await api.post('/auth/login', { email, password });
      persistAuth({ user: data.user, token: data.token });
      return data.user;
    },
    [persistAuth]
  );

  const register = useCallback(
    async (name, email, password) => {
      const { data } = await api.post('/auth/register', { name, email, password });
      persistAuth({ user: data.user, token: data.token });
      return data.user;
    },
    [persistAuth]
  );

  const logout = useCallback(() => {
    persistAuth({ user: null, token: null });
  }, [persistAuth]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setAuth({ user: null, token: null });
    };
    window.addEventListener('atelier:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('atelier:unauthorized', handleUnauthorized);
  }, []);

  const value = useMemo(
    () => ({
      user: auth.user,
      token: auth.token,
      isAuthenticated: Boolean(auth.token && auth.user),
      isAdmin: auth.user?.role === 'admin',
      login,
      register,
      logout,
    }),
    [auth, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
};
