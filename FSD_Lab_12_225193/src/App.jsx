import { useEffect, useRef } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import Navbar from './components/Navbar';
import CatalogPage from './components/CatalogPage';
import ProductDetailPage from './components/ProductDetailPage';
import CartPage from './components/CartPage';
import OrdersPage from './components/OrdersPage';
import Toast from './components/Toast';
import './App.css';

function AppShell() {
  const { activePage } = useStore();
  const mainRef = useRef(null);

  // Scroll smoothly to top whenever the active SPA page switches
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    mainRef.current?.focus?.();
  }, [activePage]);

  return (
    <div className="app-shell">
      <Navbar />

      <main ref={mainRef} className="main-container">
        {activePage === 'catalog' && <CatalogPage />}
        {activePage === 'details' && <ProductDetailPage />}
        {activePage === 'cart' && <CartPage />}
        {activePage === 'orders' && <OrdersPage />}
      </main>

      <footer className="app-footer">
        <span>ShopLite SPA · Full Stack Development Lab 12 · Hamza Tahir (225193)</span>
      </footer>

      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
