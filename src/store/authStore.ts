import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types';
import { mockUsers } from '../data/mockData';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
  clearError: () => void;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        
        await new Promise((resolve) => setTimeout(resolve, 800));
        
        const user = mockUsers.find(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        );
        
        if (!user) {
          set({ isLoading: false, error: 'Invalid email or password' });
          return false;
        }
        
        if (password.length < 6) {
          set({ isLoading: false, error: 'Invalid email or password' });
          return false;
        }
        
        set({
          user: { ...user, lastLoginAt: new Date().toISOString() },
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
        
        return true;
      },

      register: async (data: RegisterData) => {
        set({ isLoading: true, error: null });
        
        await new Promise((resolve) => setTimeout(resolve, 1000));
        
        const existingUser = mockUsers.find(
          (u) => u.email.toLowerCase() === data.email.toLowerCase()
        );
        
        if (existingUser) {
          set({ isLoading: false, error: 'An account with this email already exists' });
          return false;
        }
        
        const newUser: User = {
          id: `user-${Date.now()}`,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
          preferences: {
            currency: 'USD',
            language: 'en',
            timezone: 'America/New_York',
            notifications: {
              email: true,
              push: true,
              sms: false,
              transactionAlerts: true,
              securityAlerts: true,
              marketingEmails: false,
            },
            twoFactorEnabled: false,
          },
        };
        
        set({
          user: newUser,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
        
        return true;
      },

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          error: null,
        });
      },

      updateProfile: (data: Partial<User>) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...data } : null,
        }));
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'finvault-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
