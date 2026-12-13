import { ArrowUpRight, Instagram, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { contact } from '../data/content';
export default function SiteFooter() {
  return <footer className="site-footer">
    <div className="footer-top"><div><Link to="/" className="brand"><span className="brand-mark">Б<span>И</span>Л</span><span className="brand-copy">БРИТВА<br />И ЛОМБАРД</span></Link><p className="footer-manifesto">Хорошая форма.<br />Долгая память.</p></div>
      <div className="footer-links"><p className="eyebrow">Навигация</p><Link to="/services" data-testid="footer-services">Услуги</Link><Link to="/masters" data-testid="footer-masters">Мастера</Link><Link to="/gallery" data-testid="footer-gallery">Работы</Link><Link to="/offers" data-testid="footer-offers">Предложения</Link><Link to="/reviews">Отзывы</Link><Link to="/contacts">Контакты</Link><Link to="/account">Кабинет гостя</Link><Link to="/admin">Демо-панель</Link></div>
      <div className="footer-contact"><p className="eyebrow">Найдёте нас</p><span data-testid="text-demo-address"><MapPin size={15} />{contact.address}</span><a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} data-testid="link-footer-phone"><Phone size={15} />{contact.phone}</a><small data-testid="text-demo-contact-note">{contact.notice}</small></div>
      <Link className="footer-top-link" to="/booking" data-testid="footer-booking">Записаться <ArrowUpRight size={16} /></Link>
    </div><div className="footer-bottom"><span>© 2025 Бритва и Ломбард</span><span>Омск · Сибирь</span><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" data-testid="link-social"><Instagram size={16} /></a></div>
  </footer>;
}
