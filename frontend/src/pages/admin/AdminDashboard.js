import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from '../../components/Navbar';
import { orders as ordersApi, inventory as inventoryApi } from '../../services/api';

const AdminDashboard = () => {
  const { logout } = useAuth();
  const [stats, setStats] = useState({
    pendingOrders: 0,
    lowStockItems: 0,
    totalOrders: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [ordersRes, lowStockRes] = await Promise.all([
        ordersApi.getAll(),
        inventoryApi.getLowStock()
      ]);

      const orders = ordersRes.data;
      const pendingOrders = orders.filter(o => o.status === 'pending');

      setStats({
        pendingOrders: pendingOrders.length,
        lowStockItems: lowStockRes.data.length,
        totalOrders: orders.length
      });

      setRecentOrders(orders.slice(0, 5));
      setLowStockItems(lowStockRes.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar isAdmin onLogout={logout} />
        <div className="container">
          <div className="loading">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar isAdmin onLogout={logout} />
      <div className="container">
        <h1 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Admin Dashboard</h1>

        <div className="stats">
          <div className="stat-card">
            <h3>{stats.pendingOrders}</h3>
            <p>Pending Orders</p>
          </div>
          <div className="stat-card">
            <h3>{stats.lowStockItems}</h3>
            <p>Low Stock Items</p>
          </div>
          <div className="stat-card">
            <h3>{stats.totalOrders}</h3>
            <p>Total Orders</p>
          </div>
        </div>

        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2>Recent Orders</h2>
              <Link to="/admin/orders">View All</Link>
            </div>

            {recentOrders.length === 0 ? (
              <p style={{ color: '#666' }}>No orders yet</p>
            ) : (
              <div>
                {recentOrders.map(order => (
                  <div
                    key={order.id}
                    style={{
                      padding: '1rem',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '4px',
                      marginBottom: '0.5rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div>
                        <strong>{order.order_number}</strong>
                        <p style={{ margin: '0.25rem 0', color: '#666', fontSize: '0.9rem' }}>
                          {order.customer_name}
                        </p>
                      </div>
                      <span className={`badge badge-${order.status}`}>
                        {order.status}
                      </span>
                    </div>
                    <p style={{ margin: '0.5rem 0 0', fontSize: '0.9rem', color: '#666' }}>
                      ${order.total_amount.toFixed(2)} • {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2>Low Stock Alerts</h2>
              <Link to="/admin/inventory">View All</Link>
            </div>

            {lowStockItems.length === 0 ? (
              <p style={{ color: '#666' }}>All items well stocked</p>
            ) : (
              <div>
                {lowStockItems.map(item => (
                  <div
                    key={item.id}
                    style={{
                      padding: '1rem',
                      backgroundColor: '#fff3cd',
                      borderRadius: '4px',
                      marginBottom: '0.5rem',
                      borderLeft: '4px solid #ffc107'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong>{item.name}</strong>
                      <span className="badge badge-low">
                        {item.quantity} {item.unit}
                      </span>
                    </div>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem', color: '#666' }}>
                      Reorder point: {item.reorder_point} {item.unit}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h2>Quick Actions</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
            <Link to="/admin/orders">
              <button className="btn btn-primary" style={{ width: '100%' }}>
                Manage Orders
              </button>
            </Link>
            <Link to="/admin/inventory">
              <button className="btn btn-primary" style={{ width: '100%' }}>
                Update Inventory
              </button>
            </Link>
            <Link to="/admin/products">
              <button className="btn btn-primary" style={{ width: '100%' }}>
                Manage Products
              </button>
            </Link>
            <Link to="/admin/customers">
              <button className="btn btn-primary" style={{ width: '100%' }}>
                View Customers
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
