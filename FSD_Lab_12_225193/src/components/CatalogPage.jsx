import { useEffect, useMemo, useRef, useState } from 'react';
import { categories } from '../data/products';
import { useStore } from '../context/StoreContext';
import ProductCard from './ProductCard';

export default function CatalogPage() {
  const { products, cart, addToCart, openProduct } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  // useRef to access and focus the search input DOM node directly
  const searchInputRef = useRef(null);

  // useEffect for global '/' shortcut to focus the search input with cleanup
  useEffect(() => {
    const handleKeyDown = (event) => {
      const tag = document.activeElement?.tagName;
      if (event.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Lookup map of productId -> quantity in cart (memoized)
  const cartQtyMap = useMemo(() => {
    const map = new Map();
    cart.forEach((item) => map.set(item.id, item.quantity));
    return map;
  }, [cart]);

  // Memoized filtering & sorting so catalog calculations run only when inputs change
  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch =
        term === '' ||
        product.name.toLowerCase().includes(term) ||
        product.summary.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [products, searchTerm, selectedCategory, sortBy]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSortBy('featured');
    searchInputRef.current?.focus();
  };

  return (
    <section className="page-section" aria-labelledby="catalog-heading">
      <div className="page-header">
        <div>
          <h1 id="catalog-heading">Tech & Desk Store</h1>
          <p className="subtitle">
            Browse curated essentials. Press <kbd>/</kbd> or click Quick Focus to jump to search.
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => searchInputRef.current?.focus()}
        >
          Focus Search (/)
        </button>
      </div>

      <div className="toolbar">
        <div className="search-wrap">
          <input
            ref={searchInputRef}
            type="search"
            className="input"
            placeholder="Search products by name or feature..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search products"
          />
          {searchTerm && (
            <button
              type="button"
              className="clear-btn"
              onClick={() => {
                setSearchTerm('');
                searchInputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <select
          className="select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort products"
        >
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      <div className="category-bar" role="tablist" aria-label="Product categories">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat}
            className={`chip ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
        <span className="result-count">
          Showing {filteredProducts.length} of {products.length}
        </span>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="empty-card">
          <h3>No matching products</h3>
          <p>Try a different keyword or reset the active category filter.</p>
          <button type="button" className="btn-primary" onClick={handleResetFilters}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              inCartQty={cartQtyMap.get(product.id) || 0}
              onAddToCart={addToCart}
              onOpenProduct={openProduct}
            />
          ))}
        </div>
      )}
    </section>
  );
}
