import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import RouteIntro from '../components/RouteIntro';
import { useLocalData } from '../hooks/useLocalData';

const isUpcoming = (date: string, time: string) => new Date(`${date}T${time}:00`) >= new Date();
export default function Account() {
  const { profile, saveProfile, bookings, reviews, cancelBooking } = useLocalData();
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [email, setEmail] = useState(profile.email);
  const [saved, setSaved] = useState(false);
  const mine = bookings;
  const save = (event: FormEvent) => { event.preventDefault(); saveProfile({ name: name.trim(), phone: phone.trim(), email: email.trim() }); setSaved(true); toast.success('Профиль сохранён на этом устройстве'); };
  return <div className="route-page"><RouteIntro eyebrow="Гостевой кабинет · локально" title="Ваше место." copy="Небольшой список визитов и отзывов, сохранённый в текущем браузере." />
    <div className="local-note" style={{ margin: '-18px 0 35px' }}>Это не защищённая серверная авторизация. Любой человек с доступом к этому устройству может увидеть или изменить эти данные.</div>
    <div className="account-columns"><section className="account-card"><h2>Профиль гостя</h2><form onSubmit={save} className="booking-form"><label className="field">Имя<input value={name} onChange={(e) => setName(e.target.value)} /></label><label className="field">Телефон<input inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></label><label className="field">Электронная почта<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label><button className="button" type="submit">Сохранить профиль</button>{saved && <span role="status" style={{ color: 'var(--gold)', fontSize: 11 }}>Профиль сохранён на устройстве.</span>}</form></section>
       <section className="account-card"><h2>Мои записи</h2>{mine.length ? mine.map((booking) => <article className="record-row" key={booking.id}><div><strong>{booking.serviceName} · {booking.number}</strong><span>{booking.barberName} · {new Date(`${booking.date}T12:00:00`).toLocaleDateString('ru-RU')} · {booking.time}</span><small>Статус: {booking.status === 'confirmed' ? 'подтверждена' : booking.status === 'cancelled' ? 'отменена' : 'завершена'} · {booking.servicePrice.toLocaleString('ru-RU')} ₽{booking.comment ? ` · Комментарий: ${booking.comment}` : ''}</small>{booking.status === 'confirmed' && isUpcoming(booking.date, booking.time) && <div className="record-actions"><Link className="mini-link" to={`/booking?reschedule=${encodeURIComponent(booking.id)}`}>Перенести</Link><button className="button-danger" type="button" onClick={() => { if (window.confirm('Отменить эту локальную демо-запись?')) { cancelBooking(booking.id); toast.success('Запись отменена'); } }}>Отменить</button></div>}</div></article>) : <div className="empty-state"><h2>Пока без записей</h2><p>Выберите услугу и удобное время — демо-запись появится здесь.</p><Link className="mini-link" to="/booking">Перейти к записи</Link></div>}
      <h2 style={{ marginTop: 35 }}>Мои отзывы</h2>{reviews.length ? reviews.map((review) => <article className="record-row" key={review.id}><div><strong>{'★'.repeat(review.rating)} · {review.name}</strong><span>{review.text}</span><small>{review.date}</small></div></article>) : <div className="empty-state">Отзывов, созданных в этом браузере, пока нет.</div>}</section>
    </div>
  </div>;
}
