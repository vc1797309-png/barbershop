import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  Booking,
  BookingDraft,
  BookingMutationResult,
  BookingStatus,
  GuestProfile,
  GuestReview,
} from '../data/models';
import { barberModels, seedReviews, serviceModels } from '../data/models';
import { assignAvailableBarber, closestAvailableSlots } from '../data/availability';

type Store = {
  bookings: Booking[];
  reviews: GuestReview[];
  profile: GuestProfile;
  servicePrices: Record<string, number>;
  barberBlockedDates: Record<string, string[]>;
  reviewVisibility: Record<string, boolean>;
};
type LocalData = Store & {
  createBooking: (input: BookingDraft) => BookingMutationResult;
  rescheduleBooking: (id: string, input: BookingDraft) => BookingMutationResult;
  cancelBooking: (id: string) => void;
  updateBookingStatus: (id: string, status: BookingStatus) => void;
  deleteBooking: (id: string) => void;
  addReview: (input: Omit<GuestReview, 'id' | 'date' | 'local'>) => GuestReview;
  deleteReview: (id: string) => void;
  setReviewVisibility: (id: string, visible: boolean) => void;
  updateServicePrice: (id: string, price: number) => void;
  blockBarberDates: (slug: string, dates: string[]) => void;
  unblockBarberDate: (slug: string, date: string) => void;
  saveProfile: (profile: GuestProfile) => void;
};
const key = 'britva-local-demo-v1';
const defaultProfile: GuestProfile = { name: '', phone: '', email: '' };
const emptyStore = (): Store => ({
  bookings: [],
  reviews: [],
  profile: defaultProfile,
  servicePrices: {},
  barberBlockedDates: {},
  reviewVisibility: {},
});
function readStore(): Store {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw);
    return {
      bookings: Array.isArray(parsed.bookings)
        ? parsed.bookings
            .filter((booking: Partial<Booking>) => booking && typeof booking.id === 'string' && typeof booking.date === 'string')
            .map((booking: Partial<Booking>) => ({
              ...booking,
              comment: typeof booking.comment === 'string' ? booking.comment : '',
              consent: typeof booking.consent === 'boolean' ? booking.consent : true,
              servicePrice: typeof booking.servicePrice === 'number'
                ? booking.servicePrice
                : serviceModels.find((service) => service.id === booking.serviceId)?.price ?? 0,
            })) as Booking[]
        : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews.filter((r: GuestReview) => r && typeof r.id === 'string' && typeof r.text === 'string') : [],
      profile: parsed.profile && typeof parsed.profile === 'object' ? { ...defaultProfile, ...parsed.profile } : defaultProfile,
      servicePrices: parsed.servicePrices && typeof parsed.servicePrices === 'object' ? parsed.servicePrices : {},
      barberBlockedDates: parsed.barberBlockedDates && typeof parsed.barberBlockedDates === 'object' ? parsed.barberBlockedDates : {},
      reviewVisibility: parsed.reviewVisibility && typeof parsed.reviewVisibility === 'object' ? parsed.reviewVisibility : {},
    };
  } catch { return emptyStore(); }
}
const DataContext = createContext<LocalData | null>(null);
export function LocalDataProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store>(readStore);
  const commit = useCallback((next: Store) => {
    setStore(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Storage can be unavailable in private browsing. */ }
  }, []);
  useEffect(() => {
    const syncFromAnotherTab = (event: StorageEvent) => {
      if (event.key === key || event.key === null) setStore(readStore());
    };
    window.addEventListener('storage', syncFromAnotherTab);
    return () => window.removeEventListener('storage', syncFromAnotherTab);
  }, []);

  const saveAppointment = useCallback((input: BookingDraft, existingId?: string): BookingMutationResult => {
    const latest = readStore();
    const existing = existingId ? latest.bookings.find((booking) => booking.id === existingId) : undefined;
    const service = serviceModels.find((item) => item.id === input.serviceId);
    if (!service) return { ok: false, message: 'Услуга не найдена. Выберите её заново.', alternatives: [] };
    if (existingId && (!existing || existing.status !== 'confirmed')) {
      return { ok: false, message: 'Эту запись уже нельзя перенести. Обновите список записей.', alternatives: [] };
    }

    const barber = assignAvailableBarber(
      input.date,
      input.time,
      service.duration,
      input.barberSlug,
      latest.bookings,
      existingId,
      latest.barberBlockedDates,
    );
    if (!barber) {
      return {
        ok: false,
        message: 'Это окно только что заняли. Выберите ближайшее свободное время.',
        alternatives: closestAvailableSlots(
          input.date,
          input.time,
          service.duration,
          input.barberSlug,
          latest.bookings,
          existingId,
          5,
          latest.barberBlockedDates,
        ),
      };
    }

    const number = existing?.number ?? `BRT-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    const price = latest.servicePrices[input.serviceId] ?? service.price;
    const booking: Booking = {
      ...existing,
      ...input,
      id: existing?.id ?? `booking-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      number,
      serviceName: service.name,
      servicePrice: price,
      barberSlug: barber.slug,
      barberName: barber.name,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: existing ? new Date().toISOString() : undefined,
      status: 'confirmed',
    };
    const next: Store = {
      ...latest,
      bookings: existing
        ? latest.bookings.map((item) => item.id === existing.id ? booking : item)
        : [booking, ...latest.bookings],
      profile: { ...latest.profile, name: input.name, phone: input.phone },
    };
    commit(next);
    return { ok: true, booking };
  }, [commit]);

  const createBooking = useCallback((input: BookingDraft) => saveAppointment(input), [saveAppointment]);
  const rescheduleBooking = useCallback((id: string, input: BookingDraft) => saveAppointment(input, id), [saveAppointment]);
  const updateBookingStatus = useCallback((id: string, status: BookingStatus) => {
    const latest = readStore();
    commit({ ...latest, bookings: latest.bookings.map((booking) => booking.id === id ? { ...booking, status } : booking) });
  }, [commit]);
  const cancelBooking = useCallback((id: string) => updateBookingStatus(id, 'cancelled'), [updateBookingStatus]);
  const deleteBooking = useCallback((id: string) => {
    const latest = readStore();
    commit({ ...latest, bookings: latest.bookings.filter((booking) => booking.id !== id) });
  }, [commit]);
  const addReview = useCallback((input: Omit<GuestReview, 'id' | 'date' | 'local'>) => {
    const review: GuestReview = {
      ...input,
      id: `review-${Date.now()}`,
      date: new Date().toLocaleDateString('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' }),
      createdAt: new Date().toISOString(),
      local: true,
    };
    const latest = readStore();
    commit({ ...latest, reviews: [review, ...latest.reviews], profile: { ...latest.profile, name: input.name || latest.profile.name } });
    return review;
  }, [commit]);
  const deleteReview = useCallback((id: string) => {
    const latest = readStore();
    commit({ ...latest, reviews: latest.reviews.filter((review) => review.id !== id) });
  }, [commit]);
  const setReviewVisibility = useCallback((id: string, visible: boolean) => {
    const latest = readStore();
    commit({ ...latest, reviewVisibility: { ...latest.reviewVisibility, [id]: visible } });
  }, [commit]);
  const updateServicePrice = useCallback((id: string, price: number) => {
    if (!Number.isFinite(price) || price < 0) return;
    const latest = readStore();
    commit({ ...latest, servicePrices: { ...latest.servicePrices, [id]: Math.round(price) } });
  }, [commit]);
  const blockBarberDates = useCallback((slug: string, dates: string[]) => {
    const latest = readStore();
    const existingDates = latest.barberBlockedDates[slug] ?? [];
    commit({
      ...latest,
      barberBlockedDates: {
        ...latest.barberBlockedDates,
        [slug]: [...new Set([...existingDates, ...dates])].sort(),
      },
    });
  }, [commit]);
  const unblockBarberDate = useCallback((slug: string, date: string) => {
    const latest = readStore();
    commit({
      ...latest,
      barberBlockedDates: {
        ...latest.barberBlockedDates,
        [slug]: (latest.barberBlockedDates[slug] ?? []).filter((item) => item !== date),
      },
    });
  }, [commit]);
  const saveProfile = useCallback((profile: GuestProfile) => {
    const latest = readStore();
    commit({ ...latest, profile });
  }, [commit]);
  const value = useMemo(() => ({
    ...store,
    createBooking,
    rescheduleBooking,
    cancelBooking,
    updateBookingStatus,
    deleteBooking,
    addReview,
    deleteReview,
    setReviewVisibility,
    updateServicePrice,
    blockBarberDates,
    unblockBarberDate,
    saveProfile,
  }), [store, createBooking, rescheduleBooking, cancelBooking, updateBookingStatus, deleteBooking, addReview, deleteReview, setReviewVisibility, updateServicePrice, blockBarberDates, unblockBarberDate, saveProfile]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
export function useLocalData() {
  const value = useContext(DataContext);
  if (!value) throw new Error('useLocalData must be used within LocalDataProvider');
  return value;
}
export { seedReviews };
