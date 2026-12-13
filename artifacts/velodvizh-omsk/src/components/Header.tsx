import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Bike, Heart, Menu, Moon, Sun, X, Scale, ShoppingBag } from 'lucide-react';
import { navLinks } from '../data/site';
import type { Theme } from '../hooks/use-theme';
import { useStore } from '../state/StoreContext';

type HeaderProps = { theme: Theme; onToggleTheme: () => void };

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cart, favorites, compare } = useStore();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[hsl(var(--border))] bg-[hsl(var(--background)/.88)] backdrop-blur-xl">
      <div className="page-wrap flex h-[76px] items-center justify-between gap-5">
        <Link to="/" onClick={closeMenu} className="flex shrink-0 items-center gap-2.5" aria-label="ВелоДвиж — на главную">
          <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#b4f83a] text-[#11140b]"><Bike size={23} strokeWidth={2.2} /></span>
          <span className="leading-none">
            <span className="block text-[15px] font-extrabold tracking-[-.05em]">ВЕЛО<span className="text-[#b4f83a]">ДВИЖ</span></span>
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[.24em] text-[hsl(var(--muted-foreground))]">Омск · велосипедная культура</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Основная навигация">
          {navLinks.map((item) => <NavLink key={item.label} to={item.to} className={({ isActive }) => `text-[13px] font-medium transition-colors hover:text-[#b4f83a] ${isActive ? 'text-[#b4f83a]' : 'text-[hsl(var(--muted-foreground))]'}`}>{item.label}</NavLink>)}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/favorites" className="icon-button relative hidden sm:inline-flex" aria-label={`Избранное, ${favorites.length}`} data-testid="link-favorites"><Heart size={18} />{favorites.length > 0 && <span className="header-count">{favorites.length}</span>}</Link>
          <Link to="/compare" className="icon-button relative hidden sm:inline-flex" aria-label={`Сравнение, ${compare.length}`} data-testid="link-compare"><Scale size={18} />{compare.length > 0 && <span className="header-count">{compare.length}</span>}</Link>
          <Link to="/cart" className="icon-button relative hidden sm:inline-flex" aria-label={`Корзина, ${cartCount}`} data-testid="link-cart"><ShoppingBag size={18} />{cartCount > 0 && <span className="header-count">{cartCount}</span>}</Link>
          <button onClick={onToggleTheme} className="icon-button" aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'} data-testid="button-theme-toggle">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
          <button onClick={() => setMenuOpen(!menuOpen)} className="icon-button md:hidden" aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen} data-testid="button-menu-toggle">{menuOpen ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </div>
      {menuOpen && <div className="border-t border-[hsl(var(--border))] bg-[hsl(var(--background))] px-4 py-5 md:hidden">
        <nav className="page-wrap grid gap-1" aria-label="Мобильная навигация">
          {navLinks.map((item) => <NavLink key={item.label} onClick={closeMenu} to={item.to} className="rounded-xl px-3 py-3 text-sm text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]">{item.label}</NavLink>)}
          <div className="mt-2 flex gap-2 border-t border-[hsl(var(--border))] pt-4">
            <Link onClick={closeMenu} to="/favorites" className="button-secondary flex-1"><Heart size={16} /> Избранное {favorites.length}</Link>
            <Link onClick={closeMenu} to="/compare" className="button-secondary flex-1"><Scale size={16} /> Сравнить {compare.length}</Link>
            <Link onClick={closeMenu} to="/cart" className="button-secondary flex-1"><ShoppingBag size={16} /> Корзина {cartCount}</Link>
          </div>
        </nav>
      </div>}
    </header>
  );
}
