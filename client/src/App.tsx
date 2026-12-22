import { Suspense, lazy, type ReactNode } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { ScrollProgress } from './components/common/Motion';
import { LoadingBlock } from './components/ui/Feedback';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { PublicLayout } from './components/layout/PublicLayout';
import { RequireAdmin } from './components/layout/RequireAdmin';

/* Public pages — lazily split so the first paint stays light. */
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const Products = lazy(() => import('./pages/Products'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const HowWeWork = lazy(() => import('./pages/HowWeWork'));
const Contact = lazy(() => import('./pages/Contact'));
const AgriculturalExports = lazy(() => import('./pages/AgriculturalExports'));
const NotFound = lazy(() => import('./pages/NotFound'));

/* Admin */
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminEnquiries = lazy(() => import('./pages/admin/AdminEnquiries'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminAccount = lazy(() => import('./pages/admin/AdminAccount'));

function PageFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <LoadingBlock label="Loading" />
    </div>
  );
}

function Public({ children }: { children: ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>;
}

export default function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdmin ? <ScrollProgress /> : null}
      <ScrollToTop />

      <Suspense fallback={<PageFallback />}>
        <Routes>
          {/* Public site */}
          <Route path="/" element={<Public><Home /></Public>} />
          <Route path="/about" element={<Public><About /></Public>} />
          <Route path="/services" element={<Public><Services /></Public>} />
          <Route path="/services/:slug" element={<Public><ServiceDetail /></Public>} />
          <Route path="/products" element={<Public><Products /></Public>} />
          <Route path="/products/:slug" element={<Public><ProductDetail /></Public>} />
          <Route path="/how-we-work" element={<Public><HowWeWork /></Public>} />
          <Route path="/contact" element={<Public><Contact /></Public>} />
          <Route path="/agricultural-exports" element={<Public><AgriculturalExports /></Public>} />

          {/* Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="enquiries" element={<AdminEnquiries />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="account" element={<AdminAccount />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Public><NotFound /></Public>} />
        </Routes>
      </Suspense>
    </>
  );
}
