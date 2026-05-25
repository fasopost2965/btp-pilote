// Zustand store — état global partagé entre écrans
// Évite les re-fetch API lors des navigations

import { create } from 'zustand';
import { Journal } from '../hooks/useJournal';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'director' | 'site_manager' | 'accountant';
  tenant_id: string;
}

interface AppState {
  // Auth
  token: string | null;
  user: AuthUser | null;
  setAuth: (token: string, user: AuthUser) => void;
  clearAuth: () => void;

  // Journal du jour
  journal: Journal | null;
  setJournal: (journal: Journal | null) => void;

  // Chantier courant
  chantierId: string;
  setChantierId: (id: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  token:      localStorage.getItem('auth_token'),
  user:       null,
  journal:    null,
  chantierId: localStorage.getItem('chantier_id') ?? '',

  setAuth: (token, user) => {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('chantier_id', user.id ?? '');
    set({ token, user });
  },

  clearAuth: () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('chantier_id');
    set({ token: null, user: null, journal: null, chantierId: '' });
  },

  setJournal:    (journal)    => set({ journal }),
  setChantierId: (chantierId) => {
    localStorage.setItem('chantier_id', chantierId);
    set({ chantierId });
  },
}));

// Sélecteurs dérivés
export const isDirectionRole = (role?: string) =>
  role === 'admin' || role === 'director';
