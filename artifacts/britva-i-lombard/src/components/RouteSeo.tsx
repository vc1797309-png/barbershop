import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { contact, images } from '../data/content';
import { barberModels, serviceModels } from '../data/models';
import { useLocalData } from '../hooks/useLocalData';

type Metadata = { title: string; description: string };

function getMetadata(pathname: string): Metadata {
  if (pathname === '/') return { title: 'Бритва и Ломбард — барбершоп в Омске', description: 'Барбершоп «Бритва и Ломбард» в Омске: стрижки, бритьё, мастера, отзывы и онлайн-запись.' };
  if (pathname === '/services') return { title: 'Услуги и цены — Бритва и Ломбард', description: 'Прайс барбершопа в Омске: мужские стрижки, фейды, бритьё, уход за бородой и комплексы.' };
  if (pathname === '/masters') return { title: 'Мастера — Бритва и Ломбард', description: 'Познакомьтесь с барберами «Бритвы и Ломбарда»: опыт, специализации, график и портфолио.' };
  if (pathname.startsWith('/masters/')) {
    const barber = barberModels.find((item) => item.slug === pathname.split('/')[2]);
    return { title: barber ? `${barber.name} — мастер Бритва и Ломбард` : 'Мастер не найден — Бритва и Ломбард', description: barber ? `${barber.role} в Омске. Специализация: ${barber.specialty}. Посмотрите работы и выберите время.` : 'Страница мастера не найдена.' };
  }
  if (pathname === '/booking') return { title: 'Онлайн-запись — Бритва и Ломбард', description: 'Выберите услугу, мастера и свободное время в барбершопе «Бритва и Ломбард» в Омске.' };
  if (pathname.startsWith('/booking/confirmed/')) return { title: 'Подтверждение записи — Бритва и Ломбард', description: 'Детали вашей демонстрационной записи сохранены в этом браузере.' };
  if (pathname === '/gallery') return { title: 'Галерея работ — Бритва и Ломбард', description: 'Работы мастеров «Бритвы и Ломбарда»: стрижки, оформление бороды и бритьё.' };
  if (pathname === '/reviews') return { title: 'Отзывы — Бритва и Ломбард', description: 'Отзывы гостей барбершопа, оценки мастеров и форма, чтобы оставить своё мнение.' };
  if (pathname === '/offers') return { title: 'Акции и абонементы — Бритва и Ломбард', description: 'Акции, комплексы и абонементы демонстрационного барбершопа «Бритва и Ломбард».' };
  if (pathname === '/contacts') return { title: 'Контакты — Бритва и Ломбард, Омск', description: 'Адрес, телефон и часы работы барбершопа «Бритва и Ломбард» в Омске.' };
  if (pathname === '/account') return { title: 'Личный кабинет — Бритва и Ломбард', description: 'Локальный профиль гостя, его записи и отзывы в барбершопе «Бритва и Ломбард».' };
  if (pathname === '/admin') return { title: 'Админ-панель — Бритва и Ломбард', description: 'Демонстрационная локальная панель управления записями, прайсом, мастерами и отзывами.' };
  return { title: 'Страница не найдена — Бритва и Ломбард', description: 'Такой страницы нет на сайте барбершопа «Бритва и Ломбард».' };
}

function getStructuredData(pathname: string, servicePrices: Record<string, number>) {
  if (pathname === '/contacts') {
    return {
      '@context': 'https://schema.org',
      '@type': 'BarberShop',
      name: 'Бритва и Ломбард',
      address: {
        '@type': 'PostalAddress',
        streetAddress: contact.address,
        addressLocality: 'Омск',
        addressCountry: 'RU',
      },
      telephone: contact.phone,
      openingHoursSpecification: [{
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '10:00',
        closes: '22:00',
      }],
    };
  }
  if (pathname === '/services') {
    return {
      '@context': 'https://schema.org',
      '@graph': serviceModels.map((service) => ({
        '@type': 'Service',
        name: service.name,
        description: service.detail,
        serviceType: service.category,
        provider: { '@type': 'BarberShop', name: 'Бритва и Ломбард' },
        offers: {
          '@type': 'Offer',
          price: servicePrices[service.id] ?? service.price,
          priceCurrency: 'RUB',
          availability: 'https://schema.org/InStock',
        },
      })),
    };
  }
  if (pathname === '/masters') {
    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Мастера барбершопа Бритва и Ломбард',
      itemListElement: barberModels.map((barber, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: { '@type': 'Person', name: barber.name, jobTitle: barber.role, description: barber.specialty },
      })),
    };
  }
  return null;
}

export default function RouteSeo() {
  const { pathname } = useLocation();
  const { servicePrices } = useLocalData();
  const metadata = getMetadata(pathname);
  const structuredData = getStructuredData(pathname, servicePrices);

  useEffect(() => {
    document.title = metadata.title;
    const setMeta = (attribute: 'name' | 'property', key: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.content = value;
    };
    setMeta('name', 'description', metadata.description);
    setMeta('property', 'og:title', metadata.title);
    setMeta('property', 'og:description', metadata.description);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', 'Бритва и Ломбард');
    setMeta('property', 'og:locale', 'ru_RU');
    setMeta('property', 'og:url', window.location.href);
    const socialImage = new URL(images.hero, window.location.href).href;
    setMeta('property', 'og:image', socialImage);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', metadata.title);
    setMeta('name', 'twitter:description', metadata.description);
    setMeta('name', 'twitter:image', socialImage);
  }, [metadata.description, metadata.title]);

  return structuredData
    ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    : null;
}
