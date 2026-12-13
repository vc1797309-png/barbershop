import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Star } from 'lucide-react';
import { toast } from 'sonner';
import RouteIntro from '../components/RouteIntro';
import { barberModels, seedReviews, serviceModels } from '../data/models';
import { useLocalData } from '../hooks/useLocalData';

export default function Reviews() {
  const { reviews, addReview, profile, reviewVisibility } = useLocalData();
  const [name, setName] = useState(profile.name);
  const [text, setText] = useState('');
  const [rating, setRating] = useState(5);
  const [serviceId, setServiceId] = useState('');
  const [reviewBarberSlug, setReviewBarberSlug] = useState('');
  const [barberSlug, setBarberSlug] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'rating'>('date');
  const [error, setError] = useState('');
  const visibleReviews = useMemo(
    () => [...reviews, ...seedReviews].filter((review) => reviewVisibility[review.id] !== false),
    [reviews, reviewVisibility],
  );
  const average = visibleReviews.length
    ? visibleReviews.reduce((sum, review) => sum + review.rating, 0) / visibleReviews.length
    : 0;
  const distribution = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: visibleReviews.filter((review) => review.rating === stars).length,
  }));
  const filteredReviews = useMemo(
    () => visibleReviews
      .filter((review) => barberSlug === 'all' || review.barberSlug === barberSlug)
      .sort((a, b) => sortBy === 'rating'
        ? b.rating - a.rating || Date.parse(b.createdAt ?? '') - Date.parse(a.createdAt ?? '')
        : Date.parse(b.createdAt ?? '') - Date.parse(a.createdAt ?? '')),
    [visibleReviews, barberSlug, sortBy],
  );
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) return setError('Укажите имя длиной не менее 2 символов.');
    if (text.trim().length < 12) return setError('Расскажите чуть подробнее — не менее 12 символов.');
    addReview({ name: name.trim(), text: text.trim(), rating, serviceId: serviceId || undefined, barberSlug: reviewBarberSlug || undefined });
    setText(''); setServiceId(''); setReviewBarberSlug(''); setError('');
    toast.success('Отзыв добавлен в этот браузер');
  };
  return <div className="route-page"><RouteIntro eyebrow="Слово гостям" title="Сказано не нами." copy="Отзывы из демонстрационного набора и сообщения, которые вы добавите в этом браузере." />
    <section className="reviews-overview">
      <div className="reviews-rating-card"><span className="eyebrow">Общий рейтинг · демо</span><strong>{average ? average.toFixed(1) : '—'}</strong><span className="review-stars" aria-label={`${average.toFixed(1)} из 5 звёзд`}>★★★★★</span><small>{visibleReviews.length} отзывов</small></div>
      <div className="rating-breakdown">{distribution.map(({ stars, count }) => <div className="rating-row" key={stars}><span>{stars} <Star size={12} fill="currentColor" /></span><span className="rating-track"><i style={{ width: `${visibleReviews.length ? count / visibleReviews.length * 100 : 0}%` }} /></span><small>{count}</small></div>)}</div>
    </section>
    <div className="review-filters">
      <label className="field">Мастер<select value={barberSlug} onChange={(event) => setBarberSlug(event.target.value)}><option value="all">Все мастера</option>{barberModels.map((barber) => <option value={barber.slug} key={barber.slug}>{barber.name}</option>)}</select></label>
      <label className="field">Сортировка<select value={sortBy} onChange={(event) => setSortBy(event.target.value as 'date' | 'rating')}><option value="date">Сначала новые</option><option value="rating">Сначала высокая оценка</option></select></label>
    </div>
    <section className="review-list-page" aria-label="Отзывы гостей">
      {filteredReviews.length ? filteredReviews.map((review) => {
        const barber = barberModels.find((item) => item.slug === review.barberSlug);
        const service = serviceModels.find((item) => item.id === review.serviceId);
        return <article className="review-card" key={review.id}>
          <div className="review-stars" aria-label={`${review.rating} из 5 звёзд`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div>
          <blockquote>«{review.text}»</blockquote>
          <strong>{review.name}</strong>
          <small className="review-detail-line">{review.date}{barber ? ` · ${barber.name}` : ''}{service ? ` · ${service.name}` : ''}{review.local ? ' · этот браузер' : ' · демо-отзыв'}</small>
        </article>;
      }) : <div className="empty-state">По выбранному фильтру отзывов пока нет.</div>}
    </section>
    <form className="review-form" onSubmit={submit} noValidate><p className="eyebrow">Оставить отзыв · сохраняется локально</p><h2 className="display-font" style={{ fontSize: 34, margin: '0 0 18px' }}>Ваше слово.</h2>
      <div className="field" style={{ marginBottom: 15 }}>Оценка <div className="star-picker" role="radiogroup" aria-label="Оценка от 1 до 5">{[1,2,3,4,5].map((value) => <button type="button" key={value} role="radio" aria-checked={rating === value} aria-label={`${value} из 5`} className={value <= rating ? 'active' : ''} onClick={() => setRating(value)}><Star size={23} fill="currentColor" /></button>)}</div></div>
      <div className="form-fields"><label className="field">Имя<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ваше имя" maxLength={80} /></label><label className="field">Услуга · необязательно<select value={serviceId} onChange={(e) => setServiceId(e.target.value)}><option value="">Не указывать</option>{serviceModels.map((service) => <option value={service.id} key={service.id}>{service.name}</option>)}</select></label><label className="field">Мастер · необязательно<select value={reviewBarberSlug} onChange={(e) => setReviewBarberSlug(e.target.value)}><option value="">Не указывать</option>{barberModels.map((barber) => <option value={barber.slug} key={barber.slug}>{barber.name}</option>)}</select></label><label className="field" style={{ gridColumn: '1 / -1' }}>Отзыв<textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Что запомнилось?" maxLength={1000} /></label></div>
      {error && <p className="field-error" role="alert">{error}</p>}<button className="button" type="submit" style={{ marginTop: 16 }}>Опубликовать отзыв</button><p className="local-note">Отзыв виден только в этом браузере и не отправляется на сервер.</p>
    </form>
  </div>;
}
