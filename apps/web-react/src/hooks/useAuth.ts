import { useEffect, useState } from 'react';
import api from '../services/api';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  tenant_id: string;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  loading: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    token:   localStorage.getItem('auth_token'),
    user:    null,
    loading: true,
  });

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) { setState(s => ({ ...s, loading: false })); return; }

    api.get('/me')
      .then(res => setState({ token, user: res.data, loading: false }))
      .catch(() => {
        localStorage.removeItem('auth_token');
        setState({ token: null, user: null, loading: false });
      });
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post('/login', { email, password });
    const { token, user } = res.data;
    localStorage.setItem('auth_token', token);
    localStorage.setItem('chantier_id', user.chantier_id ?? '');
    setState({ token, user, loading: false });
    return user;
  };

  const logout = async () => {
    await api.post('/logout').catch(() => {});
    localStorage.removeItem('auth_token');
    localStorage.removeItem('chantier_id');
    setState({ token: null, user: null, loading: false });
  };

  return { ...state, login, logout };
}
