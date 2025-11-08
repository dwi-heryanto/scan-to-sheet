import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { AuthState } from '@/types';
import { STORAGE_KEYS } from '@/constants/config';

interface AuthStoreState extends AuthState {
  isLoading: boolean;
  error?: string;
  setAuth: (accessToken: string, userEmail: string) => Promise<void>;
  clearAuth: () => Promise<void>;
  loadAuth: () => Promise<void>;
  setError: (error: string | undefined) => void;
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  accessToken: undefined,
  userEmail: undefined,
  isAuthenticated: false,
  isLoading: false,
  error: undefined,
  
  setAuth: async (accessToken, userEmail) => {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      await SecureStore.setItemAsync(STORAGE_KEYS.USER_EMAIL, userEmail);
      set({
        accessToken,
        userEmail,
        isAuthenticated: true,
        error: undefined,
      });
    } catch (error) {
      console.error('Failed to store auth:', error);
      set({ error: 'Failed to save authentication credentials' });
    }
  },
  
  clearAuth: async () => {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
      await SecureStore.deleteItemAsync(STORAGE_KEYS.USER_EMAIL);
      set({
        accessToken: undefined,
        userEmail: undefined,
        isAuthenticated: false,
        error: undefined,
      });
    } catch (error) {
      console.error('Failed to clear auth:', error);
      set({ error: 'Failed to clear authentication credentials' });
    }
  },
  
  loadAuth: async () => {
    try {
      set({ isLoading: true });
      const accessToken = await SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
      const userEmail = await SecureStore.getItemAsync(STORAGE_KEYS.USER_EMAIL);
      
      if (accessToken && userEmail) {
        set({
          accessToken,
          userEmail,
          isAuthenticated: true,
          isLoading: false,
          error: undefined,
        });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to load auth:', error);
      set({ 
        isLoading: false,
        error: 'Failed to load authentication credentials',
      });
    }
  },
  
  setError: (error) => {
    set({ error });
  },
}));
