import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import RouteIntro from '../components/RouteIntro';
import { barberModels, bookingTimes, demoDisclaimer, serviceModels } from '../data/models';
import { useLocalData } from '../hooks/useLocalData';

const today = new Date().toISOString().slice(0, 10);
const afterDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
function russianPhoneValid(value: string) { return /^(\+7|7|8)?[\s(.-]*9\d{2}[\s).\-]*\d{3}[\s.-]*\d{2}[\s.-]*\d{2}$/.test(value.trim()); }
export default function Booking() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { bookings, createBooking, profile } = useLocalData();
  const [serviceId, setServiceId] = useState(params.get('service') || '');
  const [barberSlug, setBarberSlug] = useState(params.get('barber') || '');
  const [date, setDate] = useState(params.get('date') || today);
  const [time, setTime] = useState(params.get('time') || '');
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [errors, setErrors] = useState<string[]>([]);
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => afterDays(i)), []);
  const occupied = bookings.filter((b) => b.barberSlug === barberSlug && b.date === date && b.status !== 'cancelled').map((b) => b.time);
  const selectedService = serviceModels.find((item) => item.id === serviceId);
  const selectedBarber = barberModels.find((item) => item.slug === barberSlug);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: string[] = [];
    if (!serviceId) nextErrors.push('Выберите услугу.');
    if (!barberSlug) nextErrors.push('Выберите мастера.');
    if (!date || !time) nextErrors.push('Выберите день и свободное время.');
    if (time && occupied.includes(time)) nextErrors.push('Это время уже занято. Выберите другое окно.');
    if (name.trim().length < 2) nextErrors.push('Укажите имя (не менее 2 символов).');
    if (!russianPhoneValid(phone)) nextErrors.push('Введите корректный российский номер телефона.');
    setErrors(nextErrors);
    if (nextErrors.length) return;
    const appointment = createBooking({ serviceId, serviceName: selectedService!.name, barberSlug, barberName: selectedBarber!.name, date, time, name: name.trim(), phone: phone.trim() });
    navigate(`/booking/confirmed/${appointment.id}`);
  };
  return <div className="route-page">
    <RouteIntro eyebrow="Локальная демо-запись" title="Выберите своё время." copy="Запись создаётся только в этом браузере. Оплаты и передачи данных на сервер нет." />
    <form className="booking-wrap" onSubmit={submit} noValidate>
      <div className="booking-form">
        <section className="form-step"><h2><span>01</span> Услуга</h2><div className="choice-grid">{serviceModels.map((service) => <button className={`choice-card ${serviceId === service.id ? 'selected' : ''}`} type="button" key={service.id} onClick={() => setServiceId(service.id)}><img src={service.image} alt="" /><span><strong>{service.name}</strong><small>{service.duration} мин · {service.price.toLocaleString('ru-RU')} ₽</small></span></button>)}</div></section>
        <section className="form-step"><h2><span>02</span> Мастер</h2><div className="choice-grid">{barberModels.map((barber) => <button className={`choice-card ${barberSlug === barber.slug ? 'selected' : ''}`} type="button" key={barber.slug} onClick={() => { setBarberSlug(barber.slug); setTime(''); }}><img src={barber.image} alt="" /><span><strong>{barber.name}</strong><small>{barber.role}</small></span></button>)}</div></section>
        <section className="form-step"><h2><span>03</span> День и время</h2><label className="field" style={{ maxWidth: 250 }}>Дата визита<select value={date} onChange={(event) => { setDate(event.target.value); setTime(''); }}>{days.map((day) => <option key={day} value={day}>{new Date(`${day}T12:00:00`).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</option>)}</select></label><div className="slots">{bookingTimes.map((slot) => <button key={slot} type="button" className={`slot-chip ${time === slot ? 'selected' : ''}`} disabled={!barberSlug || occupied.includes(slot)} onClick={() => setTime(slot)} aria-pressed={time === slot}>{slot}{occupied.includes(slot) ? ' · занято' : ''}</button>)}</div></section>
        <section className="form-step"><h2><span>04</span> Ваши данные</h2><div className="form-fields"><label className="field">Имя<input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Как к вам обращаться" /></label><label className="field">Телефон<input value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" inputMode="tel" placeholder="+7 900 000-00-00" /></label></div></section>
        {errors.length > 0 && <div className="empty-state" role="alert">{errors.map((error) => <div key={error}>{error}</div>)}</div>}
        <button className="button" type="submit">Подтвердить запись <Check size={16} /></button>
      </div>
      <aside className="booking-summary"><div className="note-panel"><p className="eyebrow">Ваш визит</p><h2>{selectedService?.name ?? 'Услуга не выбрана'}</h2><p>{selectedBarber?.name ?? 'Выберите мастера'}<br />{date && new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })} {time && `· ${time}`}</p>{selectedService && <p><strong>{selectedService.price.toLocaleString('ru-RU')} ₽</strong> · {selectedService.duration} минут</p>}<Link className="mini-link" to="/services">Посмотреть прайс <ArrowRight size={13} /></Link></div><p className="local-note">{demoDisclaimer}</p></aside>
    </form>
  </div>;
}
