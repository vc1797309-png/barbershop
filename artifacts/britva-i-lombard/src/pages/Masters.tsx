import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import RouteIntro from '../components/RouteIntro';
import { barberModels } from '../data/models';

export default function Masters() {
  return <div className="route-page">
    <RouteIntro eyebrow="Команда · четыре манеры" title="Руки помнят." copy="У каждого мастера свой взгляд на форму. Познакомьтесь с человеком, прежде чем выбрать время в его кресле." />
    <div className="route-masters">{barberModels.map((barber) => <Link className="route-master-card" to={`/masters/${barber.slug}`} key={barber.slug}>
      <img src={barber.image} alt={`Портрет барбера ${barber.name}`} loading="lazy" /><p>{barber.role}</p><h2>{barber.name}</h2><span>{barber.specialty}</span><span>Опыт {barber.experience} лет · {barber.rating} · {barber.reviewCount} отзывов</span><span>График: {barber.workDays.map((day) => ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'][day]).join(' · ')}</span><span className="mini-link">Профиль мастера <ArrowUpRight size={13} /></span>
    </Link>)}</div>
  </div>;
}
