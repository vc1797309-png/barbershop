import { Check } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import RouteIntro from '../components/RouteIntro';
import { useLocalData } from '../hooks/useLocalData';

export default function BookingConfirmed() {
  const { id } = useParams();
  const { bookings } = useLocalData();
  const booking = bookings.find((item) => item.id === id);
  if (!booking) return <div className="route-page"><RouteIntro eyebrow="Запись не найдена" title="Пока пусто." copy="Подтверждение хранится в локальных данных этого браузера. Возможно, запись была удалена или открыт другой браузер." /><Link className="button" to="/booking">Создать запись</Link></div>;
  return <div className="route-page"><div className="note-panel" style={{ maxWidth: 700, margin: '0 auto' }}><div className="confirmation-mark"><Check /></div><p className="eyebrow">Запись создана · локальная демо</p><h1 style={{ font: "600 clamp(48px,7vw,78px)/.95 'Oswald',sans-serif", margin: '10px 0 20px' }}>До встречи.</h1><p className="confirm-number">{booking.number}</p><div className="gold-rule" style={{ width: 90, margin: '22px 0' }} /><p><strong>{booking.serviceName}</strong><br />{booking.barberName}<br />{new Date(`${booking.date}T12:00:00`).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })} · {booking.time}</p><p style={{ fontSize: 11 }}>Номер подтверждения сохранён на этом устройстве. Реального сообщения или уведомления не отправляли.</p><Link className="button" to="/account" style={{ marginTop: 16 }}>Мои записи</Link></div></div>;
}
