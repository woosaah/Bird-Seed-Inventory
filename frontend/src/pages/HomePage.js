import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const HomePage = () => {
  return (
    <div>
      <Navbar />
      <div className="container">
        <div className="card" style={{ marginTop: '2rem', textAlign: 'center' }}>
          <h1>Welcome to The Birds</h1>
          <p style={{ fontSize: '1.2rem', color: '#666', margin: '1rem 0' }}>
            Canterbury's Trusted Bird Seed Supplier
          </p>
          <p style={{ maxWidth: '600px', margin: '1.5rem auto', lineHeight: '1.6' }}>
            We supply premium quality bird seed to breeders throughout Canterbury.
            Family-run business serving the local bird breeding community with
            quality products and reliable service since 1985.
          </p>
          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/products">
              <button className="btn btn-primary">Browse Products</button>
            </Link>
            <Link to="/order">
              <button className="btn btn-secondary">Place an Order</button>
            </Link>
          </div>
        </div>

        <div className="grid" style={{ marginTop: '2rem' }}>
          <div className="card">
            <h3>Quality Products</h3>
            <p>
              We source premium seed mixes specifically formulated for different
              bird species. Fresh stock, competitive prices.
            </p>
          </div>
          <div className="card">
            <h3>Reliable Service</h3>
            <p>
              Built on trust and relationships with Canterbury bird breeders.
              Quick turnaround, flexible delivery options.
            </p>
          </div>
          <div className="card">
            <h3>Local Business</h3>
            <p>
              Family-run operation based in Rangiora. Supporting the local
              bird breeding community for over 35 years.
            </p>
          </div>
        </div>

        <div className="card" style={{ marginTop: '2rem', backgroundColor: '#f8f9fa' }}>
          <h2>How to Order</h2>
          <ol style={{ lineHeight: '2', marginLeft: '1.5rem' }}>
            <li>Browse our <Link to="/products">product catalog</Link> to see what's available</li>
            <li>Fill out the <Link to="/order">order form</Link> with your details and requirements</li>
            <li>We'll confirm your order and arrange delivery or pickup</li>
            <li>Payment via bank transfer or cash on delivery</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
