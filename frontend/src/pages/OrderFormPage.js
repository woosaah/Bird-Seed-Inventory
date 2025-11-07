import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { products as productsApi, orders as ordersApi } from '../services/api';

const OrderFormPage = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    customer_location: '',
    notes: ''
  });

  const [orderItems, setOrderItems] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await productsApi.getAll();
      setProducts(response.data.filter(p => p.stock_quantity > 0));
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const addItem = () => {
    setOrderItems([...orderItems, { product_id: '', quantity: 1 }]);
  };

  const removeItem = (index) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    const newItems = [...orderItems];
    newItems[index][field] = value;
    setOrderItems(newItems);
  };

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => {
      const product = products.find(p => p.id === parseInt(item.product_id));
      if (product && item.quantity) {
        return total + (product.price * parseFloat(item.quantity));
      }
      return total;
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!formData.customer_name || !formData.customer_phone) {
      setError('Name and phone number are required');
      return;
    }

    if (orderItems.length === 0) {
      setError('Please add at least one item to your order');
      return;
    }

    const validItems = orderItems.filter(item => item.product_id && item.quantity > 0);
    if (validItems.length === 0) {
      setError('Please select products and quantities');
      return;
    }

    try {
      setSubmitting(true);
      await ordersApi.create({
        ...formData,
        items: validItems
      });

      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit order');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="container">
          <div className="loading">Loading...</div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div>
        <Navbar />
        <div className="container">
          <div className="card" style={{ marginTop: '2rem', textAlign: 'center' }}>
            <h2 style={{ color: '#28a745' }}>Order Submitted Successfully!</h2>
            <p style={{ fontSize: '1.1rem', marginTop: '1rem' }}>
              Thank you for your order. We'll be in touch soon to confirm details.
            </p>
            {formData.customer_email && (
              <p style={{ color: '#666', marginTop: '0.5rem' }}>
                A confirmation email has been sent to {formData.customer_email}
              </p>
            )}
            <p style={{ marginTop: '1.5rem' }}>Redirecting to home page...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        <h1 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Place an Order</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="card">
            <h2>Your Details</h2>

            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="customer_email"
                value={formData.customer_email}
                onChange={handleInputChange}
                placeholder="For order confirmation"
              />
            </div>

            <div className="form-group">
              <label>Phone *</label>
              <input
                type="tel"
                name="customer_phone"
                value={formData.customer_phone}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                name="customer_location"
                value={formData.customer_location}
                onChange={handleInputChange}
                placeholder="e.g., Rangiora, Christchurch"
              />
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2>Order Items</h2>
              <button type="button" onClick={addItem} className="btn btn-secondary">
                Add Item
              </button>
            </div>

            {orderItems.length === 0 ? (
              <p style={{ color: '#666', marginTop: '1rem' }}>
                No items added yet. Click "Add Item" to start building your order.
              </p>
            ) : (
              <div style={{ marginTop: '1rem' }}>
                {orderItems.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '2fr 1fr auto',
                      gap: '1rem',
                      marginBottom: '1rem',
                      padding: '1rem',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '4px'
                    }}
                  >
                    <select
                      value={item.product_id}
                      onChange={(e) => updateItem(index, 'product_id', e.target.value)}
                      required
                    >
                      <option value="">Select product...</option>
                      {products.map(product => (
                        <option key={product.id} value={product.id}>
                          {product.name} - ${product.price.toFixed(2)} ({product.bag_size || product.unit})
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min="1"
                      step="0.1"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                      placeholder="Quantity"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="btn btn-danger"
                    >
                      Remove
                    </button>
                  </div>
                ))}

                <div style={{ textAlign: 'right', marginTop: '1rem', fontSize: '1.2rem', fontWeight: 'bold' }}>
                  Total: ${calculateTotal().toFixed(2)}
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h2>Additional Notes</h2>
            <div className="form-group">
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="Any special requests or delivery instructions?"
                rows="4"
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginBottom: '2rem' }}>
            <button type="button" onClick={() => navigate('/')} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderFormPage;
