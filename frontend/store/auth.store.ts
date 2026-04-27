import { create } from 'zustand';

interface AuthUser {
  id:          string;
  name:        string;
  email:       string;
  role:        'STUDENT' | 'ADMIN';
  sectionId:   string | null;
  flowerColor: string;
}

interface AuthState {
  user:    AuthUser | null;
  token:   string | null;
  setAuth: (token: string, user: AuthUser) => void;
  logout:  () => void;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user:  null,
  token: null,

  setAuth: (token, user) => {
    localStorage.setItem('gow_token', token);
    localStorage.setItem('gow_user', JSON.stringify(user));
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem('gow_token');
    localStorage.removeItem('gow_user');
    set({ token: null, user: null });
  },

  hydrate: () => {
    const token = localStorage.getItem('gow_token');
    const raw   = localStorage.getItem('gow_user');
    if (token && raw) {
      try { set({ token, user: JSON.parse(raw) as AuthUser }); } catch { /* stale */ }
    }
  },
}));
