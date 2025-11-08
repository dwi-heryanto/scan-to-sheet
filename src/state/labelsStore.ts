import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LabelMapping } from '@/types';
import { STORAGE_KEYS } from '@/constants/config';
import { generateLabelKey } from '@/utils/keys';

interface LabelsState {
  labels: LabelMapping;
  isLoading: boolean;
  setLabel: (data: string, codeType: 'qr' | 'barcode', label: string) => void;
  getLabel: (data: string, codeType: 'qr' | 'barcode') => string | undefined;
  deleteLabel: (data: string, codeType: 'qr' | 'barcode') => void;
  clearAllLabels: () => void;
  loadLabels: () => Promise<void>;
  persistLabels: () => Promise<void>;
  getAllLabels: () => Array<{ key: string; label: string }>;
}

export const useLabelsStore = create<LabelsState>((set, get) => ({
  labels: {},
  isLoading: false,
  
  setLabel: (data, codeType, label) => {
    const key = generateLabelKey(data, codeType);
    set((state) => ({
      labels: { ...state.labels, [key]: label },
    }));
    get().persistLabels();
  },
  
  getLabel: (data, codeType) => {
    const key = generateLabelKey(data, codeType);
    return get().labels[key];
  },
  
  deleteLabel: (data, codeType) => {
    const key = generateLabelKey(data, codeType);
    set((state) => {
      const newLabels = { ...state.labels };
      delete newLabels[key];
      return { labels: newLabels };
    });
    get().persistLabels();
  },
  
  clearAllLabels: () => {
    set({ labels: {} });
    get().persistLabels();
  },
  
  loadLabels: async () => {
    try {
      set({ isLoading: true });
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.LABELS);
      if (stored) {
        set({ labels: JSON.parse(stored), isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to load labels:', error);
      set({ isLoading: false });
    }
  },
  
  persistLabels: async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LABELS, JSON.stringify(get().labels));
    } catch (error) {
      console.error('Failed to persist labels:', error);
    }
  },
  
  getAllLabels: () => {
    const labels = get().labels;
    return Object.entries(labels).map(([key, label]) => ({ key, label }));
  },
}));
