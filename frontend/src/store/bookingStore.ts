import { create } from 'zustand';
import api from '../api/client';

export type BookingStatus = 'requested' | 'accepted' | 'on_the_way' | 'started' | 'completed' | 'cancelled' | 'rejected';

export interface Booking {
  id: number;
  customer_id: number;
  provider_id: number;
  status: BookingStatus;
  scheduled_at: string | null;
  notes: string | null;
  total_amount: number;
  invoice_number: string;
  created_at: string;
  company_name?: string;
  provider_location?: string;
  customer_name?: string;
  customer_phone?: string;
  customer_location?: string;
  category_name?: string;
  rating?: number;
}

interface BookingState {
  bookings: Booking[];
  currentBooking: Booking | null;
  isLoading: boolean;
  error: string | null;
  fetchBookings: () => Promise<void>;
  fetchBooking: (id: number) => Promise<void>;
  createBooking: (providerId: number, notes?: string, scheduledAt?: string) => Promise<Booking>;
  updateStatus: (id: number, status: BookingStatus) => Promise<void>;
  updateLocalStatus: (id: number, status: BookingStatus) => void;
}

export const useBookingStore = create<BookingState>((set, get) => ({
  bookings: [],
  currentBooking: null,
  isLoading: false,
  error: null,

  fetchBookings: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/bookings');
      set({ bookings: data.bookings, isLoading: false });
    } catch (err: any) {
      set({ isLoading: false, error: err.response?.data?.error || 'Failed to fetch bookings' });
    }
  },

  fetchBooking: async (id) => {
    set({ isLoading: true });
    try {
      const { data } = await api.get(`/bookings/${id}`);
      set({ currentBooking: data, isLoading: false });
    } catch (err: any) {
      set({ isLoading: false, error: 'Failed to fetch booking' });
    }
  },

  createBooking: async (providerId, notes, scheduledAt) => {
    set({ isLoading: true });
    try {
      const { data } = await api.post('/bookings', { provider_id: providerId, notes, scheduled_at: scheduledAt });
      const booking = data.booking;
      set((s) => ({ bookings: [booking, ...s.bookings], isLoading: false }));
      return booking;
    } catch (err: any) {
      set({ isLoading: false, error: err.response?.data?.error || 'Failed to create booking' });
      throw err;
    }
  },

  updateStatus: async (id, status) => {
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      get().updateLocalStatus(id, status);
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to update status' });
    }
  },

  updateLocalStatus: (id, status) => {
    set((s) => ({
      bookings: s.bookings.map((b) => b.id === id ? { ...b, status } : b),
      currentBooking: s.currentBooking?.id === id ? { ...s.currentBooking, status } : s.currentBooking,
    }));
  },
}));
