import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SiteLayout } from './components/SiteLayout';
import { PageSkeleton } from './components/PageSkeleton';

const Home = lazy(() => import('./pages/Home'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Catalog = lazy(() => import('./pages/PlaceholderPage').then((module) => ({ default: () => <module.PlaceholderPage kind="catalog" /> })));
const Product = lazy(() => import('./pages/PlaceholderPage').then((module) => ({ default: () => <module.PlaceholderPage kind="product" /> })));
const Service = lazy(() => import('./pages/PlaceholderPage').then((module) => ({ default: () => <module.PlaceholderPage kind="service" /> })));
const Booking = lazy(() => import('./pages/PlaceholderPage').then((module) => ({ default: () => <module.PlaceholderPage kind="booking" /> })));
const Cart = lazy(() => import('./pages/PlaceholderPage').then((module) => ({ default: () => <module.PlaceholderPage kind="cart" /> })));
const Favorites = lazy(() => import('./pages/PlaceholderPage').then((module) => ({ default: () => <module.PlaceholderPage kind="favorites" /> })));
const Compare = lazy(() => import('./pages/PlaceholderPage').then((module) => ({ default: () => <module.PlaceholderPage kind="compare" /> })));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/service" element={<Service />} />
            <Route path="/booking" element={<Booking />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
