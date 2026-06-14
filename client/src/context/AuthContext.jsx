import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { disconnectSocket } from '../services/socket';
import * as authService from '../services/authService';
import { clearAuth, getToken, getUser, setAuth } from '../utils/storage';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = getToken();
    const storedUser = getUser();

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(storedUser);
    }

    setIsLoading(false);
  }, []);

  const persistSession = useCallback((session) => {
    setAuth(session.token, session.user);
    setToken(session.token);
    setUser(session.user);
  }, []);

  const login = useCallback(async (credentials) => {
    const session = await authService.login(credentials);
    persistSession(session);
    return session;
  }, [persistSession]);

  const register = useCallback(async (payload) => {
    const session = await authService.register(payload);
    persistSession(session);
    return session;
  }, [persistSession]);

  const logout = useCallback(() => {
    disconnectSocket();
    clearAuth();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
    }),
    [user, token, isLoading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
