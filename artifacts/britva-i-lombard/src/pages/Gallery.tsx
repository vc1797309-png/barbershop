import { useState } from 'react';
import RouteIntro from '../components/RouteIntro';
import { gallery } from '../data/content';

const filters = ['Все работы', 'Стрижка', 'Борода', 'Бритьё'];
export default function Gallery() {
  const [filter, setFilter] = useState('Все работы');
  const items = filter === 'Все работы' ? gallery : gallery.filter((item) => item.tag === filter);
  return <div className="route-page"><RouteIntro eyebrow="Срезы и силуэты" title="Говорит форма." copy="Небольшой визуальный архив работ из кресла. Фотографии — локальные материалы демо-проекта." />
    <div className="filter-bar" role="group" aria-label="Фильтр работ">{filters.map((item) => <button key={item} type="button" className={`filter-chip ${filter === item ? 'selected' : ''}`} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
    <div className="gallery-route-grid">{items.map((item) => <article className="gallery-route-item" key={item.title}><img src={item.image} alt={`${item.title} — пример работы в категории «${item.tag.toLowerCase()}»`} loading="lazy" /><span>{item.title} · {item.tag}</span></article>)}</div>
  </div>;
}
