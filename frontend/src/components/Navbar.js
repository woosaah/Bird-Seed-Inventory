import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ isAdmin, onLogout }) => {
  return (
    <div className="navbar">
      <div className="container">
        <h1>The Birds - Canterbury Seed Supply</h1>
        <nav>
          {isAdmin ? (
            <>
              <Link to="/admin">Dashboard</Link>
              <Link to="/admin/orders">Orders</Link>
              <Link to="/admin/products">Products</Link>
              <Link to="/admin/inventory">Inventory</Link>
              <Link to="/admin/customers">Customers</Link>
              <button onClick={onLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/">Home</Link>
              <Link to="/products">Products</Link>
              <Link to="/order">Place Order</Link>
            </>
          )}
        </nav>
      </div>
    </div>
  );
};

export default Navbar;
