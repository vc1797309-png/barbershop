import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowDown, ArrowUp, LockKeyhole, LogOut, Save } from 'lucide-react';
import { toast } from 'sonner';
import RouteIntro from '../components/RouteIntro';
import { addDays, parseDateKey, toDateKey } from '../data/availability';
import { barberModels, seedReviews, serviceModels } from '../data/models';
import type { BookingStatus } from '../data/models';
import { useLocalData } from '../hooks/useLocalData';

const sessionKey = 'britva-demo-admin-session';

function localDay(value: string) {
  return parseDateKey(value);
}

export default function Admin() {
  const {
    bookings,
    reviews,
    updateBookingStatus,
    servicePrices,
    updateServicePrice,
    barberBlockedDates,
    blockBarberDates,
    unblockBarberDate,
    reviewVisibility,
    setReviewVisibility,
  } = useLocalData();
  const [authenticated, setAuthenticated] = useState(() => {
    try { return localStorage.getItem(sessionKey) === 'open'; } catch { return false; }
  });
  const [password, setPassword] = useState('');
  const [barberFilter, setBarberFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [vacationBarber, setVacationBarber] = useState(barberModels[0]?.slug ?? '');
  const [vacationFrom, setVacationFrom] = useState(() => toDateKey(new Date()));
  const [vacationTo, setVacationTo] = useState(() => addDays(toDateKey(new Date()), 1));
  const today = toDateKey(new Date());
  const weekEnd = addDays(today, 6);
  const weekBookings = bookings.filter((booking) => booking.date >= today && booking.date <= weekEnd && booking.status !== 'cancelled');
  const todayBookings = weekBookings.filter((booking) => booking.date === today);
  const revenue = weekBookings
    .filter((booking) => booking.status === 'confirmed' || booking.status === 'completed')
    .reduce((sum, booking) => sum + booking.servicePrice, 0);
  const topServices = useMemo(() => {
    const counts = new Map<string, number>();
    weekBookings.forEach((booking) => counts.set(booking.serviceName, (counts.get(booking.serviceName) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  }, [weekBookings]);
  const filteredBookings = bookings
    .filter((booking) => barberFilter === 'all' || booking.barberSlug === barberFilter)
    .filter((booking) => statusFilter === 'all' || booking.status === statusFilter)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  const allReviews = [...reviews, ...seedReviews].sort((a, b) => Date.parse(b.createdAt ?? '') - Date.parse(a.createdAt ?? ''));

  const login = (event: FormEvent) => {
    event.preventDefault();
    if (password !== 'barbershop') {
      toast.error('Пароль не подошёл');
      return;
    }
    try { localStorage.setItem(sessionKey, 'open'); } catch { /* The demo session can still remain active for this tab. */ }
    setAuthenticated(true);
    setPassword('');
    toast.success('Открыта демонстрационная панель');
  };

  const logout = () => {
    try { localStorage.removeItem(sessionKey); } catch { /* Ignore unavailable browser storage. */ }
    setAuthenticated(false);
    toast.success('Вы вышли из панели');
  };

  const savePrice = (serviceId: string, fallback: number) => {
    const value = Number(priceDrafts[serviceId] ?? servicePrices[serviceId] ?? fallback);
    if (!Number.isFinite(value) || value < 1) {
      toast.error('Введите цену больше нуля');
      return;
    }
    updateServicePrice(serviceId, value);
    setPriceDrafts((current) => ({ ...current, [serviceId]: String(Math.round(value)) }));
    toast.success('Цена услуги обновлена');
  };

  const saveVacation = (event: FormEvent) => {
    event.preventDefault();
    const from = localDay(vacationFrom);
    const to = localDay(vacationTo);
    if (!vacationBarber || !vacationFrom || !vacationTo || from > to) {
      toast.error('Проверьте мастера и даты отсутствия');
      return;
    }
    const days: string[] = [];
    const cursor = new Date(from);
    while (cursor <= to && days.length <= 90) {
      days.push(toDateKey(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    if (days.length > 90) {
      toast.error('Период блокировки ограничен 90 днями');
      return;
    }
    blockBarberDates(vacationBarber, days);
    toast.success(`Заблокировано дат: ${days.length}`);
  };

  if (!authenticated) {
    return <div className="route-page admin-login-page">
      <RouteIntro eyebrow="Демонстрационная панель" title="Вход для администратора." copy="Это локальный экран-мок. Пароль находится в клиентском коде и не защищает реальные записи." />
      <form className="admin-login-card" onSubmit={login}>
        <LockKeyhole size={24} />
        <label className="field">Пароль<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Введите демо-пароль" /></label>
        <button className="button" type="submit">Войти в демо-панель</button>
        <p className="local-note">Демо-пароль: <code>barbershop</code>. Не используйте этот вход для реального бизнеса.</p>
      </form>
    </div>;
  }

  return <div className="route-page">
    <RouteIntro eyebrow="Администрирование · локально" title="Панель управления." copy="Данные доступны только в localStorage этого браузера. Изменения здесь не синхронизируются с реальным салоном." />
    <div className="admin-toolbar"><span className="admin-label">Не защищена · только демо</span><button className="button button-quiet" type="button" onClick={logout}><LogOut size={14} /> Выйти</button></div>

    <div className="admin-dashboard">
      <section className="admin-stat-grid" aria-label="Сводка за неделю">
        <article className="admin-stat"><span>Записи сегодня</span><strong>{todayBookings.length}</strong><small>{today}</small></article>
        <article className="admin-stat"><span>Записи за 7 дней</span><strong>{weekBookings.length}</strong><small>{today} — {weekEnd}</small></article>
        <article className="admin-stat"><span>Сумма записей · 7 дней</span><strong>{revenue.toLocaleString('ru-RU')} ₽</strong><small>Не фактическая выручка</small></article>
        <article className="admin-stat"><span>Всего записей</span><strong>{bookings.length}</strong><small>В этом браузере</small></article>
      </section>
      <section className="admin-card">
        <h2>Популярные услуги за неделю</h2>
        {topServices.length ? <ol className="admin-top-services">{topServices.map(([service, count]) => <li key={service}><span>{service}</span><strong>{count}</strong></li>)}</ol> : <p className="empty-state">Записей за эту неделю пока нет.</p>}
      </section>
    </div>

    <div className="admin-stack">
      <section className="admin-card">
        <div className="admin-section-heading"><div><p className="eyebrow">Записи</p><h2>Журнал визитов</h2></div><div className="admin-filters">
          <label className="field">Мастер<select value={barberFilter} onChange={(event) => setBarberFilter(event.target.value)}><option value="all">Все мастера</option>{barberModels.map((barber) => <option key={barber.slug} value={barber.slug}>{barber.name}</option>)}</select></label>
          <label className="field">Статус<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">Все статусы</option><option value="confirmed">Подтверждена</option><option value="cancelled">Отменена</option><option value="completed">Завершена</option></select></label>
        </div></div>
        {filteredBookings.length ? <div className="table-wrap"><table className="admin-table"><thead><tr><th>Номер / гость</th><th>Визит</th><th>Мастер</th><th>Статус</th><th>Действия</th></tr></thead><tbody>{filteredBookings.map((booking) => <tr key={booking.id}>
          <td>{booking.number}<br />{booking.name} · {booking.phone}</td>
          <td>{booking.date} · {booking.time}<br />{booking.serviceName} · {booking.servicePrice.toLocaleString('ru-RU')} ₽</td>
          <td>{booking.barberName}</td>
          <td><span className={`booking-status status-${booking.status}`}>{booking.status === 'confirmed' ? 'Подтверждена' : booking.status === 'cancelled' ? 'Отменена' : 'Завершена'}</span></td>
          <td><div className="admin-row-actions">{booking.status !== 'confirmed' && <button type="button" className="mini-link" onClick={() => { updateBookingStatus(booking.id, 'confirmed'); toast.success('Запись подтверждена'); }}><ArrowUp size={13} /> Подтвердить</button>}{booking.status !== 'cancelled' && <button type="button" className="mini-link danger-link" onClick={() => { updateBookingStatus(booking.id, 'cancelled'); toast.success('Запись отменена'); }}><ArrowDown size={13} /> Отменить</button>}</div></td>
        </tr>)}</tbody></table></div> : <div className="empty-state">Для выбранных фильтров записей нет.</div>}
      </section>

      <section className="admin-card">
        <p className="eyebrow">Прайс-лист</p><h2>Управление услугами</h2>
        <div className="admin-service-list">{serviceModels.map((service) => <form className="admin-service-row" key={service.id} onSubmit={(event) => { event.preventDefault(); savePrice(service.id, service.price); }}>
          <div><strong>{service.name}</strong><small>{service.category} · {service.duration} минут</small></div>
          <label className="admin-price-input"><span>₽</span><input type="number" min="50" step="50" aria-label={`Цена услуги ${service.name}`} value={priceDrafts[service.id] ?? String(servicePrices[service.id] ?? service.price)} onChange={(event) => setPriceDrafts((current) => ({ ...current, [service.id]: event.target.value }))} /></label>
          <button className="button button-small" type="submit"><Save size={13} /> Сохранить</button>
        </form>)}</div>
      </section>

      <section className="admin-card">
        <p className="eyebrow">График команды</p><h2>Отпуск и недоступные даты</h2>
        <form className="vacation-form" onSubmit={saveVacation}>
          <label className="field">Мастер<select value={vacationBarber} onChange={(event) => setVacationBarber(event.target.value)}>{barberModels.map((barber) => <option key={barber.slug} value={barber.slug}>{barber.name}</option>)}</select></label>
          <label className="field">С даты<input type="date" value={vacationFrom} onChange={(event) => setVacationFrom(event.target.value)} /></label>
          <label className="field">По дату<input type="date" min={vacationFrom} value={vacationTo} onChange={(event) => setVacationTo(event.target.value)} /></label>
          <button className="button" type="submit">Заблокировать даты</button>
        </form>
        <div className="blocked-days-list">{barberModels.map((barber) => {
          const dates = barberBlockedDates[barber.slug] ?? [];
          return <div className="blocked-days-row" key={barber.slug}><strong>{barber.name}</strong><div>{dates.length ? dates.map((date) => <button type="button" className="blocked-date-chip" key={date} onClick={() => { unblockBarberDate(barber.slug, date); toast.success(`Снята блокировка: ${date}`); }}>{date} ×</button>) : <small>Нет заблокированных дат</small>}</div></div>;
        })}</div>
      </section>

      <section className="admin-card">
        <p className="eyebrow">Модерация</p><h2>Отзывы · {allReviews.length}</h2>
        {allReviews.map((review) => {
          const visible = reviewVisibility[review.id] !== false;
          return <article className="record-row admin-review-row" key={review.id}><div><strong>{review.name} · {'★'.repeat(review.rating)}</strong><span>{review.text}</span><small>{review.date} · {review.local ? 'отзыв браузера' : 'демо-отзыв'} · {visible ? 'виден' : 'скрыт'}</small></div><button type="button" className={visible ? 'button-danger' : 'button button-small'} onClick={() => { setReviewVisibility(review.id, !visible); toast.success(visible ? 'Отзыв скрыт' : 'Отзыв одобрен'); }}>{visible ? 'Скрыть' : 'Одобрить'}</button></article>;
        })}
      </section>
    </div>
  </div>;
}
