import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from 'react';
import { products, sampleOrders } from '../data/products';

const StoreContext = createContext(null);

const STORAGE_KEYS = {
  cart: 'shoplite_cart_v1',
  orders: 'shoplite_orders_v1',
  theme: 'shoplite_theme_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { product, quantity = 1 } = action.payload;
      const existing = state.find((item) => item.id === product.id);
      if (existing) {
        return state.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) }
            : item
        );
      }
      return [
        ...state,
        {
          id: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          stock: product.stock,
          icon: product.icon,
          quantity: Math.min(product.stock, quantity),
        },
      ];
    }
    case 'INCREMENT_QTY':
      return state.map((item) =>
        item.id === action.payload
          ? { ...item, quantity: Math.min(item.stock, item.quantity + 1) }
          : item
      );
    case 'DECREMENT_QTY':
      return state
        .map((item) =>
          item.id === action.payload ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0);
    case 'REMOVE_ITEM':
      return state.filter((item) => item.id !== action.payload);
    case 'CLEAR_CART':
      return [];
    default:
      return state;
  }
}

export function StoreProvider({ children }) {
  // Navigation and UI state (useState)
  const [activePage, setActivePage] = useState('catalog');
  const [selectedProductId, setSelectedProductId] = useState(products[0].id);
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.orders, sampleOrders));
  const [toast, setToast] = useState(null);

  // Cart state managed with useReducer
  const [cart, dispatchCart] = useReducer(cartReducer, [], () =>
    readStorage(STORAGE_KEYS.cart, [])
  );

  // Memoized cart totals (useMemo)
  const cartSummary = useMemo(() => {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { totalItems, subtotal };
  }, [cart]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0],
    [selectedProductId]
  );

  // Side effect 1: persist cart in localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  // Side effect 2: persist orders in localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  // Side effect 3: apply theme attribute & update document title
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);

    const pageTitles = {
      catalog: 'Shop',
      details: selectedProduct.name,
      cart: 'Cart',
      orders: 'Orders',
    };
    const label = pageTitles[activePage] || 'Shop';
    document.title =
      cartSummary.totalItems > 0
        ? `ShopLite — ${label} (${cartSummary.totalItems})`
        : `ShopLite — ${label}`;
  }, [theme, activePage, selectedProduct.name, cartSummary.totalItems]);

  // Side effect 4: auto-dismiss toast notification with cleanup timer
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Memoized action callbacks (useCallback)
  const showToast = useCallback((message) => {
    setToast({ id: Date.now(), message });
  }, []);

  const navigate = useCallback((page) => {
    setActivePage(page);
  }, []);

  const openProduct = useCallback((productId) => {
    setSelectedProductId(productId);
    setActivePage('details');
  }, []);

  const addToCart = useCallback(
    (product, quantity = 1) => {
      dispatchCart({ type: 'ADD_ITEM', payload: { product, quantity } });
      showToast(`Added "${product.name}" to cart`);
    },
    [showToast]
  );

  const incrementQty = useCallback((productId) => {
    dispatchCart({ type: 'INCREMENT_QTY', payload: productId });
  }, []);

  const decrementQty = useCallback((productId) => {
    dispatchCart({ type: 'DECREMENT_QTY', payload: productId });
  }, []);

  const removeItem = useCallback(
    (productId, productName) => {
      dispatchCart({ type: 'REMOVE_ITEM', payload: productId });
      showToast(`Removed "${productName}" from cart`);
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    dispatchCart({ type: 'CLEAR_CART' });
    showToast('Cart cleared');
  }, [showToast]);

  const placeOrder = useCallback(
    ({ customerName, customerEmail, shippingAddress, subtotal, discount, shipping, total }) => {
      const newOrder = {
        id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().slice(0, 10),
        customerName,
        customerEmail,
        shippingAddress,
        items: cart.map(({ id, name, price, quantity }) => ({ id, name, price, quantity })),
        subtotal,
        discount,
        shipping,
        total,
        status: 'Confirmed',
      };
      setOrders((prev) => [newOrder, ...prev]);
      dispatchCart({ type: 'CLEAR_CART' });
      setActivePage('orders');
      showToast(`Order ${newOrder.id} placed successfully`);
      return newOrder;
    },
    [cart, showToast]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const value = useMemo(
    () => ({
      products,
      activePage,
      selectedProduct,
      theme,
      cart,
      cartSummary,
      orders,
      toast,
      navigate,
      openProduct,
      addToCart,
      incrementQty,
      decrementQty,
      removeItem,
      clearCart,
      placeOrder,
      toggleTheme,
    }),
    [
      activePage,
      selectedProduct,
      theme,
      cart,
      cartSummary,
      orders,
      toast,
      navigate,
      openProduct,
      addToCart,
      incrementQty,
      decrementQty,
      removeItem,
      clearCart,
      placeOrder,
      toggleTheme,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
