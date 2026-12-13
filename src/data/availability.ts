import type { Booking, BookingSlot } from './models';
import { barberModels, bookingTimes, serviceModels } from './models';
import type { BarberModel } from './barbers';

export function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string) {
  return new Date(`${dateKey}T12:00:00`);
}

export function addDays(dateKey: string, amount: number) {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

export function getDateRange(count = 14) {
  const today = toDateKey(new Date());
  return Array.from({ length: count }, (_, index) => addDays(today, index));
}

export function worksOnDate(barber: BarberModel, dateKey: string) {
  return barber.workDays.includes(parseDateKey(dateKey).getDay());
}

export function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function overlaps(startA: number, durationA: number, startB: number, durationB: number) {
  return startA < startB + durationB && startB < startA + durationA;
}

function serviceDuration(serviceId: string) {
  return serviceModels.find((service) => service.id === serviceId)?.duration ?? 60;
}

function demoAppointments(barber: BarberModel, dateKey: string) {
  const barberIndex = barberModels.findIndex((item) => item.slug === barber.slug);
  const dateNumber = Number(dateKey.slice(-2));
  const indexes = [
    (dateNumber * 3 + barberIndex * 5) % 17,
    (dateNumber * 7 + barberIndex * 11 + 4) % 19,
  ];
  const uniqueIndexes = [...new Set(indexes)];
  const durations = [60, 90];
  return uniqueIndexes.map((index, position) => ({
    time: bookingTimes[index],
    duration: durations[position % durations.length],
  }));
}

function hasConflict(
  barber: BarberModel,
  dateKey: string,
  time: string,
  duration: number,
  bookings: Booking[],
  excludeBookingId?: string,
) {
  const start = timeToMinutes(time);
  const demoConflict = demoAppointments(barber, dateKey).some((appointment) =>
    overlaps(start, duration, timeToMinutes(appointment.time), appointment.duration),
  );
  if (demoConflict) return true;

  return bookings.some((booking) => {
    if (
      booking.id === excludeBookingId ||
      booking.barberSlug !== barber.slug ||
      booking.date !== dateKey ||
      booking.status === 'cancelled'
    ) return false;
    return overlaps(start, duration, timeToMinutes(booking.time), serviceDuration(booking.serviceId));
  });
}

export function availableBarbersForSlot(
  dateKey: string,
  time: string,
  duration: number,
  requestedBarber: string,
  bookings: Booking[],
  excludeBookingId?: string,
  blockedDates: Record<string, string[]> = {},
) {
  const now = new Date();
  const today = toDateKey(now);
  if (dateKey < today || (dateKey === today && timeToMinutes(time) <= now.getHours() * 60 + now.getMinutes())) {
    return [];
  }

  return barberModels.filter((barber) => {
    if (requestedBarber !== 'any' && barber.slug !== requestedBarber) return false;
    if (!worksOnDate(barber, dateKey)) return false;
    if (blockedDates[barber.slug]?.includes(dateKey)) return false;
    return !hasConflict(barber, dateKey, time, duration, bookings, excludeBookingId);
  });
}

function bookingCount(barberSlug: string, dateKey: string, bookings: Booking[], excludeBookingId?: string) {
  return bookings.filter((booking) =>
    booking.id !== excludeBookingId &&
    booking.barberSlug === barberSlug &&
    booking.date === dateKey &&
    booking.status !== 'cancelled',
  ).length;
}

function chooseLeastBusy(barbers: BarberModel[], dateKey: string, bookings: Booking[], excludeBookingId?: string) {
  return [...barbers].sort((a, b) =>
    bookingCount(a.slug, dateKey, bookings, excludeBookingId) -
      bookingCount(b.slug, dateKey, bookings, excludeBookingId) ||
    a.name.localeCompare(b.name, 'ru'),
  )[0];
}

export function availableDatesFor(
  requestedBarber: string,
  duration: number,
  bookings: Booking[],
  excludeBookingId?: string,
  blockedDates: Record<string, string[]> = {},
) {
  return getDateRange().filter((dateKey) =>
    bookingTimes.some((time) =>
      availableBarbersForSlot(dateKey, time, duration, requestedBarber, bookings, excludeBookingId, blockedDates).length > 0,
    ),
  );
}

export function closestAvailableSlots(
  dateKey: string,
  time: string,
  duration: number,
  requestedBarber: string,
  bookings: Booking[],
  excludeBookingId?: string,
  limit = 5,
  blockedDates: Record<string, string[]> = {},
): BookingSlot[] {
  const dates = getDateRange();
  const targetIndex = dates.indexOf(dateKey);
  const targetMinute = timeToMinutes(time);
  const candidates: Array<BookingSlot & { distance: number; dayIndex: number; timeIndex: number }> = [];

  dates.forEach((candidateDate, dayIndex) => {
    bookingTimes.forEach((candidateTime, timeIndex) => {
      const available = availableBarbersForSlot(
        candidateDate,
        candidateTime,
        duration,
        requestedBarber,
        bookings,
        excludeBookingId,
        blockedDates,
      );
      const barber = chooseLeastBusy(available, candidateDate, bookings, excludeBookingId);
      if (!barber) return;
      const dayDistance = targetIndex < 0 ? dayIndex : Math.abs(dayIndex - targetIndex);
      const clockDistance = Math.abs(timeToMinutes(candidateTime) - targetMinute);
      candidates.push({
        date: candidateDate,
        time: candidateTime,
        barberSlug: barber.slug,
        barberName: barber.name,
        distance: dayDistance * 24 * 60 + clockDistance,
        dayIndex,
        timeIndex,
      });
    });
  });

  return candidates
    .sort((a, b) => a.distance - b.distance || a.dayIndex - b.dayIndex || a.timeIndex - b.timeIndex)
    .slice(0, limit)
    .map(({ date, time, barberSlug, barberName }) => ({ date, time, barberSlug, barberName }));
}

export function assignAvailableBarber(
  dateKey: string,
  time: string,
  duration: number,
  requestedBarber: string,
  bookings: Booking[],
  excludeBookingId?: string,
  blockedDates: Record<string, string[]> = {},
) {
  const available = availableBarbersForSlot(
    dateKey,
    time,
    duration,
    requestedBarber,
    bookings,
    excludeBookingId,
    blockedDates,
  );
  return chooseLeastBusy(available, dateKey, bookings, excludeBookingId);
}
