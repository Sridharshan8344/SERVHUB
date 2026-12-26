import { create } from 'zustand';
import api from '../api/client';

export interface Provider {
  id: number;
  company_name: string;
  location: string;
  lat: number;
  lng: number;
  years_experience: number;
  base_price: number;
  available: boolean;
  rating: number;
  review_count: number;
  category_name: string;
  email: string;
  brands: string[];
  license_file?: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
}

interface ProviderState {
  providers: Provider[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  filters: { location: string; category: string; brand: string; available: boolean };
  fetchProviders: (filters?: Partial<ProviderState['filters']>) => Promise<void>;
  fetchCategories: () => Promise<void>;
  setFilters: (f: Partial<ProviderState['filters']>) => void;
}

export const useProviderStore = create<ProviderState>((set, get) => ({
  providers: [],
  categories: [],
  isLoading: false,
  error: null,
  filters: { location: 'Perundurai', category: '', brand: '', available: false },

  setFilters: (f) => {
    set((s) => ({ filters: { ...s.filters, ...f } }));
  },

  fetchProviders: async (extraFilters) => {
    set({ isLoading: true, error: null });
    try {
      const filters = { ...get().filters, ...extraFilters };
      const params = new URLSearchParams();
      if (filters.location) params.set('location', filters.location);
      if (filters.category) params.set('category', filters.category);
      if (filters.brand) params.set('brand', filters.brand);
      if (filters.available) params.set('available', 'true');
      const { data } = await api.get(`/providers?${params}`);
      set({ providers: data.providers, isLoading: false });
    } catch (err: any) {
      set({ isLoading: false, error: err.response?.data?.error || 'Failed to fetch providers' });
    }
  },

  fetchCategories: async () => {
    try {
      const { data } = await api.get('/onboarding/categories');
      set({ categories: data });
    } catch {}
  },
}));
