import React, { useState, useEffect, useCallback } from 'react';
import { apiGetMe, apiLogin, apiLogout, apiRegister, setAuthToken, getAuthToken } from '../api';
import { AuthContext } from './authContextStore';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getAuthToken());
  const [loading, setLoading] = useState(() => Boolean(getAuthToken()));
  const [authError, setAuthError] = useState(null);
  const [sessionNotice, setSessionNotice] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadUser() {
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      try {
        const res = await apiGetMe();
        if (active) {
          setUser(res.user);
        }
      } catch (err) {
        console.error('Failed to authenticate with existing token', err);
        setAuthToken(null);
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadUser();
    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    const handleUnauthorized = (event) => {
      setAuthToken(null);
      setToken(null);
      setUser(null);
      setSessionNotice(event?.detail || 'Your session expired. Please sign in again.');
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (username, password) => {
    setAuthError(null);
    setSessionNotice(null);
    try {
      const data = await apiLogin(username, password);
      setAuthToken(data.token);
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } catch (err) {
      setAuthError(err.message || 'Login failed');
      throw err;
    }
  }, []);

  const register = useCallback(async (userData) => {
    setAuthError(null);
    setSessionNotice(null);
    try {
      return await apiRegister(userData);
    } catch (err) {
      setAuthError(err.message || 'Registration failed');
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getAuthToken()) {
        await apiLogout();
      }
    } finally {
      setAuthToken(null);
      setToken(null);
      setUser(null);
      setSessionNotice(null);
    }
  }, []);

  const isManager = user?.role === 'manager';
  const isEmployee = user?.role === 'employee';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        authError,
        sessionNotice,
        clearSessionNotice: () => setSessionNotice(null),
        isManager,
        isEmployee,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
