import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const links = [
  ['/services', 'Услуги'], ['/masters', 'Мастера'], ['/gallery', 'Работы'],
  ['/offers', 'Предложения'], ['/reviews', 'Отзывы'], ['/contacts', 'Контакты'], ['/account', 'Гость'],
];
export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  return <header className="site-header" data-testid="site-header">
    <div className="header-inner">
      <Link to="/" className="brand" aria-label="Бритва и Ломбард — главная" data-testid="link-home">
        <span className="brand-mark">Б<span>И</span>Л</span><span className="brand-copy">БРИТВА<br />И ЛОМБАРД</span>
      </Link>
      <nav className={`main-nav ${open ? 'nav-open' : ''}`} aria-label="Основная навигация">
        {links.map(([href, label]) => <NavLink key={href} to={href} onClick={() => setOpen(false)} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} data-testid={`link-nav-${href.slice(1)}`}>{label}</NavLink>)}
      </nav>
      <div className="header-actions">
        <button className="icon-button theme-button" aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'} onClick={toggleTheme} data-testid="button-theme-toggle">{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
        <Link className="button button-small" to="/booking" data-testid="link-booking-header">Записаться <span aria-hidden="true">↗</span></Link>
        <button className="icon-button menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Закрыть меню' : 'Открыть меню'} data-testid="button-mobile-menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
    </div>
  </header>;
}
