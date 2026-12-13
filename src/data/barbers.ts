import { barbers, gallery } from './content';

export type BarberModel = {
  slug: string;
  name: string;
  role: string;
  style: string;
  image: string;
  specialty: string;
  experience: number;
  rating: string;
  reviewCount: number;
  bio: string;
  workDays: number[];
  works: string[];
};

const roles = ['Барбер', 'Старший барбер', 'Барбер', 'Топ-барбер'];
const specialties = [
  'Классика и точная геометрия',
  'Фейды и переходы',
  'Текстурные стрижки и работа с длиной',
  'Бороды и королевское бритьё',
];
const bios = [
  'Любит чистую геометрию и внимательно слушает, как вы укладываете волосы дома. В его кресле классика получает точную современную форму.',
  'Старший мастер команды. Собирает уверенные фейды и не боится характера — от первого контура до финальной текстуры.',
  'Работает с длиной, движением и естественной текстурой. Помогает найти форму, которая хорошо выглядит не только сразу после кресла.',
  'Хранитель традиций бритья. Горячее полотенце, выверенная техника и спокойный ритм — его собственный язык ремесла.',
];
const schedules = [
  [1, 2, 3, 5, 6],
  [2, 3, 4, 5, 6],
  [0, 1, 3, 4, 5],
  [0, 1, 2, 4, 5, 6],
];
const experiences = [7, 12, 5, 20];
const ratings = ['4.9', '5.0', '4.8', '5.0'];
const reviewCounts = [38, 54, 26, 61];

export const barberData: BarberModel[] = barbers.map((barber, index) => ({
  ...barber,
  role: roles[index],
  specialty: specialties[index],
  experience: experiences[index],
  rating: ratings[index],
  reviewCount: reviewCounts[index],
  bio: bios[index],
  workDays: schedules[index],
  works: Array.from({ length: 4 }, (_, workIndex) =>
    gallery[(index * 2 + workIndex * 3) % gallery.length].image,
  ),
}));
