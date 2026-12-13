import { ArrowUpRight, Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import RouteIntro from '../components/RouteIntro';
import { useLocalData } from '../hooks/useLocalData';
import { demoDisclaimer, serviceModels } from '../data/models';

export default function Services() {
  const { servicePrices } = useLocalData();
  return <div className="route-page">
    <RouteIntro eyebrow="Прайс-лист · 16 услуг" title="Время для себя." copy="Выберите формат визита. Мастер уточнит детали и подтвердит стоимость перед началом." />
    <div className="route-layout"><div className="editorial-list">
      {['Стрижки', 'Уход и бритьё', 'Комплексы'].map((category) => (
        <section className="service-category-section" key={category}>
          <h2>{category}</h2>
          {serviceModels.filter((service) => service.category === category).map((service, index) => <article className="service-row" key={service.id}>
            <img src={service.image} alt={`Иллюстрация услуги «${service.name}»`} loading="lazy" />
            <div><div className="service-meta"><span>{String(index + 1).padStart(2, '0')}</span></div><h3>{service.name}</h3><p>{service.detail}</p><div className="service-meta"><span><Clock3 size={12} /> {service.duration} минут</span></div></div>
            <div className="service-row-end"><strong>{(servicePrices[service.id] ?? service.price).toLocaleString('ru-RU')} ₽</strong><Link className="button button-small" to={`/booking?service=${service.id}`}>Выбрать <ArrowUpRight size={14} /></Link></div>
          </article>)}
        </section>
      ))}
    </div>
      <aside><div className="note-panel"><h2>Честно о цене</h2><p>Стоимость и длительность приведены для демонстрации. Перед началом мастер уточнит задачу и подтвердит услугу.</p><Link className="mini-link" to="/booking">Перейти к записи <ArrowUpRight size={14} /></Link></div><p className="local-note">{demoDisclaimer}</p></aside>
    </div>
  </div>;
}
