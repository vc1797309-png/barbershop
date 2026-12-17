// НАСТРОЙКИ САЙТА: контакты и ссылки — демонстрационные значения.
export const siteSettings = {
  contact: {
    address: 'г. Омск, ул. Ленина, 18',
    phone: '+7 (3812) 55-42-18',
    email: '',
    hours: 'Ежедневно · 10:00—22:00',
    notice: 'Демо-адрес и телефон для макета. Контакты вымышлены и не подтверждены.',
  },
  openingHours: {
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '10:00',
    closes: '22:00',
  },
  mapUrl: 'https://2gis.ru/omsk/search/%D0%9E%D0%BC%D1%81%D0%BA%2C%20%D1%83%D0%BB.%20%D0%9B%D0%B5%D0%BD%D0%B8%D0%BD%D0%B0%2C%2018',
  socialLinks: [
    { label: 'Instagram', url: 'https://www.instagram.com/' },
  ],
} as const;
