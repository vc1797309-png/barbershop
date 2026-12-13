import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Booking, BookingStatus, GuestProfile, GuestReview } from '../data/models';
import { serviceModels, barberModels, seedReviews } from '../data/models';

type Store = { bookings: Booking[]; reviews: GuestReview[]; profile: GuestProfile };
type LocalData = Store & {
  createBooking: (input: Omit<Booking, 'id' | 'number' | 'createdAt' | 'status'>) => Booking;
  cancelBooking: (id: string) => void;
  updateBookingStatus: (id: string, status: BookingStatus) => void;
  deleteBooking: (id: string) => void;
  addReview: (input: Omit<GuestReview, 'id' | 'date' | 'local'>) => GuestReview;
  deleteReview: (id: string) => void;
  saveProfile: (profile: GuestProfile) => void;
};
const key = 'britva-local-demo-v1';
const defaultProfile: GuestProfile = { name: '', phone: '', email: '' };
function readStore(): Store {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { bookings: [], reviews: [], profile: defaultProfile };
    const parsed = JSON.parse(raw);
    return {
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings.filter((b: Booking) => b && typeof b.id === 'string' && typeof b.date === 'string') : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews.filter((r: GuestReview) => r && typeof r.id === 'string' && typeof r.text === 'string') : [],
      profile: parsed.profile && typeof parsed.profile === 'object' ? { ...defaultProfile, ...parsed.profile } : defaultProfile,
    };
  } catch { return { bookings: [], reviews: [], profile: defaultProfile }; }
}
const DataContext = createContext<LocalData | null>(null);
export function LocalDataProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store>(readStore);
  const commit = useCallback((next: Store) => {
    setStore(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Storage can be unavailable in private browsing. */ }
  }, []);
  const createBooking = useCallback((input: Omit<Booking, 'id' | 'number' | 'createdAt' | 'status'>) => {
    const barber = barberModels.find((item) => item.slug === input.barberSlug);
    const service = serviceModels.find((item) => item.id === input.serviceId);
    const number = `БЛ-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const booking: Booking = { ...input, id: `booking-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, number, createdAt: new Date().toISOString(), status: 'confirmed', barberName: barber?.name ?? input.barberName, serviceName: service?.name ?? input.serviceName };
    commit({ ...store, bookings: [booking, ...store.bookings], profile: { ...store.profile, name: input.name, phone: input.phone } });
    return booking;
  }, [commit, store]);
  const updateBookingStatus = useCallback((id: string, status: BookingStatus) => commit({ ...store, bookings: store.bookings.map((b) => b.id === id ? { ...b, status } : b) }), [commit, store]);
  const cancelBooking = useCallback((id: string) => updateBookingStatus(id, 'cancelled'), [updateBookingStatus]);
  const deleteBooking = useCallback((id: string) => commit({ ...store, bookings: store.bookings.filter((b) => b.id !== id) }), [commit, store]);
  const addReview = useCallback((input: Omit<GuestReview, 'id' | 'date' | 'local'>) => {
    const review: GuestReview = { ...input, id: `review-${Date.now()}`, date: new Date().toLocaleDateString('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' }), local: true };
    commit({ ...store, reviews: [review, ...store.reviews], profile: { ...store.profile, name: input.name || store.profile.name } });
    return review;
  }, [commit, store]);
  const deleteReview = useCallback((id: string) => commit({ ...store, reviews: store.reviews.filter((r) => r.id !== id) }), [commit, store]);
  const saveProfile = useCallback((profile: GuestProfile) => commit({ ...store, profile }), [commit, store]);
  const value = useMemo(() => ({ ...store, createBooking, cancelBooking, updateBookingStatus, deleteBooking, addReview, deleteReview, saveProfile }), [store, createBooking, cancelBooking, updateBookingStatus, deleteBooking, addReview, deleteReview, saveProfile]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
export function useLocalData() {
  const value = useContext(DataContext);
  if (!value) throw new Error('useLocalData must be used within LocalDataProvider');
  return value;
}
export { seedReviews };
