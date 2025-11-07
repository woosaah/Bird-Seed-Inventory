import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { products as productsApi } from '../services/api';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productsApi.getAll();
      setProducts(response.data);
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...new Set(products.map(p => p.category).filter(Boolean))];
  const filteredProducts = filter === 'all'
    ? products
    : products.filter(p => p.category === filter);

  const getStockStatus = (quantity, reorderPoint) => {
    if (quantity <= 0) return { label: 'Out of Stock', class: 'badge-cancelled' };
    if (quantity <= reorderPoint) return { label: 'Low Stock', class: 'badge-low' };
    if (quantity <= reorderPoint * 2) return { label: 'In Stock', class: 'badge-medium' };
    return { label: 'In Stock', class: 'badge-good' };
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="container">
          <div className="loading">Loading products...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        <h1 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Our Products</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <div style={{ marginBottom: '2rem' }}>
          <label style={{ marginRight: '1rem', fontWeight: '500' }}>Filter by category:</label>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={filter === cat ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ marginRight: '0.5rem', marginBottom: '0.5rem' }}
            >
              {cat === 'all' ? 'All Products' : cat}
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="card">
            <p>No products available at this time.</p>
          </div>
        ) : (
          <div className="grid">
            {filteredProducts.map(product => {
              const stockStatus = getStockStatus(product.stock_quantity, product.reorder_point);
              return (
                <div key={product.id} className="product-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <h3>{product.name}</h3>
                    <span className={`badge ${stockStatus.class}`}>
                      {stockStatus.label}
                    </span>
                  </div>

                  {product.category && (
                    <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                      {product.category}
                    </p>
                  )}

                  <p className="description">{product.description}</p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                    <div>
                      <div className="price">${product.price.toFixed(2)}</div>
                      <div style={{ color: '#666', fontSize: '0.9rem' }}>
                        {product.bag_size || 'per ' + product.unit}
                      </div>
                    </div>
                  </div>

                  {product.sku && (
                    <p style={{ fontSize: '0.8rem', color: '#999', marginTop: '0.5rem' }}>
                      SKU: {product.sku}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="card" style={{ marginTop: '2rem', textAlign: 'center' }}>
          <h3>Ready to order?</h3>
          <p style={{ marginBottom: '1rem' }}>Fill out our order form and we'll get back to you shortly.</p>
          <Link to="/order">
            <button className="btn btn-primary">Place an Order</button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
