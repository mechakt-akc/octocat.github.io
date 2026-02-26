import { create } from 'zustand';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export interface Shift {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
  department: string;
  location: string;
  shift_type: string;
  notes: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface ShiftStore {
  shifts: Shift[];
  loading: boolean;
  error: string | null;
  fetchShifts: () => Promise<void>;
  getShift: (id: string) => Promise<Shift | null>;
  createShift: (shift: Omit<Shift, 'id' | 'created_at' | 'updated_at'>) => Promise<boolean>;
  updateShift: (id: string, shift: Partial<Shift>) => Promise<boolean>;
  deleteShift: (id: string) => Promise<boolean>;
}

export const useShiftStore = create<ShiftStore>((set, get) => ({
  shifts: [],
  loading: false,
  error: null,

  fetchShifts: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`${BACKEND_URL}/api/shifts`);
      if (!response.ok) throw new Error('Failed to fetch shifts');
      const data = await response.json();
      set({ shifts: data, loading: false });
    } catch (error) {
      console.error('Error fetching shifts:', error);
      set({ error: 'Failed to fetch shifts', loading: false });
    }
  },

  getShift: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`${BACKEND_URL}/api/shifts/${id}`);
      if (!response.ok) throw new Error('Failed to fetch shift');
      const data = await response.json();
      set({ loading: false });
      return data;
    } catch (error) {
      console.error('Error fetching shift:', error);
      set({ error: 'Failed to fetch shift', loading: false });
      return null;
    }
  },

  createShift: async (shift) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`${BACKEND_URL}/api/shifts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(shift),
      });
      if (!response.ok) throw new Error('Failed to create shift');
      const newShift = await response.json();
      set(state => ({
        shifts: [...state.shifts, newShift].sort((a, b) => a.date.localeCompare(b.date)),
        loading: false,
      }));
      return true;
    } catch (error) {
      console.error('Error creating shift:', error);
      set({ error: 'Failed to create shift', loading: false });
      return false;
    }
  },

  updateShift: async (id: string, shiftUpdate) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`${BACKEND_URL}/api/shifts/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(shiftUpdate),
      });
      if (!response.ok) throw new Error('Failed to update shift');
      const updatedShift = await response.json();
      set(state => ({
        shifts: state.shifts.map(s => s.id === id ? updatedShift : s).sort((a, b) => a.date.localeCompare(b.date)),
        loading: false,
      }));
      return true;
    } catch (error) {
      console.error('Error updating shift:', error);
      set({ error: 'Failed to update shift', loading: false });
      return false;
    }
  },

  deleteShift: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`${BACKEND_URL}/api/shifts/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete shift');
      set(state => ({
        shifts: state.shifts.filter(s => s.id !== id),
        loading: false,
      }));
      return true;
    } catch (error) {
      console.error('Error deleting shift:', error);
      set({ error: 'Failed to delete shift', loading: false });
      return false;
    }
  },
}));
