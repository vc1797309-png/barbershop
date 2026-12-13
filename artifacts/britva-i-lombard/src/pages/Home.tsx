import { ArrowDown, ArrowRight, ArrowUpRight, Clock3, MapPin, Phone, Scissors, ShieldCheck, Star, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import { barbers, contact, gallery, images, reviews, services } from '../data/content';
import Photo from '../components/Photo';
import SectionHeading from '../components/SectionHeading';

export default function Home() {
  return <div className="home-page">
    <section className="hero" data-testid="section-hero">
      <Photo src={images.hero} alt="Барбер работает над точной стрижкой в тёплом свете лампы" className="hero-photo" testId="img-hero" />
      <div className="hero-shade" />
      <div className="hero-content reveal">
        <p className="eyebrow hero-kicker"><span className="status-dot" /> Омск · с 2018 года</p>
        <h1 className="display-font">Бритва<br /><span>и Ломбард</span></h1>
        <p className="hero-lede">Старое ремесло.<br />Точная рука. Ваш характер.</p>
        <div className="hero-actions"><Link to="/booking" className="button" data-testid="link-booking-hero">Выбрать время <ArrowUpRight size={17} /></Link><Link to="/services" className="text-link">Услуги и цены <ArrowRight size={16} /></Link></div>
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
        {services.map((service, i) => <Link to="/services" className="service-card" key={service.name} data-testid={`card-service-${i}`}>
          <Photo src={service.image} alt={`${service.name} в барбершопе`} className="service-image" />
          <div className="service-meta"><span>0{i + 1}</span><span>{service.duration}</span></div><h3 className="display-font">{service.name}</h3>
          <p>{service.detail}</p><div className="service-price"><strong>{service.price}</strong><span>Подробнее <ArrowUpRight size={14} /></span></div>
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
      <div className="masters-grid">{barbers.map((barber, i) => <Link to={`/masters/${barber.slug}`} key={barber.slug} className="master-card" data-testid={`card-master-${barber.slug}`}>
        <Photo src={barber.image} alt={`Портрет мастера ${barber.name}`} className="master-photo" testId={`img-master-${i}`} /><div className="master-card-info"><div><h3>{barber.name}</h3><p>{barber.role}</p></div><ArrowUpRight size={17} /></div><span className="master-style">{barber.style}</span>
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
      <div className="reviews-heading"><span className="eyebrow">05 / Слово гостям</span><span className="review-score"><Star size={15} fill="currentColor" /> 4.9 <small>· по отзывам гостей</small></span></div>
      <div className="reviews-title"><h2 className="display-font">Сказано<br />не нами.</h2><div className="review-list">{reviews.map((review, i) => <article className="review" key={review.name} data-testid={`review-card-${i}`}><div className="review-stars" aria-label="5 из 5 звёзд">★★★★★</div><blockquote>«{review.text}»</blockquote><div className="review-by"><strong>{review.name}</strong><time>{review.date}</time></div></article>)}</div></div>
      <Link to="/reviews" className="underlined-link">Все отзывы <ArrowRight size={16} /></Link>
    </section>

    <section className="offer-band"><div className="offer-number">06</div><div><p className="eyebrow">Первый визит</p><h2 className="display-font">Пора познакомиться.</h2><p>Новая встреча — минус 10% на первый визит. Просто скажите, что вы впервые.</p></div><Link to="/offers" className="button button-outline">Условия предложения <ArrowUpRight size={16} /></Link></section>

    <section className="contact-section section-wrap" id="contact">
      <div className="contact-copy"><span className="eyebrow">Омск · старый центр</span><h2 className="display-font">Зайдите<br /><em>на огонёк.</em></h2><p className="contact-disclaimer">{contact.notice}</p>
        <div className="contact-details"><span><MapPin size={17} />{contact.address}</span><span><Clock3 size={17} />{contact.hours}</span><a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}><Phone size={17} />{contact.phone}</a></div><Link to="/booking" className="button">Записаться <ArrowUpRight size={16} /></Link></div>
      <div className="map-card"><div className="map-grid"><span className="map-road road-one" /><span className="map-road road-two" /><span className="map-road road-three" /><span className="map-block block-one" /><span className="map-block block-two" /><span className="map-block block-three" /><span className="map-pin"><MapPin size={22} fill="currentColor" /></span><span className="map-label">ЛЕНИНА</span><span className="map-label map-label-two">УЛИЦА МУЗЕЙНАЯ</span></div><div className="map-bottom"><div><strong>Бритва и Ломбард</strong><span>{contact.address} · Омск</span></div><a href="https://maps.google.com/?q=Lenina+18+Omsk" target="_blank" rel="noreferrer" data-testid="link-directions">Маршрут <ArrowUpRight size={15} /></a></div></div>
    </section>
    <div className="home-bottom"><span>БРИТВА И ЛОМБАРД</span><span>Точная рука. Долгая память.</span><Link to="/account">Личный кабинет <ArrowRight size={14} /></Link></div>
  </div>;
}
