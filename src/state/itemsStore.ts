import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import { Item } from '@/types';
import { STORAGE_KEYS } from '@/constants/config';

interface ItemsState {
  items: Item[];
  isLoading: boolean;
  addItem: (data: string, codeType: 'qr' | 'barcode', label?: string) => void;
  updateItem: (id: string, updates: Partial<Item>) => void;
  deleteItem: (id: string) => void;
  incrementQuantity: (data: string, codeType: 'qr' | 'barcode') => boolean;
  markAsSent: (id: string) => void;
  markAsUnsent: (id: string) => void;
  markAllAsUnsent: () => void;
  bulkMarkAsSent: (ids: string[]) => void;
  clearItems: (filter?: 'all' | 'sent' | 'unsent') => void;
  loadItems: () => Promise<void>;
  persistItems: () => Promise<void>;
  getUnsentItems: () => Item[];
  getSentItems: () => Item[];
  findItemByData: (data: string, codeType: 'qr' | 'barcode') => Item | undefined;
}

export const useItemsStore = create<ItemsState>((set, get) => ({
  items: [],
  isLoading: false,
  
  addItem: (data, codeType, label) => {
    const newItem: Item = {
      id: uuidv4(),
      data,
      codeType,
      label: label || null,
      quantity: 1,
      timestamp: new Date().toISOString(),
      status: 'unsent',
    };
    set((state) => ({ items: [newItem, ...state.items] }));
    get().persistItems();
  },
  
  updateItem: (id, updates) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
    get().persistItems();
  },
  
  deleteItem: (id) => {
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    }));
    get().persistItems();
  },
  
  incrementQuantity: (data, codeType) => {
    const item = get().findItemByData(data, codeType);
    if (item) {
      get().updateItem(item.id, { quantity: item.quantity + 1 });
      return true;
    }
    return false;
  },
  
  markAsSent: (id) => {
    get().updateItem(id, { status: 'sent', error: undefined });
  },
  
  markAsUnsent: (id) => {
    get().updateItem(id, { status: 'unsent' });
  },
  
  markAllAsUnsent: () => {
    set((state) => ({
      items: state.items.map((item) => ({ ...item, status: 'unsent' as const })),
    }));
    get().persistItems();
  },
  
  bulkMarkAsSent: (ids) => {
    set((state) => ({
      items: state.items.map((item) =>
        ids.includes(item.id) ? { ...item, status: 'sent' as const, error: undefined } : item
      ),
    }));
    get().persistItems();
  },
  
  clearItems: (filter = 'all') => {
    set((state) => {
      if (filter === 'all') return { items: [] };
      if (filter === 'sent') {
        return { items: state.items.filter((item) => item.status === 'unsent') };
      }
      if (filter === 'unsent') {
        return { items: state.items.filter((item) => item.status === 'sent') };
      }
      return state;
    });
    get().persistItems();
  },
  
  loadItems: async () => {
    try {
      set({ isLoading: true });
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.ITEMS);
      if (stored) {
        set({ items: JSON.parse(stored), isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to load items:', error);
      set({ isLoading: false });
    }
  },
  
  persistItems: async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(get().items));
    } catch (error) {
      console.error('Failed to persist items:', error);
    }
  },
  
  getUnsentItems: () => get().items.filter((item) => item.status === 'unsent'),
  getSentItems: () => get().items.filter((item) => item.status === 'sent'),
  findItemByData: (data, codeType) => 
    get().items.find((item) => item.data === data && item.codeType === codeType),
}));
