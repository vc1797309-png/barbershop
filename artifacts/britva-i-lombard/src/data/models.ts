import { barberData } from './barbers';
import { offerData } from './offers';
import { reviewData } from './reviews';
import { serviceData } from './services';

export type BookingStatus = 'confirmed' | 'cancelled' | 'completed';
export type Booking = {
  id: string;
  number: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  barberSlug: string;
  barberName: string;
  date: string;
  time: string;
  name: string;
  phone: string;
  comment: string;
  consent: boolean;
  createdAt: string;
  updatedAt?: string;
  status: BookingStatus;
};
export type BookingDraft = {
  serviceId: string;
  barberSlug: string;
  date: string;
  time: string;
  name: string;
  phone: string;
  comment: string;
  consent: boolean;
};
export type BookingSlot = { date: string; time: string; barberSlug: string; barberName: string };
export type BookingMutationResult =
  | { ok: true; booking: Booking }
  | { ok: false; message: string; alternatives: BookingSlot[] };
export type GuestReview = {
  id: string;
  name: string;
  text: string;
  rating: number;
  date: string;
  createdAt?: string;
  local?: boolean;
  barberSlug?: string;
  serviceId?: string;
};
export type GuestProfile = { name: string; phone: string; email: string };
export type { BarberModel } from './barbers';
export type { ServiceCategory, ServiceModel } from './services';
export type { OfferModel } from './offers';

export const serviceModels = serviceData;
export const barberModels = barberData;
export const offerModels = offerData;
export const seedReviews = reviewData;
export const bookingTimes = Array.from({ length: 21 }, (_, index) => {
  const minutes = 10 * 60 + index * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
});
export const demoDisclaimer =
  'Демонстрационный проект. Запись, контакты и предложения вымышлены; данные сохраняются только в этом браузере. Никакие платежи не выполняются.';
