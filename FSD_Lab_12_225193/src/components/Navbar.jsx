import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const { activePage, navigate, cartSummary, orders, theme, toggleTheme } = useStore();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="brand"
          onClick={() => navigate('catalog')}
        >
          <span className="brand-mark">SL</span>
          <span>
            <strong>ShopLite</strong>
            <small>React Hooks Storefront</small>
          </span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-link ${activePage === 'catalog' || activePage === 'details' ? 'active' : ''}`}
            onClick={() => navigate('catalog')}
          >
            Shop
          </button>

          <button
            type="button"
            className={`nav-link ${activePage === 'cart' ? 'active' : ''}`}
            onClick={() => navigate('cart')}
          >
            Cart
            {cartSummary.totalItems > 0 && (
              <span className="nav-badge">{cartSummary.totalItems}</span>
            )}
          </button>

          <button
            type="button"
            className={`nav-link ${activePage === 'orders' ? 'active' : ''}`}
            onClick={() => navigate('orders')}
          >
            Orders
            <span className="nav-badge secondary">{orders.length}</span>
          </button>
        </nav>

        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
        </button>
      </div>
    </header>
  );
}
