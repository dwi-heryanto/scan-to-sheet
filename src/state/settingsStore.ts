import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Settings, SchemaField } from '@/types';
import { STORAGE_KEYS, DEFAULT_SETTINGS, DEFAULT_SCHEMA } from '@/constants/config';

interface SettingsState {
  settings: Settings;
  schema: SchemaField[];
  isLoading: boolean;
  updateSettings: (updates: Partial<Settings>) => void;
  updateSchema: (schema: SchemaField[]) => void;
  resetSettings: () => void;
  resetSchema: () => void;
  loadSettings: () => Promise<void>;
  persistSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS as Settings,
  schema: DEFAULT_SCHEMA,
  isLoading: false,
  
  updateSettings: (updates) => {
    set((state) => ({
      settings: { ...state.settings, ...updates },
    }));
    get().persistSettings();
  },
  
  updateSchema: (schema) => {
    set({ schema });
    get().persistSettings();
  },
  
  resetSettings: () => {
    set({ settings: DEFAULT_SETTINGS as Settings });
    get().persistSettings();
  },
  
  resetSchema: () => {
    set({ schema: DEFAULT_SCHEMA });
    get().persistSettings();
  },
  
  loadSettings: async () => {
    try {
      set({ isLoading: true });
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (stored) {
        const parsed = JSON.parse(stored);
        set({
          settings: parsed.settings || DEFAULT_SETTINGS,
          schema: parsed.schema || DEFAULT_SCHEMA,
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
      set({ isLoading: false });
    }
  },
  
  persistSettings: async () => {
    try {
      const { settings, schema } = get();
      await AsyncStorage.setItem(
        STORAGE_KEYS.SETTINGS,
        JSON.stringify({ settings, schema })
      );
    } catch (error) {
      console.error('Failed to persist settings:', error);
    }
  },
}));
