import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setAccessToken } from '../services/api.js';
import { disconnectSocket } from '../services/socket.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bootstrapInfo, setBootstrapInfo] = useState({
    hasAdmin: true,
    passcodeConfigured: false,
    canClaimFirstAdmin: false,
  });

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await apiRequest('/api/auth/bootstrap-status');
      if (res.data) setBootstrapInfo(res.data);
    } catch {
      // ignore if offline
    }
  }, []);

  const restoreSession = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/auth/me');
      setUser(res.data.user);
      setAccessToken(res.data.token);
    } catch {
      setUser(null);
      setAccessToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
    refreshBootstrap();
  }, [restoreSession, refreshBootstrap]);

  const login = async ({ email, password }) => {
    const res = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setAccessToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (formData) => {
    const res = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: formData,
    });
    setAccessToken(res.data.token);
    setUser(res.data.user);
    await refreshBootstrap();
    return res.data.user;
  };

  const logout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // proceed with client logout
    }
    setAccessToken(null);
    disconnectSocket();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        bootstrapInfo,
        login,
        register,
        logout,
        refreshBootstrap,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
