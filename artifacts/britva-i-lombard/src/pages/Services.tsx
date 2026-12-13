import { ArrowUpRight, Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import RouteIntro from '../components/RouteIntro';
import { serviceModels } from '../data/models';
import { demoDisclaimer } from '../data/models';

export default function Services() {
  return <div className="route-page">
    <RouteIntro eyebrow="Прайс-лист · Омск" title="Время для себя." copy="Без спешки и одинаковых решений. Выберите услугу, а детали формы обсудите с мастером в кресле." />
    <div className="route-layout"><div className="editorial-list">{serviceModels.map((service, i) => <article className="service-row" key={service.id}>
      <img src={service.image} alt={`Иллюстрация услуги «${service.name}»`} loading="lazy" />
      <div><div className="service-meta"><span>0{i + 1}</span></div><h2>{service.name}</h2><p>{service.detail}</p><div className="service-meta"><span><Clock3 size={12} /> {service.duration} минут</span></div></div>
      <div className="service-row-end"><strong>{service.price.toLocaleString('ru-RU')} ₽</strong><Link className="button button-small" to={`/booking?service=${service.id}`}>Выбрать <ArrowUpRight size={14} /></Link></div>
    </article>)}</div>
      <aside><div className="note-panel"><h2>Честно о цене</h2><p>Стоимость и длительность приведены для демонстрации. Перед началом мастер уточнит задачу и подтвердит услугу.</p><Link className="mini-link" to="/booking">Перейти к записи <ArrowUpRight size={14} /></Link></div><p className="local-note">{demoDisclaimer}</p></aside>
    </div>
  </div>;
}
