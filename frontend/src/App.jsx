import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AuthDrawer from './components/AuthDrawer';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Collections from './pages/Collections';
import About from './pages/About';
import Contact from './pages/Contact';
import Checkout from './pages/Checkout';
import Policy from './pages/Policy';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminProductForm from './pages/admin/AdminProductForm';
import AdminOrders from './pages/admin/AdminOrders';
import AdminKiotViet from './pages/admin/AdminKiotViet';
import AdminCategories from './pages/admin/AdminCategories';
import AdminCollections from './pages/admin/AdminCollections';
import AdminSettings from './pages/admin/AdminSettings';
import AdminHomeContent from './pages/admin/AdminHomeContent';
import AdminAboutContent from './pages/admin/AdminAboutContent';
import AdminContactContent from './pages/admin/AdminContactContent';
import AdminMessages from './pages/admin/AdminMessages';
import AdminPayment from './pages/admin/AdminPayment';
import AdminLayout from './pages/admin/AdminLayout';
import { AdminProvider } from './context/AdminContext';
import { UserProvider } from './context/UserContext';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <AdminProvider>
      <UserProvider>
      <ScrollToTop />
      {!isAdmin && <Navbar />}
      {!isAdmin && <CartDrawer />}
      {!isAdmin && <AuthDrawer />}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/san-pham" element={<Products />} />
          <Route path="/san-pham/:slug" element={<ProductDetail />} />
          <Route path="/bo-suu-tap/:slug" element={<Collections />} />
          <Route path="/ve-chung-toi" element={<About />} />
          <Route path="/lien-he" element={<Contact />} />
          <Route path="/thanh-toan" element={<Checkout />} />
          <Route path="/chinh-sach-doi-tra" element={<Policy kind="returns" />} />
          <Route path="/huong-dan-su-dung" element={<Policy kind="guide" />} />
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
          <Route path="/admin/products" element={<AdminLayout><AdminProducts /></AdminLayout>} />
          <Route path="/admin/products/new" element={<AdminLayout><AdminProductForm /></AdminLayout>} />
          <Route path="/admin/products/:id/edit" element={<AdminLayout><AdminProductForm /></AdminLayout>} />
          <Route path="/admin/orders" element={<AdminLayout><AdminOrders /></AdminLayout>} />
          <Route path="/admin/categories" element={<AdminLayout><AdminCategories /></AdminLayout>} />
          <Route path="/admin/collections" element={<AdminLayout><AdminCollections /></AdminLayout>} />
          <Route path="/admin/settings" element={<AdminLayout><AdminSettings /></AdminLayout>} />
          <Route path="/admin/content/home" element={<AdminLayout><AdminHomeContent /></AdminLayout>} />
          <Route path="/admin/content/about" element={<AdminLayout><AdminAboutContent /></AdminLayout>} />
          <Route path="/admin/content/contact" element={<AdminLayout><AdminContactContent /></AdminLayout>} />
          <Route path="/admin/messages" element={<AdminLayout><AdminMessages /></AdminLayout>} />
          <Route path="/admin/payment" element={<AdminLayout><AdminPayment /></AdminLayout>} />
          <Route path="/admin/kiotviet" element={<AdminLayout><AdminKiotViet /></AdminLayout>} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
      </UserProvider>
    </AdminProvider>
  );
}
