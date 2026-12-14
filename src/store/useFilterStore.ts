import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { CategoryFilter } from '@/types/tutoring';

type FilterState = {
  query: string;
  category: CategoryFilter;
  setQuery: (query: string) => void;
  setCategory: (category: CategoryFilter) => void;
  clear: () => void;
};

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      query: '',
      category: 'All',
      setQuery: (query) => set({ query }),
      setCategory: (category) => set({ category }),
      clear: () => set({ query: '', category: 'All' }),
    }),
    {
      name: 'tutorhub:filter:v1', 
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ query: state.query, category: state.category }),
    },
  ),
);
