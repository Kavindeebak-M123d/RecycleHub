import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api, { setAuthToken } from '../services/api.js';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me').then(({ data }) => setUser(data.user)).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user, loading,
    async login(credentials) {
      setAuthToken(null);
      const { data } = await api.post('/auth/login', credentials);
      setAuthToken(data.token);
      setUser(data.user);
      return data.user;
    },
    async register(values) {
      setAuthToken(null);
      const { data } = await api.post('/auth/register', values);
      setAuthToken(data.token);
      setUser(data.user);
      return data.user;
    },
    async logout() {
      try { await api.post('/auth/logout'); }
      finally { setAuthToken(null); setUser(null); }
    },
    async refresh() { const { data } = await api.get('/auth/me'); setUser(data.user); }
  }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
