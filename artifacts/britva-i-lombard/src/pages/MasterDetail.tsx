import { ArrowRight, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import RouteIntro from '../components/RouteIntro';
import { availableBarbersForSlot, availableDatesFor, parseDateKey } from '../data/availability';
import { barberModels, bookingTimes, seedReviews, serviceModels } from '../data/models';
import { useLocalData } from '../hooks/useLocalData';

export default function MasterDetail() {
  const { slug } = useParams();
  const barber = barberModels.find((item) => item.slug === slug);
  const { bookings, reviews, servicePrices, barberBlockedDates, reviewVisibility } = useLocalData();
  if (!barber) return <div className="route-page"><RouteIntro eyebrow="Команда" title="Мастер не найден." copy="Похоже, этой страницы нет в нашей мастерской." /><Link className="button" to="/masters">К команде <ArrowRight size={15} /></Link></div>;
  const days = availableDatesFor(barber.slug, 60, bookings, undefined, barberBlockedDates).slice(0, 5);
  const barberReviews = [...reviews, ...seedReviews]
    .filter((review) => reviewVisibility[review.id] !== false && review.barberSlug === barber.slug)
    .sort((a, b) => Date.parse(b.createdAt ?? '') - Date.parse(a.createdAt ?? ''));
  return <div className="route-page">
    <div className="detail-hero">
      <img className="detail-portrait" src={barber.image} alt={`Портрет мастера ${barber.name}`} />
      <div className="detail-copy"><p className="eyebrow">{barber.role}</p><h1>{barber.name}</h1><div className="gold-rule" /><div className="detail-stats"><span>{barber.experience} лет опыта</span><span><Star size={13} fill="currentColor" /> {barber.rating} · {barber.reviewCount} отзывов</span></div><p>{barber.bio}</p><p><strong>Специализация:</strong> {barber.specialty}.</p><p><strong>График:</strong> {barber.workDays.map((day) => ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'][day]).join(' · ')}.</p><p className="eyebrow" style={{ marginTop: 35 }}>Ближайшие свободные окна</p>
        {days.map((day) => {
          const dateLabel = parseDateKey(day).toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' });
          const available = bookingTimes.filter((time) =>
            availableBarbersForSlot(day, time, 60, barber.slug, bookings, undefined, barberBlockedDates).length > 0,
          );
          return <div key={day} style={{ marginTop: 16 }}><span style={{ color: 'rgba(233,225,211,.6)', fontSize: 10, textTransform: 'capitalize' }}>{dateLabel}</span><div className="slots">{available.length ? available.slice(0, 4).map((time) => <Link className="slot-chip" key={time} to={`/booking?barber=${barber.slug}&service=mens-haircut&date=${day}&time=${time}`}>{time}</Link>) : <span style={{ color: 'rgba(233,225,211,.45)', fontSize: 10 }}>Нет свободных окон</span>}</div></div>;
        })}
      </div>
    </div>
    <section style={{ marginTop: 70 }}><p className="eyebrow">Портфолио мастера</p><div className="gallery-route-grid">{barber.works.map((image, i) => <div className="gallery-route-item" key={`${image}-${i}`}><img src={image} alt={`Работа мастера ${barber.name}, пример ${i + 1}`} loading="lazy" /><span>Работа {String(i + 1).padStart(2, '0')}</span></div>)}</div></section>
    <section className="master-service-section"><p className="eyebrow">Услуги мастера</p><div className="master-service-list">{serviceModels.map((service) => <article key={service.id}><div><strong>{service.name}</strong><span>{service.duration} минут · {service.category}</span></div><b>{(servicePrices[service.id] ?? service.price).toLocaleString('ru-RU')} ₽</b><Link className="mini-link" to={`/booking?barber=${barber.slug}&service=${service.id}`}>Записаться <ArrowRight size={13} /></Link></article>)}</div></section>
    <section className="master-reviews-section"><p className="eyebrow">Отзывы · {barber.rating} из 5</p>{barberReviews.map((review) => <article className="review-card" key={review.id}><div className="review-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div><blockquote>«{review.text}»</blockquote><strong>{review.name}</strong> <small>· {review.date}</small></article>)}</section>
  </div>;
}
