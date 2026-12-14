import { create } from 'zustand';
import type {CategoryFilter} from '@/types/tutoring';

type FilterState = {
    query: string;
    category: CategoryFilter;
    setQuery: (query: string) => void;
    setCategory: (category: CategoryFilter) => void;
    clear: () => void;
};

export const useFilterStore = create<FilterState>((set) => ({
    query: '',
    category: 'All',
    setQuery: (query) => set({ query }),
    setCategory: (category) => set({ category }),
    clear: () => set({ query: '', category: 'All' }),
}));