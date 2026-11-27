import { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import ProductIcon from './ProductIcon';

export default function ProductDetailPage() {
  const { selectedProduct, cart, addToCart, navigate } = useStore();
  const [quantity, setQuantity] = useState(1);

  // useRef to scroll the detail container into view when opening a product
  const detailRef = useRef(null);

  // Reset local quantity and ensure focus/scroll when switching products
  useEffect(() => {
    setQuantity(1);
    detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [selectedProduct.id]);

  const inCartItem = cart.find((item) => item.id === selectedProduct.id);

  return (
    <section ref={detailRef} className="page-section" aria-labelledby="detail-heading">
      <button
        type="button"
        className="back-link"
        onClick={() => navigate('catalog')}
      >
        ← Back to Shop
      </button>

      <div className="detail-card">
        <div className="detail-visual">
          <ProductIcon type={selectedProduct.icon} />
          <span className="category-pill">{selectedProduct.category}</span>
        </div>

        <div className="detail-info">
          <div className="product-meta-row">
            <span className="rating">★ {selectedProduct.rating.toFixed(1)} Rating</span>
            <span className="stock">{selectedProduct.stock} units available</span>
          </div>

          <h1 id="detail-heading">{selectedProduct.name}</h1>
          <p className="detail-price">${selectedProduct.price.toFixed(2)}</p>
          <p className="detail-summary">{selectedProduct.summary}</p>

          <ul className="spec-list">
            {selectedProduct.specs.map((spec) => (
              <li key={spec}>{spec}</li>
            ))}
          </ul>

          <div className="detail-controls">
            <div className="qty-stepper" aria-label="Quantity selector">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(selectedProduct.stock, q + 1))}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn-primary"
              onClick={() => addToCart(selectedProduct, quantity)}
            >
              Add {quantity} to Cart — ${(selectedProduct.price * quantity).toFixed(2)}
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate('cart')}
            >
              Go to Cart {inCartItem ? `(${inCartItem.quantity})` : ''}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
