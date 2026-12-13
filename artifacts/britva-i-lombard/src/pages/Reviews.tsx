import { useState } from 'react';
import type { FormEvent } from 'react';
import { Star } from 'lucide-react';
import RouteIntro from '../components/RouteIntro';
import { seedReviews } from '../data/models';
import { useLocalData } from '../hooks/useLocalData';

export default function Reviews() {
  const { reviews, addReview, profile } = useLocalData();
  const [name, setName] = useState(profile.name);
  const [text, setText] = useState('');
  const [rating, setRating] = useState(5);
  const [error, setError] = useState('');
  const allReviews = [...reviews, ...seedReviews];
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) return setError('Укажите имя длиной не менее 2 символов.');
    if (text.trim().length < 12) return setError('Расскажите чуть подробнее — не менее 12 символов.');
    addReview({ name: name.trim(), text: text.trim(), rating });
    setText(''); setError('');
  };
  return <div className="route-page"><RouteIntro eyebrow="Слово гостям" title="Сказано не нами." copy="Отзывы из демонстрационного набора и сообщения, которые вы добавите в этом браузере." />
    <section className="reviews-section" style={{ padding: 0, border: 0 }}><div className="review-score"><Star size={16} fill="currentColor" /> 4.9 <small>· демо-оценка</small></div>
      <div style={{ maxWidth: 760, marginTop: 27 }}>{allReviews.length ? allReviews.map((review) => <article className="review-card" key={review.id}><div className="review-stars" aria-label={`${review.rating} из 5 звёзд`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div><blockquote>«{review.text}»</blockquote><strong>{review.name}</strong> <small>· {review.date}{'local' in review && review.local ? ' · отзыв этого браузера' : ''}</small></article>) : <div className="empty-state">Здесь пока нет отзывов.</div>}</div>
    </section>
    <form className="review-form" onSubmit={submit} noValidate><p className="eyebrow">Оставить отзыв · сохраняется локально</p><h2 className="display-font" style={{ fontSize: 34, margin: '0 0 18px' }}>Ваше слово.</h2>
      <div className="field" style={{ marginBottom: 15 }}>Оценка <div className="star-picker" role="radiogroup" aria-label="Оценка от 1 до 5">{[1,2,3,4,5].map((value) => <button type="button" key={value} role="radio" aria-checked={rating === value} aria-label={`${value} из 5`} className={value <= rating ? 'active' : ''} onClick={() => setRating(value)}><Star size={23} fill="currentColor" /></button>)}</div></div>
      <div className="form-fields"><label className="field">Имя<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ваше имя" /></label><label className="field" style={{ gridColumn: '1 / -1' }}>Отзыв<textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Что запомнилось?" /></label></div>
      {error && <p className="field-error" role="alert">{error}</p>}<button className="button" type="submit" style={{ marginTop: 16 }}>Опубликовать отзыв</button><p className="local-note">Отзыв виден только в этом браузере и не отправляется на сервер.</p>
    </form>
  </div>;
}
