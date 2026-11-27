import { useMemo } from 'react';
import { useStore } from '../context/StoreContext';

export default function OrdersPage() {
  const { orders, navigate } = useStore();

  // Memoize aggregate order statistics
  const orderStats = useMemo(() => {
    const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);
    const totalUnits = orders.reduce(
      (sum, order) => sum + order.items.reduce((acc, item) => acc + item.quantity, 0),
      0
    );
    return { totalSpent, totalUnits };
  }, [orders]);

  return (
    <section className="page-section" aria-labelledby="orders-heading">
      <div className="page-header">
        <div>
          <h1 id="orders-heading">Order History</h1>
          <p className="subtitle">
            {orders.length} order(s) · {orderStats.totalUnits} item(s) · Total spent: $
            {orderStats.totalSpent.toFixed(2)}
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => navigate('catalog')}>
          Continue Shopping
        </button>
      </div>

      <div className="orders-list">
        {orders.map((order) => (
          <article key={order.id} className="order-card">
            <div className="order-top">
              <div>
                <strong>{order.id}</strong>
                <span className="muted"> · {order.date}</span>
              </div>
              <span className={`status-badge ${order.status.toLowerCase()}`}>
                {order.status}
              </span>
            </div>

            <p className="order-customer">
              {order.customerName} ({order.customerEmail}) — {order.shippingAddress}
            </p>

            <ul className="order-items-list">
              {order.items.map((item) => (
                <li key={`${order.id}-${item.id}`}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>

            <div className="order-bottom">
              <span className="muted">
                {order.discount > 0 ? `Promo discount: −$${order.discount.toFixed(2)}` : 'Standard checkout'}
              </span>
              <strong>Total: ${order.total.toFixed(2)}</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
