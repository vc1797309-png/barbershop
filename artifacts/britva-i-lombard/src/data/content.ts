import hero from '../assets/visuals/hero.jpg';
import interior from '../assets/visuals/interior.jpg';
import barberIlya from '../assets/visuals/barber-ilya.jpg';
import barberMaksim from '../assets/visuals/barber-maksim.jpg';
import barberLev from '../assets/visuals/barber-lev.jpg';
import barberViktor from '../assets/visuals/barber-viktor.jpg';
import galleryCut1 from '../assets/visuals/gallery-cut-01.jpg';
import galleryCut2 from '../assets/visuals/gallery-cut-02.jpg';
import galleryCut3 from '../assets/visuals/gallery-cut-03.jpg';
import galleryCut4 from '../assets/visuals/gallery-cut-04.jpg';
import galleryBeard1 from '../assets/visuals/gallery-beard-01.jpg';
import galleryBeard2 from '../assets/visuals/gallery-beard-02.jpg';
import galleryBeard3 from '../assets/visuals/gallery-beard-03.jpg';
import galleryBeard4 from '../assets/visuals/gallery-beard-04.jpg';
import serviceHaircut from '../assets/visuals/service-haircut.jpg';
import serviceBeard from '../assets/visuals/service-beard.jpg';
import serviceShave from '../assets/visuals/service-shave.jpg';
import serviceRitual from '../assets/visuals/service-ritual.jpg';

export const images = { hero, interior, serviceHaircut, serviceBeard, serviceShave, serviceRitual };
export const barbers = [
  { slug: 'ilya-morozov', name: 'Илья Морозов', role: 'Барбер · 7 лет', style: 'Точная геометрия и спокойная классика', image: barberIlya },
  { slug: 'maksim-volkov', name: 'Максим Волков', role: 'Старший барбер · 12 лет', style: 'Фейды, форма и характер', image: barberMaksim },
  { slug: 'lev-sokolov', name: 'Лев Соколов', role: 'Барбер · 5 лет', style: 'Современная длина и текстура', image: barberLev },
  { slug: 'viktor-baranov', name: 'Виктор Баранов', role: 'Барбер · 20 лет', style: 'Бритьё и традиции ремесла', image: barberViktor },
];
export const services = [
  { name: 'Стрижка', detail: 'Форма, которая держится и отрастает красиво.', duration: '60 мин', price: '2 200 ₽', image: serviceHaircut },
  { name: 'Стрижка + борода', detail: 'Собранный образ от висков до контура.', duration: '90 мин', price: '3 200 ₽', image: serviceBeard },
  { name: 'Королевское бритьё', detail: 'Горячее полотенце, опасная бритва, тишина.', duration: '45 мин', price: '1 800 ₽', image: serviceShave },
  { name: 'Уход за бородой', detail: 'Контур, длина и масло по делу.', duration: '40 мин', price: '1 600 ₽', image: serviceRitual },
];
export const gallery = [
  { image: galleryCut1, title: 'Чистый переход', tag: 'Стрижка', barberSlug: 'ilya-morozov' }, { image: galleryBeard1, title: 'Линия характера', tag: 'Борода', barberSlug: 'viktor-baranov' },
  { image: galleryCut2, title: 'Классика с объёмом', tag: 'Стрижка', barberSlug: 'maksim-volkov' }, { image: galleryBeard2, title: 'Точность контура', tag: 'Борода', barberSlug: 'lev-sokolov' },
  { image: galleryCut3, title: 'Фейд без компромиссов', tag: 'Стрижка', barberSlug: 'maksim-volkov' }, { image: galleryBeard3, title: 'Ритуал бритья', tag: 'Бритьё', barberSlug: 'viktor-baranov' },
  { image: galleryCut4, title: 'Текстура и форма', tag: 'Стрижка', barberSlug: 'lev-sokolov' }, { image: galleryBeard4, title: 'Собранный силуэт', tag: 'Борода', barberSlug: 'ilya-morozov' },
];
export const reviews = [
  { name: 'Андрей К.', text: 'Не просто подстригли — услышали, что мне нужно. Форма держится отлично, вернусь.', date: '12 апреля 2025' },
  { name: 'Денис Р.', text: 'Редкое место, где не торопят. Кресло, горячее полотенце и мастерство — всё на месте.', date: '04 апреля 2025' },
  { name: 'Михаил С.', text: 'Заходил на стрижку, остался на разговор. Очень точная работа и своя атмосфера.', date: '27 марта 2025' },
];
export const contact = {
  address: 'г. Омск, ул. Ленина, 18',
  phone: '+7 (3812) 55-42-18',
  hours: 'Ежедневно · 10:00—22:00',
  notice: 'Демо-адрес и телефон для макета. Контакты вымышлены и не подтверждены.',
};
