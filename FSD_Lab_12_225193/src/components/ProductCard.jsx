import { memo } from 'react';
import ProductIcon from './ProductIcon';

const ProductCard = memo(function ProductCard({
  product,
  inCartQty,
  onAddToCart,
  onOpenProduct,
}) {
  return (
    <article className="product-card">
      <button
        type="button"
        className="product-thumb"
        onClick={() => onOpenProduct(product.id)}
        aria-label={`View details for ${product.name}`}
      >
        <ProductIcon type={product.icon} />
        <span className="category-pill">{product.category}</span>
      </button>

      <div className="product-body">
        <div className="product-meta-row">
          <span className="rating">★ {product.rating.toFixed(1)}</span>
          <span className="stock">{product.stock} in stock</span>
        </div>

        <h3 className="product-title">
          <button
            type="button"
            className="title-link"
            onClick={() => onOpenProduct(product.id)}
          >
            {product.name}
          </button>
        </h3>

        <p className="product-summary">{product.summary}</p>
      </div>

      <div className="product-footer">
        <span className="price">${product.price.toFixed(2)}</span>
        <div className="card-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onOpenProduct(product.id)}
          >
            Details
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => onAddToCart(product, 1)}
          >
            {inCartQty > 0 ? `Add (${inCartQty})` : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
});

export default ProductCard;
