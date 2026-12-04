import { createContext, useContext, useEffect, useState } from 'react';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../api/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = async () => {
    const token = localStorage.getItem('student360_access_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await getCurrentUser();
      setUser(res.data.user);
      setProfile(res.data.profile);
    } catch {
      localStorage.removeItem('student360_access_token');
      localStorage.removeItem('student360_refresh_token');
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);

  const login = async (credentials) => {
    const res = await loginUser(credentials);
    localStorage.setItem('student360_access_token', res.data.accessToken);
    localStorage.setItem('student360_refresh_token', res.data.refreshToken);
    setUser(res.data.user);
    setProfile(res.data.profile);
    return res.data;
  };

  const register = async (payload) => {
    const res = await registerUser(payload);
    localStorage.setItem('student360_access_token', res.data.accessToken);
    localStorage.setItem('student360_refresh_token', res.data.refreshToken);
    setUser(res.data.user);
    setProfile(res.data.profile);
    return res.data;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // Clear local session even if server token already expired
    } finally {
      localStorage.removeItem('student360_access_token');
      localStorage.removeItem('student360_refresh_token');
      setUser(null);
      setProfile(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshProfile: loadSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
