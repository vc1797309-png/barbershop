import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import RouteIntro from '../components/RouteIntro';
import { demoDisclaimer, offerModels } from '../data/models';

export default function Offers() {
  return <div className="route-page"><RouteIntro eyebrow="Предложения · без оплаты" title="Хороший повод." copy="Демо-предложения и комплекты услуг. Никаких покупок, промокодов или платежей на сайте." />
    <div className="offer-grid">{offerModels.map((offer) => <article className="offer-card" key={offer.id}><span className="eyebrow">{offer.type}</span><h2>{offer.title}</h2><p>{offer.description}</p><strong>{offer.value}</strong><p style={{ fontSize: 9, marginBottom: 0 }}>{offer.terms}</p></article>)}</div>
    <p className="local-note" style={{ maxWidth: 600 }}>{demoDisclaimer}</p><Link className="button" to="/booking" style={{ marginTop: 25 }}>Выбрать визит <ArrowUpRight size={15} /></Link>
  </div>;
}
