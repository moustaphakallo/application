import { Route, Routes } from 'react-router-dom';
import { Mail, MessageCircle } from 'lucide-react';
import { AdminRoute, GuestRoute, Navbar, ProtectedRoute } from './components';
import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import WalletPage from './pages/WalletPage';
import FundWalletPage from './pages/FundWalletPage';
import SendMoneyPage from './pages/SendMoneyPage';
import TransactionsPage from './pages/TransactionsPage';
import ReceiptPage from './pages/ReceiptPage';
import MyOrdersPage from './pages/MyOrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminProductsPage from './pages/AdminProductsPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminTransactionsPage from './pages/AdminTransactionsPage';
import NotFoundPage from './pages/NotFoundPage';
import { storeEmail, storeWhatsAppContacts } from './data/storeContacts';

const protectedPage = (Page) => <ProtectedRoute><Page /></ProtectedRoute>;
const adminPage = (Page) => <AdminRoute><Page /></AdminRoute>;

export default function App() {
  return <div className="app-shell">
    <Navbar />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/products/:id" element={<ProductPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
      <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
      <Route path="/wallet" element={protectedPage(WalletPage)} />
      <Route path="/wallet/fund" element={protectedPage(FundWalletPage)} />
      <Route path="/wallet/send" element={protectedPage(SendMoneyPage)} />
      <Route path="/transactions" element={protectedPage(TransactionsPage)} />
      <Route path="/transactions/:reference" element={protectedPage(ReceiptPage)} />
      <Route path="/orders" element={protectedPage(MyOrdersPage)} />
      <Route path="/orders/:id" element={protectedPage(OrderDetailPage)} />
      <Route path="/admin" element={adminPage(AdminDashboardPage)} />
      <Route path="/admin/products" element={adminPage(AdminProductsPage)} />
      <Route path="/admin/orders" element={adminPage(AdminOrdersPage)} />
      <Route path="/admin/users" element={adminPage(AdminUsersPage)} />
      <Route path="/admin/transactions" element={adminPage(AdminTransactionsPage)} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    <footer className="site-footer">
      <span>© {new Date().getFullYear()} PocketShop</span>
      <nav className="footer-contacts" aria-label="Contact">
        {storeWhatsAppContacts.map((contact) => <a key={contact.phone} href={`https://wa.me/${contact.phone}`} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={14} aria-hidden="true" /> {contact.label}
        </a>)}
        <a href={`mailto:${storeEmail.address}`}>
          <Mail size={14} aria-hidden="true" /> {storeEmail.label}
        </a>
      </nav>
      <span>Good things, right in your pocket.</span>
    </footer>
  </div>;
}
