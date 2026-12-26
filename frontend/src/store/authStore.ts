import { create } from 'zustand';
import api from '../api/client';

interface User {
  id: number;
  email: string;
  role: 'customer' | 'provider' | 'admin';
  onboarded: boolean;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;
  setUser: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  clearError: () => void;
  sendOtp: (email: string, role: string) => Promise<{ message: string }>;
  verifyOtp: (email: string, otp: string, role: string) => Promise<User>;
  markOnboarded: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: (() => {
    try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
  })(),
  accessToken: localStorage.getItem('accessToken'),
  isLoading: false,
  error: null,

  setUser: (user, accessToken, refreshToken) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    set({ user, accessToken });
  },

  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({ user: null, accessToken: null });
  },

  clearError: () => set({ error: null }),

  sendOtp: async (email, role) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post('/auth/send-otp', { email, role });
      set({ isLoading: false });
      return data;
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Failed to send OTP';
      set({ isLoading: false, error: msg });
      throw new Error(msg);
    }
  },

  verifyOtp: async (email, otp, role) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post('/auth/verify-otp', { email, otp, role });
      get().setUser(data.user, data.accessToken, data.refreshToken);
      set({ isLoading: false });
      return data.user;
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Invalid OTP';
      set({ isLoading: false, error: msg });
      throw new Error(msg);
    }
  },

  markOnboarded: () => {
    const user = get().user;
    if (user) {
      const updated = { ...user, onboarded: true };
      localStorage.setItem('user', JSON.stringify(updated));
      set({ user: updated });
    }
  },
}));
