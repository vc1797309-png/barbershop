import { ArrowLeft, ArrowUpRight, Clock3 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { barbers, contact, gallery, services } from '../data/content';
const copy: Record<string, { eyebrow: string; title: string; text: string }> = {
  '/services': { eyebrow: 'Прайс-лист', title: 'Время для себя.', text: 'Стрижка, борода и старый добрый ритуал. Подробности услуг — на главной; онлайн-запись появится в следующем этапе.' },
  '/masters': { eyebrow: 'Наши люди', title: 'Руки помнят.', text: 'Четыре мастера, каждый со своей манерой. Познакомьтесь с командой на главной странице.' },
  '/booking': { eyebrow: 'Запись', title: 'Скоро увидимся.', text: 'Онлайн-запись пока в разработке. Позвоните нам или загляните позже — этот раздел появится в следующем этапе.' },
  '/gallery': { eyebrow: 'Работы', title: 'Форма говорит.', text: 'Подборка работ мастеров собрана на главной странице. Полная галерея появится в следующем этапе.' },
  '/reviews': { eyebrow: 'Голоса гостей', title: 'Слово за вами.', text: 'Отзывы гостей — на главной. Отправка нового отзыва будет доступна в следующем этапе.' },
  '/offers': { eyebrow: 'Предложения', title: 'Хороший повод.', text: 'Условия сезонных предложений уточняйте у мастера. Раздел предложений готовится.' },
  '/contacts': { eyebrow: 'Старый центр Омска', title: 'Заходите с улицы.', text: `${contact.address} · ${contact.hours}. ${contact.notice}` },
  '/account': { eyebrow: 'Личный кабинет', title: 'Ваше место.', text: 'Личный кабинет появится в следующем этапе. Сейчас мы не собираем и не храним ваши данные.' },
  '/admin': { eyebrow: 'Для команды', title: 'За закрытой дверью.', text: 'Панель администратора отложена для следующего этапа.' },
};
export default function PlaceholderPage({ master }: { master?: boolean }) {
  const location = useLocation().pathname;
  const selectedMaster = master ? barbers.find((barber) => location.endsWith(barber.slug)) : undefined;
  const page = master ? { eyebrow: 'Мастерская', title: selectedMaster?.name ?? 'Портрет мастера.', text: selectedMaster?.style ?? 'Карточка мастера будет раскрыта в следующем этапе.' } : copy[location] ?? copy['/booking'];
  const routeCards = location === '/masters' ? barbers.map((item) => ({ title: item.name, text: item.role, image: item.image, to: `/masters/${item.slug}` }))
    : location === '/services' ? services.map((item) => ({ title: item.name, text: `${item.duration} · ${item.price}`, image: item.image, to: '/booking' }))
      : location === '/gallery' ? gallery.map((item) => ({ title: item.title, text: item.tag, image: item.image, to: '/booking' }))
        : master && selectedMaster ? [{ title: selectedMaster.name, text: selectedMaster.role, image: selectedMaster.image, to: '/masters' }] : [];
  return <section className="placeholder-page">
    <div className="placeholder-image" aria-hidden="true"></div><div className="placeholder-content">
      <Link to="/" className="back-link"><ArrowLeft size={15} /> На главную</Link>
      <p className="eyebrow">{page.eyebrow}</p><h1 className="display-font">{page.title}</h1><div className="gold-rule" />
      <p className="placeholder-copy">{page.text}</p>
      <div className="placeholder-contact"><span><Clock3 size={16} />{contact.hours}</span><a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>{contact.phone} <ArrowUpRight size={15} /></a></div>
      <Link to="/#contact" className="button">Как нас найти <ArrowUpRight size={16} /></Link>
      {routeCards.length > 0 && <div className={`stub-grid ${location === '/gallery' ? 'stub-gallery' : ''}`} data-testid="content-route-cards">
        {routeCards.map((item, index) => <Link to={item.to} className="stub-card" key={`${item.title}-${index}`} data-testid={`card-route-${index}`}>
          <img src={item.image} alt={item.title} loading="lazy" /><span>{item.text}</span><strong>{item.title}</strong>
        </Link>)}
      </div>}
    </div>
  </section>;
}
