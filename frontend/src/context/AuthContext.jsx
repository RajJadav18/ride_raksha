import { createContext, useContext, useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

/* ── Zustand Store ───────────────────────────────────────────── */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:         null,
      accessToken:  null,
      isLoading:    false,
      isHydrated:   false,

      setUser:        (user)        => set({ user }),
      setAccessToken: (accessToken) => set({ accessToken }),
      setLoading:     (isLoading)   => set({ isLoading }),
      setHydrated:    ()            => set({ isHydrated: true }),

      login: async ({ phone, email, password }) => {
        set({ isLoading: true });
        try {
          const { data } = await api.post('/auth/login', { phone, email, password });
          set({ user: data.user, accessToken: data.accessToken, isLoading: false });
          api.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
          toast.success(`Welcome back, ${data.user.name.split(' ')[0]}! 👋`);
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          return { success: false, message: err.response?.data?.message || 'Login failed' };
        }
      },

      register: async (userData) => {
        set({ isLoading: true });
        try {
          const { data } = await api.post('/auth/register', userData);
          set({ user: data.user, accessToken: data.accessToken, isLoading: false });
          api.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
          toast.success(`Welcome to Ride Raksha! 🎉`);
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          return { success: false, message: err.response?.data?.message || 'Registration failed' };
        }
      },

      logout: async () => {
        try { await api.post('/auth/logout'); } catch { /* silent */ }
        delete api.defaults.headers.common['Authorization'];
        set({ user: null, accessToken: null });
        toast.success('Signed out successfully');
      },

      refreshToken: async () => {
        try {
          const { data } = await api.post('/auth/refresh');
          set({ accessToken: data.accessToken });
          api.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
          return data.accessToken;
        } catch {
          set({ user: null, accessToken: null });
          return null;
        }
      },

      updateUser: (updates) => set(s => ({ user: { ...s.user, ...updates } })),
    }),
    {
      name: 'rr-auth',
      partialize: (s) => ({ user: s.user, accessToken: s.accessToken }),
      onRehydrateStorage: () => (state) => { state?.setHydrated(); },
    }
  )
);

/* ── React Context (wrapper for components) ─────────────────── */
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const store = useAuthStore();

  // Re-attach token on mount
  useEffect(() => {
    if (store.accessToken) {
      api.defaults.headers.common['Authorization'] = `Bearer ${store.accessToken}`;
    }
  }, [store.accessToken]);

  return (
    <AuthContext.Provider value={store}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
