import { barbers, gallery, reviews, services } from './content';

export type BookingStatus = 'confirmed' | 'cancelled' | 'completed';
export type Booking = {
  id: string; number: string; serviceId: string; serviceName: string; barberSlug: string;
  barberName: string; date: string; time: string; name: string; phone: string;
  createdAt: string; status: BookingStatus;
};
export type GuestReview = { id: string; name: string; text: string; rating: number; date: string; local: true };
export type GuestProfile = { name: string; phone: string; email: string };
export type ServiceModel = { id: string; name: string; detail: string; duration: number; price: number; image: string };
export type BarberModel = { slug: string; name: string; role: string; style: string; image: string; specialty: string; experience: number; rating: string; bio: string; works: string[] };
export const serviceModels: ServiceModel[] = services.map((service, index) => ({
  id: ['cut', 'combo', 'shave', 'beard'][index], name: service.name, detail: service.detail,
  duration: [60, 90, 45, 40][index], price: [2200, 3200, 1800, 1600][index], image: service.image,
}));
export const barberModels: BarberModel[] = barbers.map((barber, index) => ({
  ...barber, specialty: ['Точная геометрия и классические формы', 'Фейды, переходы и выразительная форма', 'Текстурные стрижки и работа с длиной', 'Королевское бритьё и классический уход'][index],
  experience: [7, 12, 5, 20][index], rating: ['4.9', '5.0', '4.8', '5.0'][index],
  bio: [
    'Любит чистую геометрию и внимательно слушает, как вы укладываете волосы дома. В его кресле классика получает точную, современную форму.',
    'Старший мастер команды. Собирает уверенные фейды и не боится характера — от первого контура до финальной текстуры.',
    'Работает с длиной, движением и естественной текстурой. Помогает найти форму, которая выглядит хорошо не только сразу после кресла.',
    'Хранитель традиций бритья. Горячее полотенце, выверенная техника и спокойный ритм — его собственный язык ремесла.',
  ][index],
  works: gallery.filter((_, i) => i % 4 === index % 4).map((work) => work.image),
}));
export const offerModels = [
  { id: 'first-visit', type: 'ДЕМО-ПРЕДЛОЖЕНИЕ', title: 'Первый визит', description: 'Знакомство с мастером и точная стрижка. Скажите при встрече, что вы впервые у нас.', value: '−10% на первый визит', terms: 'Демонстрационное условие. Не является публичной офертой.' },
  { id: 'classic-set', type: 'КОМПЛЕКТ', title: 'Стрижка + борода', description: 'Два ритуала в одном визите — спокойный способ собрать цельный образ.', value: '3 200 ₽ · 90 минут', terms: 'Условный пакет для демонстрации интерфейса. Оплаты на сайте нет.' },
  { id: 'shave-ritual', type: 'РИТУАЛ', title: 'Время для себя', description: 'Королевское бритьё горячим полотенцем и уход за бородой.', value: 'от 1 600 ₽', terms: 'Условия и цены демонстрационные.' },
];
export const seedReviews = reviews.map((review, index) => ({ ...review, id: `seed-${index}`, rating: 5 }));
export const bookingTimes = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00', '20:30'];
export const demoDisclaimer = 'Демонстрационный проект. Запись, контакты и предложения вымышлены; данные сохраняются только в этом браузере. Никакие платежи не выполняются.';
