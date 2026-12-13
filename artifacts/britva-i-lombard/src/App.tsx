import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { ThemeProvider } from './context/ThemeContext';
import './styles.css';

const Home = lazy(() => import('./pages/Home'));
const PlaceholderPage = lazy(() => import('./pages/PlaceholderPage'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageSkeleton() {
  return <div className="page-skeleton" role="status" aria-label="Загружаем страницу" data-testid="status-page-loading">
    <div className="skeleton-line skeleton-short" /><div className="skeleton-line skeleton-title" /><div className="skeleton-line skeleton-copy" /><span>Загружаем страницу</span>
  </div>;
}

function App() {
  return <ThemeProvider><BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
    <a className="skip-link" href="#main-content">Перейти к содержанию</a>
    <Suspense fallback={<PageSkeleton />}><Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<PlaceholderPage />} />
        <Route path="/masters" element={<PlaceholderPage />} />
        <Route path="/masters/:slug" element={<PlaceholderPage master />} />
        <Route path="/booking" element={<PlaceholderPage />} />
        <Route path="/gallery" element={<PlaceholderPage />} />
        <Route path="/reviews" element={<PlaceholderPage />} />
        <Route path="/offers" element={<PlaceholderPage />} />
        <Route path="/contacts" element={<PlaceholderPage />} />
        <Route path="/account" element={<PlaceholderPage />} />
        <Route path="/admin" element={<PlaceholderPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes></Suspense>
  </BrowserRouter></ThemeProvider>;
}

export default App;
