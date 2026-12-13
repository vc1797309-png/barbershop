import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { ThemeProvider } from './context/ThemeContext';
import { LocalDataProvider } from './context/LocalDataContext';
import './styles.css';

const Home = lazy(() => import('./pages/Home'));
const Services = lazy(() => import('./pages/Services'));
const Masters = lazy(() => import('./pages/Masters'));
const MasterDetail = lazy(() => import('./pages/MasterDetail'));
const Booking = lazy(() => import('./pages/Booking'));
const BookingConfirmed = lazy(() => import('./pages/BookingConfirmed'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Reviews = lazy(() => import('./pages/Reviews'));
const Offers = lazy(() => import('./pages/Offers'));
const Contacts = lazy(() => import('./pages/Contacts'));
const Account = lazy(() => import('./pages/Account'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageSkeleton() {
  return <div className="page-skeleton" role="status" aria-label="Загружаем страницу" data-testid="status-page-loading">
    <div className="skeleton-line skeleton-short" /><div className="skeleton-line skeleton-title" /><div className="skeleton-line skeleton-copy" /><span>Загружаем страницу</span>
  </div>;
}

function App() {
  return <ThemeProvider><LocalDataProvider><BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
    <a className="skip-link" href="#main-content">Перейти к содержанию</a>
    <Suspense fallback={<PageSkeleton />}><Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/masters" element={<Masters />} />
        <Route path="/masters/:slug" element={<MasterDetail />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/booking/confirmed/:id" element={<BookingConfirmed />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/offers" element={<Offers />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/account" element={<Account />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes></Suspense>
  </BrowserRouter></LocalDataProvider></ThemeProvider>;
}

export default App;
