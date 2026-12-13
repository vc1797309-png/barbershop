import RouteIntro from '../components/RouteIntro';
import { useLocalData } from '../hooks/useLocalData';

export default function Admin() {
  const { bookings, reviews, updateBookingStatus, deleteBooking, deleteReview } = useLocalData();
  return <div className="route-page"><RouteIntro eyebrow="Демонстрационная панель" title="Только для макета." copy="Незащищённая локальная панель. Не использовать для реального бизнеса и не хранить реальные данные." />
    <span className="admin-label">Не защищена · только localStorage этого браузера</span>
    <div className="admin-stack"><section><h2 className="display-font" style={{ fontSize: 35 }}>Локальные записи · {bookings.length}</h2>{bookings.length ? <div className="table-wrap"><table className="admin-table"><thead><tr><th>Номер / гость</th><th>Визит</th><th>Мастер</th><th>Статус</th><th>Действие</th></tr></thead><tbody>{bookings.map((item) => <tr key={item.id}><td>{item.number}<br />{item.name} · {item.phone}</td><td>{item.date} · {item.time}<br />{item.serviceName}</td><td>{item.barberName}</td><td><select aria-label={`Статус записи ${item.number}`} value={item.status} onChange={(e) => updateBookingStatus(item.id, e.target.value as 'confirmed' | 'cancelled' | 'completed')}><option value="confirmed">Подтверждена</option><option value="cancelled">Отменена</option><option value="completed">Завершена</option></select></td><td><button className="button-danger" onClick={() => { if (window.confirm(`Удалить запись ${item.number} из локальных данных?`)) deleteBooking(item.id); }}>Удалить</button></td></tr>)}</tbody></table></div> : <div className="empty-state">Локальных записей пока нет. Создайте тестовую запись на странице бронирования.</div>}</section>
      <section><h2 className="display-font" style={{ fontSize: 35 }}>Отзывы этого браузера · {reviews.length}</h2>{reviews.length ? reviews.map((review) => <article className="record-row" key={review.id}><div><strong>{review.name} · {'★'.repeat(review.rating)}</strong><span>{review.text}</span><small>{review.date}</small></div><button className="button-danger" onClick={() => { if (window.confirm('Удалить локальный отзыв?')) deleteReview(review.id); }}>Удалить</button></article>) : <div className="empty-state">Локальных отзывов пока нет.</div>}</section>
    </div>
  </div>;
}
