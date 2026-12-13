import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import RouteIntro from '../components/RouteIntro';
import { gallery } from '../data/content';
import { barberModels } from '../data/models';

export default function Gallery() {
  const [category, setCategory] = useState('Все работы');
  const [barberSlug, setBarberSlug] = useState('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const categories = ['Все работы', 'Стрижка', 'Борода', 'Бритьё'];
  const items = gallery.filter((item) =>
    (category === 'Все работы' || item.tag === category) &&
    (barberSlug === 'all' || item.barberSlug === barberSlug),
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveIndex(null);
      if (event.key === 'ArrowRight') setActiveIndex((current) => current === null ? null : (current + 1) % items.length);
      if (event.key === 'ArrowLeft') setActiveIndex((current) => current === null ? null : (current - 1 + items.length) % items.length);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, items.length]);

  return <div className="route-page"><RouteIntro eyebrow="Срезы и силуэты" title="Говорит форма." copy="Небольшой визуальный архив работ из кресла. Фотографии — локальные материалы демо-проекта." />
    <div className="gallery-filters">
      <div className="filter-bar" role="group" aria-label="Фильтр по категории">{categories.map((item) => <button key={item} type="button" className={`filter-chip ${category === item ? 'selected' : ''}`} aria-pressed={category === item} onClick={() => { setCategory(item); setActiveIndex(null); }}>{item}</button>)}</div>
      <label className="field">Мастер<select value={barberSlug} onChange={(event) => { setBarberSlug(event.target.value); setActiveIndex(null); }}><option value="all">Все мастера</option>{barberModels.map((barber) => <option value={barber.slug} key={barber.slug}>{barber.name}</option>)}</select></label>
    </div>
    <div className="gallery-route-grid">{items.map((item, index) => {
      const barber = barberModels.find((master) => master.slug === item.barberSlug);
      return <button className="gallery-route-item gallery-lightbox-trigger" type="button" key={item.title} onClick={() => setActiveIndex(index)} aria-label={`Открыть работу «${item.title}» мастера ${barber?.name ?? ''}`}><img src={item.image} alt={`${item.title} — пример работы в категории «${item.tag.toLowerCase()}»`} loading="lazy" /><span>{item.title} · {item.tag}<small>{barber?.name}</small></span></button>;
    })}</div>
    {!items.length && <div className="empty-state">Для этой комбинации фильтров работ нет.</div>}
    {activeIndex !== null && items[activeIndex] && <div className="lightbox" role="dialog" aria-modal="true" aria-label="Просмотр работы" onClick={(event) => { if (event.target === event.currentTarget) setActiveIndex(null); }}>
      <button className="lightbox-close" type="button" onClick={() => setActiveIndex(null)} aria-label="Закрыть"><X /></button>
      <button className="lightbox-arrow lightbox-prev" type="button" onClick={() => setActiveIndex((activeIndex - 1 + items.length) % items.length)} aria-label="Предыдущая работа"><ArrowLeft /></button>
      <figure><img src={items[activeIndex].image} alt={`${items[activeIndex].title}, ${items[activeIndex].tag}`} /><figcaption>{items[activeIndex].title} · {barberModels.find((barber) => barber.slug === items[activeIndex].barberSlug)?.name}</figcaption></figure>
      <button className="lightbox-arrow lightbox-next" type="button" onClick={() => setActiveIndex((activeIndex + 1) % items.length)} aria-label="Следующая работа"><ArrowRight /></button>
    </div>}
  </div>;
}
