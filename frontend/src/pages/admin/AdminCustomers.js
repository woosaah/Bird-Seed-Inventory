import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from '../../components/Navbar';
import { customers as customersApi } from '../../services/api';

const AdminCustomers = () => {
  const { logout } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await customersApi.getAll();
      setCustomers(response.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewCustomerDetails = async (customerId) => {
    try {
      const response = await customersApi.getById(customerId);
      setSelectedCustomer(response.data);
      setShowDetails(true);
    } catch (error) {
      console.error('Error fetching customer details:', error);
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar isAdmin onLogout={logout} />
        <div className="container">
          <div className="loading">Loading customers...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar isAdmin onLogout={logout} />
      <div className="container">
        <h1 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Customer Database</h1>

        <div className="card">
          {customers.length === 0 ? (
            <p>No customers found</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Location</th>
                    <th>Total Orders</th>
                    <th>Last Order</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map(customer => (
                    <tr key={customer.id}>
                      <td><strong>{customer.name}</strong></td>
                      <td>{customer.email || '-'}</td>
                      <td>{customer.phone || '-'}</td>
                      <td>{customer.location || '-'}</td>
                      <td>{customer.total_orders}</td>
                      <td>
                        {customer.last_order_date
                          ? new Date(customer.last_order_date).toLocaleDateString()
                          : 'Never'}
                      </td>
                      <td>
                        <button
                          onClick={() => viewCustomerDetails(customer.id)}
                          className="btn btn-secondary"
                        >
                          View Details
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

      {/* Customer Details Modal */}
      {showDetails && selectedCustomer && (
        <div className="modal-overlay" onClick={() => setShowDetails(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Customer Details</h2>

            <div style={{ marginBottom: '1.5rem' }}>
              <h3>Contact Information</h3>
              <p><strong>Name:</strong> {selectedCustomer.name}</p>
              {selectedCustomer.email && (
                <p><strong>Email:</strong> {selectedCustomer.email}</p>
              )}
              {selectedCustomer.phone && (
                <p><strong>Phone:</strong> {selectedCustomer.phone}</p>
              )}
              {selectedCustomer.location && (
                <p><strong>Location:</strong> {selectedCustomer.location}</p>
              )}
              {selectedCustomer.address && (
                <p><strong>Address:</strong> {selectedCustomer.address}</p>
              )}
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h3>Order History</h3>
              <p><strong>Total Orders:</strong> {selectedCustomer.total_orders}</p>
              {selectedCustomer.first_order_date && (
                <p><strong>First Order:</strong> {new Date(selectedCustomer.first_order_date).toLocaleDateString()}</p>
              )}
              {selectedCustomer.last_order_date && (
                <p><strong>Last Order:</strong> {new Date(selectedCustomer.last_order_date).toLocaleDateString()}</p>
              )}
            </div>

            {selectedCustomer.orders && selectedCustomer.orders.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h3>Recent Orders</h3>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Date</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedCustomer.orders.map(order => (
                        <tr key={order.id}>
                          <td>{order.order_number}</td>
                          <td>{new Date(order.created_at).toLocaleDateString()}</td>
                          <td>{order.item_count}</td>
                          <td>${order.total_amount.toFixed(2)}</td>
                          <td>
                            <span className={`badge badge-${order.status}`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {selectedCustomer.notes && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h3>Notes</h3>
                <p style={{ backgroundColor: '#f8f9fa', padding: '1rem', borderRadius: '4px' }}>
                  {selectedCustomer.notes}
                </p>
              </div>
            )}

            <div className="modal-actions">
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

export default AdminCustomers;
