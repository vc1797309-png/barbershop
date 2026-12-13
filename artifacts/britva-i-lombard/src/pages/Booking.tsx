import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, Scissors } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import RouteIntro from '../components/RouteIntro';
import { assignAvailableBarber, availableBarbersForSlot, availableDatesFor, getDateRange, parseDateKey } from '../data/availability';
import { barberModels, bookingTimes, demoDisclaimer, serviceModels } from '../data/models';
import { useLocalData } from '../hooks/useLocalData';

const dateLabel = (value: string, options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  parseDateKey(value).toLocaleDateString('ru-RU', options);

function formatRussianPhone(value: string) {
  if (!value.trim()) return '';
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('7') || digits.startsWith('8')) digits = digits.slice(1);
  digits = digits.slice(0, 10);
  const first = digits.slice(0, 3);
  const second = digits.slice(3, 6);
  const third = digits.slice(6, 8);
  const fourth = digits.slice(8, 10);
  return `+7${first ? ` (${first}` : ''}${first.length === 3 ? ')' : ''}${second ? ` ${second}` : ''}${third ? `-${third}` : ''}${fourth ? `-${fourth}` : ''}`;
}

function russianPhoneValid(value: string) {
  const digits = value.replace(/\D/g, '').slice(-10);
  return digits.length === 10 && digits.startsWith('9');
}

const weekDays = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export default function Booking() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { bookings, createBooking, rescheduleBooking, profile, servicePrices, barberBlockedDates } = useLocalData();
  const rescheduleId = params.get('reschedule') || '';
  const existingBooking = bookings.find((booking) => booking.id === rescheduleId);
  const [step, setStep] = useState(1);
  const [serviceId, setServiceId] = useState(params.get('service') || existingBooking?.serviceId || '');
  const [barberSlug, setBarberSlug] = useState(params.get('barber') || existingBooking?.barberSlug || 'any');
  const [date, setDate] = useState(params.get('date') || existingBooking?.date || getDateRange(1)[0]);
  const [time, setTime] = useState(params.get('time') || existingBooking?.time || '');
  const [name, setName] = useState(existingBooking?.name || profile.name);
  const [phone, setPhone] = useState(existingBooking?.phone || profile.phone);
  const [comment, setComment] = useState(existingBooking?.comment || '');
  const [consent, setConsent] = useState(existingBooking?.consent ?? false);
  const [error, setError] = useState('');
  const [conflict, setConflict] = useState<{ message: string; alternatives: Array<{ date: string; time: string; barberSlug: string; barberName: string }> } | null>(null);
  const selectedService = serviceModels.find((item) => item.id === serviceId);
  const selectedPrice = selectedService ? servicePrices[selectedService.id] ?? selectedService.price : 0;
  const selectedBarber = barberModels.find((item) => item.slug === barberSlug);
  const dateOptions = useMemo(
    () => availableDatesFor(barberSlug, selectedService?.duration ?? 60, bookings, rescheduleId || undefined, barberBlockedDates),
    [barberSlug, selectedService?.duration, bookings, rescheduleId, barberBlockedDates],
  );
  const effectiveDate = dateOptions.includes(date) ? date : dateOptions[0] ?? date;
  const slotOptions = useMemo(
    () => bookingTimes.map((slot) => ({
      time: slot,
      barbers: availableBarbersForSlot(
        effectiveDate,
        slot,
        selectedService?.duration ?? 60,
        barberSlug,
        bookings,
        rescheduleId || undefined,
        barberBlockedDates,
      ),
    })),
    [effectiveDate, selectedService?.duration, barberSlug, bookings, rescheduleId, barberBlockedDates],
  );
  const assignedBarber = time ? assignAvailableBarber(
    effectiveDate,
    time,
    selectedService?.duration ?? 60,
    barberSlug,
    bookings,
    rescheduleId || undefined,
    barberBlockedDates,
  ) : undefined;

  useEffect(() => {
    if (dateOptions.length && !dateOptions.includes(date)) {
      setDate(dateOptions[0]);
      setTime('');
    }
  }, [dateOptions, date]);

  const continueToNext = () => {
    setError('');
    if (step === 1 && !selectedService) return setError('Выберите услугу, чтобы продолжить.');
    if (step === 2 && !barberSlug) return setError('Выберите мастера или первую свободную запись.');
    if (step === 3 && !slotOptions.some((slot) => slot.time === time && slot.barbers.length > 0)) {
      return setError('Выберите свободные дату и время.');
    }
    setStep((current) => Math.min(4, current + 1));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (step < 4) return continueToNext();
    if (!selectedService) return setError('Выберите услугу.');
    if (!assignedBarber) return setError('Это время уже недоступно. Выберите другое окно.');
    if (!time || !dateOptions.includes(effectiveDate)) return setError('Выберите дату и время.');
    if (name.trim().length < 2) return setError('Укажите имя длиной не менее 2 символов.');
    if (!russianPhoneValid(phone)) return setError('Введите российский мобильный номер в формате +7.');
    if (!consent) return setError('Нужно согласиться на обработку данных для демонстрационной записи.');

    const draft = {
      serviceId,
      barberSlug,
      date: effectiveDate,
      time,
      name: name.trim(),
      phone: formatRussianPhone(phone),
      comment: comment.trim(),
      consent,
    };
    const result = rescheduleId
      ? rescheduleBooking(rescheduleId, draft)
      : createBooking(draft);
    if (result.ok) {
      toast.success(rescheduleId ? 'Время записи изменено' : 'Запись сохранена');
      navigate(`/booking/confirmed/${result.booking.id}${rescheduleId ? '?updated=1' : ''}`);
      return;
    }
    toast.error(result.message);
    setConflict({ message: result.message, alternatives: result.alternatives });
    setStep(3);
  };

  const chooseAlternative = (alternative: { date: string; time: string; barberSlug: string }) => {
    setDate(alternative.date);
    setTime(alternative.time);
    setBarberSlug(alternative.barberSlug);
    setConflict(null);
    setError('');
    setStep(4);
  };

  return <div className="route-page">
    <RouteIntro eyebrow={rescheduleId ? 'Перенос визита · локально' : 'Онлайн-запись · демо'} title={rescheduleId ? 'Выберите новое время.' : 'Выберите своё время.'} copy="Запись сохраняется только в этом браузере. Она не отправляется мастерам, оплаты и передачи данных на сервер нет." />
    <form className="booking-wrap booking-wizard" onSubmit={submit} noValidate>
      <div className="booking-form">
        <nav className="wizard-progress" aria-label="Шаги записи">
          {['Услуга', 'Мастер', 'Дата и время', 'Контакты'].map((label, index) => (
            <button key={label} type="button" className={step === index + 1 ? 'active' : step > index + 1 ? 'complete' : ''} onClick={() => index + 1 < step && setStep(index + 1)} disabled={index + 1 > step}>
              <span>{step > index + 1 ? <Check size={13} /> : `0${index + 1}`}</span>{label}
            </button>
          ))}
        </nav>

        {step === 1 && <section className="form-step wizard-step">
          <p className="eyebrow">Шаг 01 · услуга</p><h2>Что будем делать?</h2>
          {['Стрижки', 'Уход и бритьё', 'Комплексы'].map((category) => (
            <div className="service-category-group" key={category}>
              <h3>{category}</h3>
              <div className="booking-service-grid">{serviceModels.filter((service) => service.category === category).map((service) => (
                <button className={`booking-service-card ${serviceId === service.id ? 'selected' : ''}`} type="button" key={service.id} onClick={() => { setServiceId(service.id); setTime(''); setError(''); }}>
                  <img src={service.image} alt="" loading="lazy" />
                  <span className="booking-service-copy"><strong>{service.name}</strong><small>{service.detail}</small><span className="service-choice-meta"><span><Clock3 size={12} /> {service.duration} мин</span><b>{(servicePrices[service.id] ?? service.price).toLocaleString('ru-RU')} ₽</b></span></span>
                </button>
              ))}</div>
            </div>
          ))}
        </section>}

        {step === 2 && <section className="form-step wizard-step">
          <p className="eyebrow">Шаг 02 · мастер</p><h2>К кому записаться?</h2>
          <div className="booking-barber-grid">
            <button className={`booking-barber-card booking-any ${barberSlug === 'any' ? 'selected' : ''}`} type="button" onClick={() => { setBarberSlug('any'); setTime(''); setError(''); }}>
              <span className="any-master-mark"><Scissors size={22} /></span><strong>Любой мастер</strong><small>Подберём свободного специалиста на выбранный день.</small>
            </button>
            {barberModels.map((barber) => (
              <button className={`booking-barber-card ${barberSlug === barber.slug ? 'selected' : ''}`} type="button" key={barber.slug} onClick={() => { setBarberSlug(barber.slug); setTime(''); setError(''); }}>
                <img src={barber.image} alt="" loading="lazy" /><strong>{barber.name}</strong><small>{barber.role} · {barber.experience} лет</small><small>Работает: {barber.workDays.map((day) => weekDays[day]).join(' · ')}</small>
              </button>
            ))}
          </div>
        </section>}

        {step === 3 && <section className="form-step wizard-step">
          <p className="eyebrow">Шаг 03 · 14 дней вперёд</p><h2>Когда вам удобно?</h2>
          <div className="calendar-grid" role="group" aria-label="Выберите рабочий день">
            {dateOptions.map((day) => (
              <button className={`calendar-day ${effectiveDate === day ? 'selected' : ''}`} type="button" key={day} onClick={() => { setDate(day); setTime(''); setConflict(null); }}>
                <span>{dateLabel(day, { weekday: 'short' })}</span><strong>{parseDateKey(day).getDate()}</strong><small>{dateLabel(day, { month: 'short' })}</small>
              </button>
            ))}
          </div>
          {!dateOptions.length && <div className="empty-state"><h2>Свободных дат пока нет</h2><p>В ближайшие 14 дней нет подходящего окна для выбранной услуги.</p></div>}
          {!!dateOptions.length && <>
            <p className="selected-date-label"><CalendarDays size={14} /> {dateLabel(effectiveDate, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <div className="time-slot-grid" aria-label="Доступное время">
              {slotOptions.map((slot) => {
                const busy = slot.barbers.length === 0;
                return <button key={slot.time} type="button" className={`time-slot ${time === slot.time ? 'selected' : ''}`} disabled={busy} aria-pressed={time === slot.time} onClick={() => { setTime(slot.time); setConflict(null); }}>
                  <strong>{slot.time}</strong><small>{busy ? 'занято' : barberSlug === 'any' ? `${slot.barbers.length} маст.` : 'свободно'}</small>
                </button>;
              })}
            </div>
          </>}
          {conflict && <div className="conflict-panel" role="alert"><h3>Окно уже заняли</h3><p>{conflict.message}</p>{conflict.alternatives.length ? <div className="conflict-options">{conflict.alternatives.map((alternative) => <button type="button" key={`${alternative.date}-${alternative.time}-${alternative.barberSlug}`} onClick={() => chooseAlternative(alternative)}>{dateLabel(alternative.date)} · {alternative.time}<small>{alternative.barberName}</small></button>)}</div> : <p>Свободных вариантов на ближайшие 14 дней не осталось. Попробуйте выбрать другого мастера или услугу.</p>}</div>}
        </section>}

        {step === 4 && <section className="form-step wizard-step">
          <p className="eyebrow">Шаг 04 · контакты</p><h2>Как с вами связаться?</h2>
          <div className="form-fields"><label className="field">Имя<input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Как к вам обращаться" maxLength={80} /></label><label className="field">Телефон<input value={phone} onChange={(event) => setPhone(formatRussianPhone(event.target.value))} autoComplete="tel" inputMode="tel" placeholder="+7 (900) 000-00-00" maxLength={18} /></label></div>
          <label className="field booking-comment-field">Комментарий мастеру<textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Пожелания к форме, длине или процедуре" maxLength={300} /><small>{comment.length}/300</small></label>
          <label className="consent-check"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>Согласен на обработку имени и телефона для сохранения демонстрационной записи. Данные остаются в этом браузере.</span></label>
          {existingBooking && <p className="local-note">После переноса старая дата и время будут заменены. Номер записи сохранится.</p>}
        </section>}

        {error && <div className="empty-state booking-error" role="alert">{error}</div>}
        <div className="wizard-actions">
          {step > 1 && <button className="button button-quiet" type="button" onClick={() => { setError(''); setConflict(null); setStep((current) => current - 1); }}><ArrowLeft size={15} /> Назад</button>}
          {step < 4 ? <button className="button" type="submit">Продолжить <ArrowRight size={15} /></button> : <button className="button" type="submit">{rescheduleId ? 'Сохранить новое время' : 'Подтвердить запись'} <Check size={16} /></button>}
        </div>
      </div>

      <aside className="booking-summary"><div className="note-panel"><p className="eyebrow">Ваш визит</p><h2>{selectedService?.name ?? 'Услуга не выбрана'}</h2><p>{selectedBarber?.name ?? (barberSlug === 'any' ? 'Любой свободный мастер' : 'Выберите мастера')}<br />{dateOptions.length ? dateLabel(effectiveDate, { day: 'numeric', month: 'long' }) : ''} {time && `· ${time}`}</p>{assignedBarber && barberSlug === 'any' && <p>Ваш мастер: <strong>{assignedBarber.name}</strong></p>}{selectedService && <p><strong>{selectedPrice.toLocaleString('ru-RU')} ₽</strong> · {selectedService.duration} минут</p>}<Link className="mini-link" to="/services">Посмотреть прайс <ArrowRight size={13} /></Link></div><p className="local-note">{demoDisclaimer}</p></aside>
    </form>
  </div>;
}
