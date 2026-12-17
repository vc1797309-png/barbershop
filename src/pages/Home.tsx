import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Clock3, Mail, MapPin, Phone, Scissors, ShieldCheck, Star, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import { gallery, images } from '../data/content';
import { siteSettings } from '../data/site-settings';
import Photo from '../components/Photo';
import SectionHeading from '../components/SectionHeading';
import { assignAvailableBarber, availableBarbersForSlot, toDateKey } from '../data/availability';
import { barberModels, bookingTimes, offerModels, seedReviews, serviceModels } from '../data/models';
import { useLocalData } from '../hooks/useLocalData';

export default function Home() {
  const { bookings, reviews: localReviews, reviewVisibility, servicePrices, barberBlockedDates } = useLocalData();
  const contact = siteSettings.contact;
  const [reviewIndex, setReviewIndex] = useState(0);
  const [todaySlot, setTodaySlot] = useState<{ date: string; time?: string; barberSlug?: string; barberName?: string } | null>(null);
  const homepageReviews = useMemo(
    () => [...localReviews, ...seedReviews].filter((review) => reviewVisibility[review.id] !== false),
    [localReviews, reviewVisibility],
  );
  useEffect(() => {
    const date = toDateKey(new Date());
    const time = bookingTimes.find((slot) =>
      availableBarbersForSlot(date, slot, 60, 'any', bookings, undefined, barberBlockedDates).length > 0,
    );
    const barber = time
      ? assignAvailableBarber(date, time, 60, 'any', bookings, undefined, barberBlockedDates)
      : undefined;
    setTodaySlot({ date, time, barberSlug: barber?.slug, barberName: barber?.name });
  }, [bookings, barberBlockedDates]);
  const highlightedServices = ['mens-haircut', 'haircut-beard', 'royal-shave', 'beard-trim']
    .map((id) => serviceModels.find((service) => service.id === id))
    .filter((service) => service !== undefined);
  const activeReview = homepageReviews.length ? homepageReviews[reviewIndex % homepageReviews.length] : undefined;
  return <div className="home-page">
    <section className="hero" data-testid="section-hero">
      <Photo src={images.hero} alt="Барбер работает над точной стрижкой в тёплом свете лампы" className="hero-photo" testId="img-hero" priority />
      <div className="hero-shade" />
      <div className="hero-content reveal">
        <p className="eyebrow hero-kicker"><span className="status-dot" /> Омск · с 2018 года</p>
        <h1 className="display-font">Бритва<br /><span>и Ломбард</span></h1>
        <p className="hero-lede">Старое ремесло.<br />Точная рука. Ваш характер.</p>
        <div className="hero-actions"><Link to="/booking" className="button" data-testid="link-booking-hero">Выбрать время <ArrowUpRight size={17} /></Link><Link to="/services" className="text-link">Услуги и цены <ArrowRight size={16} /></Link></div>
        <div className="today-slot-widget">
          <span className="today-slot-icon"><Clock3 size={17} /></span>
          <span><small>Ближайшее свободное окно сегодня</small><strong>{!todaySlot ? 'Проверяем расписание…' : todaySlot.time ? `${todaySlot.time}${todaySlot.barberName ? ` · ${todaySlot.barberName}` : ''}` : 'Свободных окон нет'}</strong></span>
          <Link to={todaySlot?.time && todaySlot.barberSlug ? `/booking?service=mens-haircut&barber=${todaySlot.barberSlug}&date=${todaySlot.date}&time=${todaySlot.time}` : '/booking'} aria-label="Открыть доступное время"><ArrowUpRight size={17} /></Link>
        </div>
      </div>
      <div className="hero-side-note"><span>55°00' СЕВЕРНОЙ ШИРОТЫ</span><i /></div>
      <a className="scroll-cue" href="#manifesto" aria-label="Прокрутить к нашей философии"><ArrowDown size={16} /><span>ЛИСТАЙТЕ</span></a>
      <div className="hero-index">01 <span>/</span> 06</div>
    </section>

    <section className="manifesto section-wrap" id="manifesto">
      <div className="manifesto-index"><span className="eyebrow">01 — Наш подход</span><span className="side-rule" /></div>
      <div className="manifesto-copy"><h2 className="display-font">Мы не просто<br /><em>снимаем длину.</em></h2><p>Мы собираем форму, которая работает на вас — с утра, в дороге, в конце длинного дня. Без спешки. Без одинаковых решений.</p><Link to="/masters" className="text-link">Познакомиться с мастерами <ArrowRight size={15} /></Link></div>
      <div className="manifesto-stamp"><span>РЕМЕСЛО<br />С ХАРАКТЕРОМ</span><span className="stamp-star">✳</span><small>ОМСК · 2018</small></div>
    </section>

    <section className="services-section section-wrap">
      <SectionHeading eyebrow="Услуги и цены" title="Без лишнего." note="Время, в котором всё на своём месте." number="02" />
      <div className="services-grid">
        {highlightedServices.map((service, i) => <Link to="/services" className="service-card" key={service.id} data-testid={`card-service-${i}`}>
          <Photo src={service.image} alt={`${service.name} в барбершопе`} className="service-image" />
          <div className="service-meta"><span>0{i + 1}</span><span>{service.duration} мин</span></div><h3 className="display-font">{service.name}</h3>
          <p>{service.detail}</p><div className="service-price"><strong>{(servicePrices[service.id] ?? service.price).toLocaleString('ru-RU')} ₽</strong><span>Подробнее <ArrowUpRight size={14} /></span></div>
        </Link>)}
      </div>
      <Link to="/services" className="underlined-link">Все услуги <ArrowRight size={16} /></Link>
    </section>

    <section className="interlude">
      <Photo src={images.interior} alt="Интерьер старой парикмахерской с кожаным креслом и тёплыми лампами" className="interlude-image" />
      <div className="interlude-overlay" /><div className="interlude-copy"><span className="eyebrow">Место с памятью</span><h2 className="display-font">У каждой вещи<br />есть своя история.</h2><p>Старое кресло, сталь с патиной, лампа, которая знает своё дело. Здесь время идёт чуть медленнее.</p><Link to="/contacts" className="text-link">Заглянуть внутрь <ArrowRight size={16} /></Link></div>
      <span className="interlude-caption">ИНТЕРЬЕР · ОМСК</span>
    </section>

    <section className="masters-section section-wrap">
      <SectionHeading eyebrow="Наши мастера" title="Личная манера." note="За каждым хорошим силуэтом — рука и взгляд." number="03" />
      <div className="masters-grid">{barberModels.map((barber, i) => <Link to={`/masters/${barber.slug}`} key={barber.slug} className="master-card" data-testid={`card-master-${barber.slug}`}>
        <Photo src={barber.image} alt={`Портрет мастера ${barber.name}`} className="master-photo" testId={`img-master-${i}`} /><div className="master-card-info"><div><h3>{barber.name}</h3><p>{barber.role} · {barber.experience} лет</p></div><ArrowUpRight size={17} /></div><span className="master-style">{barber.specialty}</span>
      </Link>)}</div>
      <Link to="/masters" className="underlined-link">Вся команда <ArrowRight size={16} /></Link>
    </section>

    <section className="craft-strip">
      <div className="craft-title"><span className="eyebrow">Не поток. Не конвейер.</span><h2 className="display-font">Детали имеют<br /><em>значение.</em></h2></div>
      <div className="craft-points"><div><Scissors /><h3>Точная рука</h3><p>Работаем ножницами и машинкой — по задаче, не по привычке.</p></div><div><ShieldCheck /><h3>Свои инструменты</h3><p>Чистая сталь, выверенная заточка, привычный хват.</p></div><div><WalletCards /><h3>Без сюрпризов</h3><p>Цена известна заранее. Никаких лишних пунктов в чеке.</p></div></div>
    </section>

    <section className="gallery-section section-wrap">
      <SectionHeading eyebrow="Срезы и силуэты" title="Говорит форма." note="Несколько работ из кресла. Каждая — своя." number="04" />
      <div className="gallery-grid">{gallery.map((item, i) => <Link to="/gallery" className={`gallery-item gallery-item-${i + 1}`} key={item.title} data-testid={`card-gallery-${i}`}>
        <Photo src={item.image} alt={`${item.title}, ${item.tag.toLowerCase()}`} /><div className="gallery-label"><span>{item.tag}</span><strong>{item.title}</strong><ArrowUpRight size={16} /></div>
      </Link>)}</div><Link to="/gallery" className="underlined-link">Все работы <ArrowRight size={16} /></Link>
    </section>

    <section className="reviews-section section-wrap">
      <div className="reviews-heading"><span className="eyebrow">05 / Слово гостям</span><span className="review-score"><Star size={15} fill="currentColor" /> {homepageReviews.length ? (homepageReviews.reduce((sum, review) => sum + review.rating, 0) / homepageReviews.length).toFixed(1) : '—'} <small>· {homepageReviews.length} отзывов</small></span></div>
      <div className="reviews-title"><h2 className="display-font">Сказано<br />не нами.</h2><div className="review-list" aria-live="polite">{activeReview ? <article className="review" key={activeReview.id} data-testid="review-card-current"><div className="review-stars" aria-label={`${activeReview.rating} из 5 звёзд`}>{'★'.repeat(activeReview.rating)}{'☆'.repeat(5 - activeReview.rating)}</div><blockquote>«{activeReview.text}»</blockquote><div className="review-by"><strong>{activeReview.name}</strong><time>{activeReview.date}</time></div></article> : <p>Отзывы пока скрыты или не добавлены.</p>}<div className="review-carousel-controls"><button className="icon-button" type="button" onClick={() => setReviewIndex((index) => (index - 1 + homepageReviews.length) % homepageReviews.length)} disabled={!homepageReviews.length} aria-label="Предыдущий отзыв"><ArrowLeft size={16} /></button><span>{homepageReviews.length ? `${String((reviewIndex % homepageReviews.length) + 1).padStart(2, '0')} / ${String(homepageReviews.length).padStart(2, '0')}` : '00 / 00'}</span><button className="icon-button" type="button" onClick={() => setReviewIndex((index) => (index + 1) % homepageReviews.length)} disabled={!homepageReviews.length} aria-label="Следующий отзыв"><ArrowRight size={16} /></button></div></div></div>
      <Link to="/reviews" className="underlined-link">Все отзывы <ArrowRight size={16} /></Link>
    </section>

    <section className="home-offers section-wrap"><SectionHeading eyebrow="Акции и абонементы" title="Пора познакомиться." note="Предложения для тех, кто ценит ритм и форму." number="06" /><div className="home-offer-grid">{offerModels.slice(0, 3).map((offer) => <article className="home-offer-card" key={offer.id}><span className="eyebrow">{offer.type}</span><h3>{offer.title}</h3><p>{offer.description}</p><strong>{offer.value}</strong></article>)}</div><Link to="/offers" className="underlined-link">Все предложения <ArrowRight size={16} /></Link><p className="local-note">Условия и цены демонстрационные.</p></section>

    <section className="contact-section section-wrap" id="contact">
      <div className="contact-copy"><span className="eyebrow">Омск · старый центр</span><h2 className="display-font">Зайдите<br /><em>на огонёк.</em></h2><p className="contact-disclaimer">{contact.notice}</p>
        <div className="contact-details"><span><MapPin size={17} />{contact.address}</span><span><Clock3 size={17} />{contact.hours}</span><a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}><Phone size={17} />{contact.phone}</a>{contact.email && <a href={`mailto:${contact.email}`}><Mail size={17} />{contact.email}</a>}</div><Link to="/booking" className="button">Записаться <ArrowUpRight size={16} /></Link></div>
      <div className="map-card"><div className="map-grid"><span className="map-road road-one" /><span className="map-road road-two" /><span className="map-road road-three" /><span className="map-block block-one" /><span className="map-block block-two" /><span className="map-block block-three" /><span className="map-pin"><MapPin size={22} fill="currentColor" /></span><span className="map-label">ЛЕНИНА</span><span className="map-label map-label-two">ЦЕНТР · ОМСК</span><span className="map-provider">2ГИС · ПРИМЕР</span></div><div className="map-bottom"><div><strong>Демонстрационная точка</strong><span>{contact.address} · адрес не связан с реальным барбершопом</span></div><a href={siteSettings.mapUrl} target="_blank" rel="noreferrer" data-testid="link-directions">Открыть в 2ГИС <ArrowUpRight size={15} /></a></div></div>
    </section>
    <div className="home-bottom"><span>БРИТВА И ЛОМБАРД</span><span>Точная рука. Долгая память.</span><Link to="/account">Личный кабинет <ArrowRight size={14} /></Link></div>
  </div>;
}
