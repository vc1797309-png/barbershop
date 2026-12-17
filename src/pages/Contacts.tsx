import { ArrowUpRight, Clock3, Mail, MapPin, Phone } from 'lucide-react';
import RouteIntro from '../components/RouteIntro';
import { siteSettings } from '../data/site-settings';
import { demoDisclaimer } from '../data/models';
import { Link } from 'react-router-dom';

export default function Contacts() {
  const { contact } = siteSettings;
  return <div className="route-page"><RouteIntro eyebrow="Омск · старый центр" title="Заходите с улицы." copy="Условная точка на карте и вымышленные контакты, оставленные в макете. Реальный маршрут не строится." />
    <div className="contact-section" style={{ padding: '10px 0 0', gap: '7vw' }}><div className="contact-copy"><p className="contact-disclaimer">{contact.notice}</p>
      <div className="contact-details"><span><MapPin size={17} />{contact.address}</span><span><Clock3 size={17} />{contact.hours}</span><a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}><Phone size={17} />{contact.phone}</a>{contact.email && <a href={`mailto:${contact.email}`}><Mail size={17} />{contact.email}</a>}</div><p className="local-note">{demoDisclaimer}</p><Link className="button" to="/booking" style={{ marginTop: 17 }}>Выбрать время <ArrowUpRight size={15} /></Link>
     </div><div className="map-card" aria-label="Демонстрационная карта Омска с переходом в 2ГИС"><div className="map-grid"><span className="map-road road-one" /><span className="map-road road-two" /><span className="map-road road-three" /><span className="map-block block-one" /><span className="map-block block-two" /><span className="map-block block-three" /><span className="map-pin"><MapPin size={22} fill="currentColor" /></span><span className="map-label">ЛЕНИНА</span><span className="map-label map-label-two">ЦЕНТР · ОМСК</span><span className="map-provider">2ГИС · ПРИМЕР</span></div><div className="map-bottom"><div><strong>Демонстрационная точка</strong><span>{contact.address} · адрес не связан с реальным барбершопом</span></div><a href={siteSettings.mapUrl} target="_blank" rel="noreferrer">Открыть в 2ГИС <ArrowUpRight size={15} /></a></div></div></div>
  </div>;
}
