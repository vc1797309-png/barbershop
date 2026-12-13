import { Outlet } from 'react-router-dom';
import { Toaster } from 'sonner';
import RouteSeo from './RouteSeo';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
export default function Layout() {
  return <><RouteSeo /><SiteHeader /><main id="main-content"><Outlet /></main><SiteFooter /><Toaster position="top-right" theme="dark" closeButton /></>;
}
