import { create } from 'zustand';
import { supabase } from '../services/supabase';

interface AuthState {
  isAuthenticated: boolean;
  isGuestMode: boolean;
  user: any | null;
  loading: boolean;
  setAuthenticated: (authenticated: boolean, user?: any) => void;
  setGuestMode: (guestMode: boolean) => void;
  signOut: () => Promise<void>;
  checkSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  isGuestMode: false,
  user: null,
  loading: true,

  setAuthenticated: (authenticated, user = null) => {
    set({ isAuthenticated: authenticated, user, isGuestMode: false });
  },

  setGuestMode: (guestMode) => {
    set({ isGuestMode: guestMode, isAuthenticated: false, user: null });
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ isAuthenticated: false, isGuestMode: false, user: null });
  },

  checkSession: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        set({ isAuthenticated: true, user: session.user, loading: false });
      } else {
        set({ isAuthenticated: false, user: null, loading: false });
      }
    } catch (error) {
      console.error('Error checking session:', error);
      set({ isAuthenticated: false, user: null, loading: false });
    }
  },
}));
