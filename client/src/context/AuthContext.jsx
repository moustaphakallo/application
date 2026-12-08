import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMe } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const logout = useCallback((redirect = true) => {
    localStorage.removeItem('token');
    setUser(null);
    if (redirect) navigate('/login');
  }, [navigate]);

  const refreshUser = useCallback(async () => {
    const data = await getMe();
    setUser(data.user);
    return data.user;
  }, []);

  const login = useCallback((token, nextUser) => {
    localStorage.setItem('token', token);
    setUser(nextUser);
  }, []);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return () => { active = false; };
    }
    getMe()
      .then((data) => { if (active) setUser(data.user); })
      .catch(() => {
        localStorage.removeItem('token');
        if (active) setUser(null);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('pocketshop:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('pocketshop:unauthorized', handleUnauthorized);
  }, [logout]);

  const value = useMemo(() => ({ user, loading, login, logout, refreshUser }), [
    user, loading, login, logout, refreshUser,
  ]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
