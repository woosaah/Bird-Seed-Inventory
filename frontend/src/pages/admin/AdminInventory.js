import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from '../../components/Navbar';
import { inventory as inventoryApi } from '../../services/api';

const AdminInventory = () => {
  const { logout } = useAuth();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [adjustmentForm, setAdjustmentForm] = useState({
    quantity: '',
    transaction_type: 'restock',
    notes: ''
  });

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const response = await inventoryApi.getAll();
      setInventory(response.data);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const openAdjustModal = (item) => {
    setSelectedItem(item);
    setAdjustmentForm({ quantity: '', transaction_type: 'restock', notes: '' });
    setShowAdjustModal(true);
  };

  const handleAdjustment = async (e) => {
    e.preventDefault();

    try {
      const quantity = parseFloat(adjustmentForm.quantity);
      const adjustedQuantity = adjustmentForm.transaction_type === 'sale'
        ? -Math.abs(quantity)
        : Math.abs(quantity);

      await inventoryApi.adjust({
        product_id: selectedItem.product_id,
        quantity: adjustedQuantity,
        transaction_type: adjustmentForm.transaction_type,
        notes: adjustmentForm.notes
      });

      setShowAdjustModal(false);
      fetchInventory();
    } catch (error) {
      console.error('Error adjusting inventory:', error);
      alert('Failed to adjust inventory');
    }
  };

  const updateReorderSettings = async (productId, reorderPoint, reorderQuantity) => {
    try {
      await inventoryApi.updateReorder(productId, {
        reorder_point: reorderPoint,
        reorder_quantity: reorderQuantity
      });
      fetchInventory();
    } catch (error) {
      console.error('Error updating reorder settings:', error);
      alert('Failed to update reorder settings');
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar isAdmin onLogout={logout} />
        <div className="container">
          <div className="loading">Loading inventory...</div>
        </div>
      </div>
    );
  }

  const lowStockCount = inventory.filter(item => item.stock_status === 'low').length;

  return (
    <div>
      <Navbar isAdmin onLogout={logout} />
      <div className="container">
        <h1 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Inventory Management</h1>

        {lowStockCount > 0 && (
          <div className="alert alert-info">
            <strong>Low Stock Alert:</strong> {lowStockCount} item(s) need restocking
          </div>
        )}

        <div className="card">
          {inventory.length === 0 ? (
            <p>No inventory items found</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Category</th>
                    <th>Current Stock</th>
                    <th>Reorder Point</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map(item => (
                    <tr key={item.id}>
                      <td><strong>{item.name}</strong></td>
                      <td>{item.sku}</td>
                      <td>{item.category}</td>
                      <td>
                        {item.quantity} {item.unit}
                      </td>
                      <td>{item.reorder_point} {item.unit}</td>
                      <td>
                        <span className={`badge badge-${item.stock_status}`}>
                          {item.stock_status}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => openAdjustModal(item)}
                          className="btn btn-primary"
                        >
                          Adjust Stock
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

      {/* Adjust Inventory Modal */}
      {showAdjustModal && selectedItem && (
        <div className="modal-overlay" onClick={() => setShowAdjustModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Adjust Inventory: {selectedItem.name}</h2>

            <div style={{ backgroundColor: '#f8f9fa', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem' }}>
              <p><strong>Current Stock:</strong> {selectedItem.quantity} {selectedItem.unit}</p>
              <p><strong>Reorder Point:</strong> {selectedItem.reorder_point} {selectedItem.unit}</p>
            </div>

            <form onSubmit={handleAdjustment}>
              <div className="form-group">
                <label>Transaction Type</label>
                <select
                  value={adjustmentForm.transaction_type}
                  onChange={(e) => setAdjustmentForm({ ...adjustmentForm, transaction_type: e.target.value })}
                  required
                >
                  <option value="restock">Restock (Add)</option>
                  <option value="adjustment">Adjustment (Add/Subtract)</option>
                  <option value="sale">Sale (Subtract)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Quantity</label>
                <input
                  type="number"
                  step="0.1"
                  value={adjustmentForm.quantity}
                  onChange={(e) => setAdjustmentForm({ ...adjustmentForm, quantity: e.target.value })}
                  placeholder={adjustmentForm.transaction_type === 'sale' ? 'Amount to subtract' : 'Amount to add'}
                  required
                />
                <small style={{ color: '#666', marginTop: '0.25rem', display: 'block' }}>
                  {adjustmentForm.transaction_type === 'sale'
                    ? 'Will subtract from current stock'
                    : 'Will add to current stock'}
                </small>
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  value={adjustmentForm.notes}
                  onChange={(e) => setAdjustmentForm({ ...adjustmentForm, notes: e.target.value })}
                  placeholder="Optional notes about this adjustment"
                  rows="3"
                />
              </div>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowAdjustModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInventory;
