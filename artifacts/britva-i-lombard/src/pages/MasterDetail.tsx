import { ArrowRight, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import RouteIntro from '../components/RouteIntro';
import { barberModels, bookingTimes } from '../data/models';
import { useLocalData } from '../hooks/useLocalData';

export default function MasterDetail() {
  const { slug } = useParams();
  const barber = barberModels.find((item) => item.slug === slug);
  const { bookings } = useLocalData();
  if (!barber) return <div className="route-page"><RouteIntro eyebrow="Команда" title="Мастер не найден." copy="Похоже, этой страницы нет в нашей мастерской." /><Link className="button" to="/masters">К команде <ArrowRight size={15} /></Link></div>;
  const days = Array.from({ length: 5 }, (_, index) => { const date = new Date(); date.setDate(date.getDate() + index); return date.toISOString().slice(0, 10); });
  const dateLabel = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' });
  return <div className="route-page">
    <div className="detail-hero">
      <img className="detail-portrait" src={barber.image} alt={`Портрет мастера ${barber.name}`} />
      <div className="detail-copy"><p className="eyebrow">{barber.role}</p><h1>{barber.name}</h1><div className="gold-rule" /><div className="detail-stats"><span>{barber.experience} лет опыта</span><span><Star size={13} fill="currentColor" /> {barber.rating} рейтинг</span></div><p>{barber.bio}</p><p><strong>Специализация:</strong> {barber.specialty}.</p><p className="eyebrow" style={{ marginTop: 35 }}>Ближайшие свободные окна · демо</p>
        {days.map((day) => {
          const available = bookingTimes.filter((time) => !bookings.some((booking) => booking.barberSlug === barber.slug && booking.date === day && booking.time === time && booking.status !== 'cancelled'));
          return <div key={day} style={{ marginTop: 16 }}><span style={{ color: 'rgba(233,225,211,.6)', fontSize: 10, textTransform: 'capitalize' }}>{dateLabel(day)}</span><div className="slots">{available.length ? available.slice(0, 4).map((time) => <Link className="slot-chip" key={time} to={`/booking?barber=${barber.slug}&date=${day}&time=${time}`}>{time}</Link>) : <span style={{ color: 'rgba(233,225,211,.45)', fontSize: 10 }}>Нет свободных окон</span>}</div></div>;
        })}
      </div>
    </div>
    <section style={{ marginTop: 70 }}><p className="eyebrow">Портфолио мастера</p><div className="gallery-route-grid">{barber.works.map((image, i) => <div className="gallery-route-item" key={`${image}-${i}`}><img src={image} alt={`Работа мастера ${barber.name}, пример ${i + 1}`} loading="lazy" /><span>Работа {String(i + 1).padStart(2, '0')}</span></div>)}</div></section>
  </div>;
}
