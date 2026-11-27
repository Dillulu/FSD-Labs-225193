import { useMemo, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import ProductIcon from './ProductIcon';

export default function CartPage() {
  const {
    cart,
    cartSummary,
    incrementQty,
    decrementQty,
    removeItem,
    clearCart,
    placeOrder,
    navigate,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(false);
  const [promoError, setPromoError] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [formError, setFormError] = useState('');

  // useRef hooks for focusing invalid form inputs or promo field directly via DOM
  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const addressInputRef = useRef(null);

  // useMemo for order pricing breakdown
  const pricing = useMemo(() => {
    const subtotal = cartSummary.subtotal;
    const discount = appliedPromo ? subtotal * 0.1 : 0;
    const afterDiscount = subtotal - discount;
    const shipping = subtotal === 0 || afterDiscount >= 75 ? 0 : 6.0;
    const total = afterDiscount + shipping;
    return { subtotal, discount, shipping, total };
  }, [cartSummary.subtotal, appliedPromo]);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === 'SAVE10') {
      setAppliedPromo(true);
      setPromoError('');
    } else {
      setAppliedPromo(false);
      setPromoError('Invalid code. Try SAVE10 for 10% off.');
    }
  };

  const handleCheckout = (e) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('Please enter your full name.');
      nameInputRef.current?.focus();
      return;
    }
    if (!customerEmail.includes('@')) {
      setFormError('Please enter a valid email address.');
      emailInputRef.current?.focus();
      return;
    }
    if (shippingAddress.trim().length < 5) {
      setFormError('Please enter a complete shipping address.');
      addressInputRef.current?.focus();
      return;
    }

    setFormError('');
    placeOrder({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      shippingAddress: shippingAddress.trim(),
      ...pricing,
    });
  };

  if (cart.length === 0) {
    return (
      <section className="page-section" aria-labelledby="cart-heading">
        <div className="page-header">
          <h1 id="cart-heading">Shopping Cart</h1>
        </div>
        <div className="empty-card">
          <h3>Your cart is empty</h3>
          <p>Add items from the storefront to manage quantities and checkout.</p>
          <button type="button" className="btn-primary" onClick={() => navigate('catalog')}>
            Browse Store
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section" aria-labelledby="cart-heading">
      <div className="page-header">
        <div>
          <h1 id="cart-heading">Shopping Cart ({cartSummary.totalItems} items)</h1>
          <p className="subtitle">Free shipping on orders $75+. Use code SAVE10 for 10% off.</p>
        </div>
        <button type="button" className="btn-danger-outline" onClick={clearCart}>
          Clear Cart
        </button>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((item) => (
            <div key={item.id} className="cart-item">
              <div className="cart-item-icon">
                <ProductIcon type={item.icon} />
              </div>

              <div className="cart-item-info">
                <h3>{item.name}</h3>
                <span className="muted">
                  {item.category} · ${item.price.toFixed(2)} each
                </span>
              </div>

              <div className="qty-stepper">
                <button
                  type="button"
                  onClick={() => decrementQty(item.id)}
                  aria-label={`Decrease ${item.name} quantity`}
                >
                  −
                </button>
                <span>{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => incrementQty(item.id)}
                  aria-label={`Increase ${item.name} quantity`}
                >
                  +
                </button>
              </div>

              <div className="cart-item-total">
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                <button
                  type="button"
                  className="text-danger"
                  onClick={() => removeItem(item.id, item.name)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="summary-card">
          <h2>Order Summary</h2>

          <form className="promo-form" onSubmit={handleApplyPromo}>
            <input
              type="text"
              className="input"
              placeholder="Promo code (SAVE10)"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              aria-label="Promo code"
            />
            <button type="submit" className="btn-secondary">
              Apply
            </button>
          </form>
          {appliedPromo && <p className="success-text">SAVE10 applied — 10% discount active.</p>}
          {promoError && <p className="error-text">{promoError}</p>}

          <dl className="totals-list">
            <div>
              <dt>Subtotal</dt>
              <dd>${pricing.subtotal.toFixed(2)}</dd>
            </div>
            <div>
              <dt>Discount</dt>
              <dd>−${pricing.discount.toFixed(2)}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd>{pricing.shipping === 0 ? 'Free' : `$${pricing.shipping.toFixed(2)}`}</dd>
            </div>
            <div className="grand-total">
              <dt>Total</dt>
              <dd>${pricing.total.toFixed(2)}</dd>
            </div>
          </dl>

          <form className="checkout-form" onSubmit={handleCheckout} noValidate>
            <h3>Shipping Details</h3>

            <label className="field">
              <span>Full Name</span>
              <input
                ref={nameInputRef}
                type="text"
                className="input"
                placeholder="Hamza Tahir"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </label>

            <label className="field">
              <span>Email</span>
              <input
                ref={emailInputRef}
                type="email"
                className="input"
                placeholder="hamza@example.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </label>

            <label className="field">
              <span>Address</span>
              <input
                ref={addressInputRef}
                type="text"
                className="input"
                placeholder="Air University Kamra Campus"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
              />
            </label>

            {formError && <p className="error-text">{formError}</p>}

            <button type="submit" className="btn-primary full-width">
              Place Order (${pricing.total.toFixed(2)})
            </button>
          </form>
        </aside>
      </div>
    </section>
  );
}
