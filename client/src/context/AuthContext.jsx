import {
  createContext, useContext, useState,
  useEffect, useCallback, useRef,
} from 'react';
import { authAPI, userAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,            setUser]            = useState(null);
  const [profile,         setProfile]         = useState(null);
  const [loading,         setLoading]         = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Use a ref so fetchMe / fetchProfile don't need to be listed as
  // deps of each other, avoiding infinite re-render loops.
  const isMounted = useRef(true);
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // ── Fetch profile silently ────────────────────────────────────────────────
  const fetchProfile = useCallback(async () => {
    try {
      const res = await userAPI.getProfile();
      if (isMounted.current) {
        setProfile(res.data.data.profile);
      }
    } catch {
      // Profile fetch failure is non-critical — don't clear session
    }
  }, []);

  // ── Validate token with server ────────────────────────────────────────────
  const fetchMe = useCallback(async () => {
    try {
      const res = await authAPI.getMe();
      const u   = res.data.data.user;
      if (isMounted.current) {
        setUser(u);
        setIsAuthenticated(true);
        localStorage.setItem('user', JSON.stringify(u));
        fetchProfile();
      }
    } catch {
      clearSession();
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, [fetchProfile]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Restore session on mount ──────────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('token');
    const saved = localStorage.getItem('user');

    if (token && saved) {
      try {
        const parsed = JSON.parse(saved);
        setUser(parsed);
        setIsAuthenticated(true);
        // Validate the token with the server immediately
        fetchMe();
      } catch {
        clearSession();
      }
    } else {
      setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Helpers ───────────────────────────────────────────────────────────────
  const clearSession = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (isMounted.current) {
      setUser(null);
      setProfile(null);
      setIsAuthenticated(false);
      setLoading(false);
    }
  };

  // ── Auth actions ──────────────────────────────────────────────────────────
  const login = async (credentials) => {
    const res            = await authAPI.login(credentials);
    const { token, data } = res.data;

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(data.user));

    setUser(data.user);
    setIsAuthenticated(true);

    // Fetch profile in background — don't await
    fetchProfile();

    return data.user;
  };

  const signup = async (userData) => {
    const res = await authAPI.signup(userData);
    return res.data;
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // Ignore server-side logout error — clear locally anyway
    }
    clearSession();
    toast.success('Logged out successfully');
    window.location.href = '/login';
  };

  const updateUser = (updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem('user', JSON.stringify(updated));
  };

  const updateProfile = (updates) => {
    setProfile((prev) => ({ ...(prev || {}), ...updates }));
  };

  const refreshProfile = useCallback(() => fetchProfile(), [fetchProfile]);

  // ── Context value ─────────────────────────────────────────────────────────
  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated,
        login,
        signup,
        logout,
        updateUser,
        updateProfile,
        refreshProfile,
        fetchMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
