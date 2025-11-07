import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from '../../components/Navbar';
import { orders as ordersApi } from '../../services/api';

const AdminOrders = () => {
  const { logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await ordersApi.getAll();
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewOrderDetails = async (orderId) => {
    try {
      const response = await ordersApi.getById(orderId);
      setSelectedOrder(response.data);
      setShowDetails(true);
    } catch (error) {
      console.error('Error fetching order details:', error);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await ordersApi.updateStatus(orderId, newStatus);
      fetchOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status');
    }
  };

  const deleteOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to delete this order? This will restore inventory levels.')) {
      return;
    }

    try {
      await ordersApi.delete(orderId);
      fetchOrders();
      setShowDetails(false);
      setSelectedOrder(null);
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('Failed to delete order');
    }
  };

  const filteredOrders = filter === 'all'
    ? orders
    : orders.filter(o => o.status === filter);

  if (loading) {
    return (
      <div>
        <Navbar isAdmin onLogout={logout} />
        <div className="container">
          <div className="loading">Loading orders...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar isAdmin onLogout={logout} />
      <div className="container">
        <h1 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Order Management</h1>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ marginRight: '1rem', fontWeight: '500' }}>Filter by status:</label>
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={filter === status ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ marginRight: '0.5rem', marginBottom: '0.5rem' }}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        <div className="card">
          {filteredOrders.length === 0 ? (
            <p>No orders found</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map(order => (
                    <tr key={order.id}>
                      <td><strong>{order.order_number}</strong></td>
                      <td>{order.customer_name}</td>
                      <td>{new Date(order.created_at).toLocaleDateString()}</td>
                      <td>{order.item_count}</td>
                      <td>${order.total_amount.toFixed(2)}</td>
                      <td>
                        <span className={`badge badge-${order.status}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => viewOrderDetails(order.id)}
                          className="btn btn-secondary"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {showDetails && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowDetails(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Order Details</h2>

            <div style={{ marginBottom: '1.5rem' }}>
              <p><strong>Order Number:</strong> {selectedOrder.order_number}</p>
              <p><strong>Date:</strong> {new Date(selectedOrder.created_at).toLocaleString()}</p>
              <p><strong>Status:</strong>{' '}
                <span className={`badge badge-${selectedOrder.status}`}>
                  {selectedOrder.status}
                </span>
              </p>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h3>Customer Information</h3>
              <p><strong>Name:</strong> {selectedOrder.customer_name}</p>
              {selectedOrder.customer_email && (
                <p><strong>Email:</strong> {selectedOrder.customer_email}</p>
              )}
              {selectedOrder.customer_phone && (
                <p><strong>Phone:</strong> {selectedOrder.customer_phone}</p>
              )}
              {selectedOrder.customer_location && (
                <p><strong>Location:</strong> {selectedOrder.customer_location}</p>
              )}
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h3>Items</h3>
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items.map(item => (
                    <tr key={item.id}>
                      <td>{item.product_name}</td>
                      <td>{item.quantity}</td>
                      <td>${item.unit_price.toFixed(2)}</td>
                      <td>${item.subtotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="3" style={{ textAlign: 'right' }}><strong>Total:</strong></td>
                    <td><strong>${selectedOrder.total_amount.toFixed(2)}</strong></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {selectedOrder.notes && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h3>Notes</h3>
                <p style={{ backgroundColor: '#f8f9fa', padding: '1rem', borderRadius: '4px' }}>
                  {selectedOrder.notes}
                </p>
              </div>
            )}

            <div style={{ marginBottom: '1.5rem' }}>
              <h3>Update Status</h3>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {['pending', 'confirmed', 'completed', 'cancelled'].map(status => (
                  <button
                    key={status}
                    onClick={() => updateOrderStatus(selectedOrder.id, status)}
                    className={selectedOrder.status === status ? 'btn btn-primary' : 'btn btn-secondary'}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="modal-actions">
              <button onClick={() => deleteOrder(selectedOrder.id)} className="btn btn-danger">
                Delete Order
              </button>
              <button onClick={() => setShowDetails(false)} className="btn btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
