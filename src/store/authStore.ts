import { create } from 'zustand';
import type { UserProfile } from '../api/auth';
import { getMeRequest, logoutRequest } from '../api/auth';

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: UserProfile | null) => void;
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  // При инициализации берем пользователя из localStorage (если есть)
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  isAuthenticated: !!localStorage.getItem('user'),
  isLoading: false,

  setUser: (user) => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
    set({ user, isAuthenticated: !!user });
  },

  checkAuth: async () => {
    // Временно отключено, так как эндпоинта /auth/me нет на бэкенде
    set({ isLoading: false });
  },

  logout: async () => {
    try {
      await logoutRequest();
    } finally {
      localStorage.removeItem('user');
      set({ user: null, isAuthenticated: false });
    }
  },
}));