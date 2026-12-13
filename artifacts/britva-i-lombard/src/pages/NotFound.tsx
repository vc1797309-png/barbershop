import { Link } from 'react-router-dom';
export default function NotFound() {
  return <section className="not-found"><p className="eyebrow">404 · Неверный поворот</p><h1 className="display-font">Такой двери<br />здесь нет.</h1><div className="gold-rule" /><p>Вернёмся туда, где всегда готовы к встрече.</p><Link className="button" to="/">На главную <span>↗</span></Link></section>;
}
