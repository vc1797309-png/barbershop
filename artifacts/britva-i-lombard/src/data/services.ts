import { images } from './content';

export type ServiceCategory = 'Стрижки' | 'Уход и бритьё' | 'Комплексы';
export type ServiceModel = {
  id: string;
  name: string;
  category: ServiceCategory;
  detail: string;
  duration: number;
  price: number;
  image: string;
};

export const serviceData: ServiceModel[] = [
  { id: 'mens-haircut', name: 'Мужская стрижка', category: 'Стрижки', detail: 'Подбор формы, чистая окантовка и укладка, которая работает дома.', duration: 60, price: 2200, image: images.serviceHaircut },
  { id: 'fade', name: 'Фейд', category: 'Стрижки', detail: 'Плавный переход длины, точная работа с висками и затылком.', duration: 75, price: 2800, image: images.serviceHaircut },
  { id: 'clipper-cut', name: 'Стрижка машинкой', category: 'Стрижки', detail: 'Аккуратная короткая форма с чистыми контурами.', duration: 30, price: 1200, image: images.serviceHaircut },
  { id: 'beard-trim', name: 'Стрижка бороды', category: 'Стрижки', detail: 'Форма, длина и симметрия с учётом роста волос.', duration: 45, price: 1700, image: images.serviceBeard },
  { id: 'haircut-beard', name: 'Стрижка + борода', category: 'Стрижки', detail: 'Собранный образ от висков до контура бороды.', duration: 90, price: 3200, image: images.serviceBeard },
  { id: 'royal-shave', name: 'Королевское бритьё', category: 'Уход и бритьё', detail: 'Горячее полотенце, опасная бритва и спокойный ритуал.', duration: 45, price: 1800, image: images.serviceShave },
  { id: 'beard-hot-towel', name: 'Борода с горячим полотенцем', category: 'Уход и бритьё', detail: 'Распаривание, моделирование контура и уходовое масло.', duration: 60, price: 2400, image: images.serviceRitual },
  { id: 'gray-blending', name: 'Тонирование седины', category: 'Уход и бритьё', detail: 'Мягкое тонирование с естественным, ненавязчивым результатом.', duration: 45, price: 2000, image: images.serviceRitual },
  { id: 'scalp-care', name: 'Уход за кожей головы', category: 'Уход и бритьё', detail: 'Очищение и уход с лёгким массажем кожи головы.', duration: 30, price: 1100, image: images.serviceRitual },
  { id: 'wash-style', name: 'Мытьё и укладка', category: 'Уход и бритьё', detail: 'Освежающее мытьё и укладка с рекомендацией по домашнему уходу.', duration: 30, price: 900, image: images.serviceHaircut },
  { id: 'father-son', name: 'Отец и сын', category: 'Комплексы', detail: 'Две стрижки подряд и специальная цена на семейный визит.', duration: 120, price: 3500, image: images.serviceHaircut },
  { id: 'full-ritual', name: 'Полный комплекс', category: 'Комплексы', detail: 'Стрижка, борода, горячее полотенце и финальная укладка.', duration: 120, price: 3500, image: images.serviceRitual },
  { id: 'express-cut', name: 'Экспресс-стрижка', category: 'Комплексы', detail: 'Поддержать привычную форму быстро и без лишних процедур.', duration: 30, price: 1200, image: images.serviceHaircut },
  { id: 'beard-shaping', name: 'Оформление бороды', category: 'Комплексы', detail: 'Моделирование формы и чистые линии без стрижки волос.', duration: 45, price: 1800, image: images.serviceBeard },
  { id: 'brow-detail', name: 'Коррекция бровей', category: 'Комплексы', detail: 'Деликатная коррекция без изменения естественной формы.', duration: 30, price: 700, image: images.serviceRitual },
  { id: 'head-massage', name: 'Массаж головы', category: 'Комплексы', detail: 'Короткая расслабляющая процедура после стрижки или бритья.', duration: 30, price: 900, image: images.serviceShave },
];
