const express = require('express');
const { query } = require('../config/db');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// All inventory routes require authentication
router.use(authMiddleware);

// Get all inventory with product details
router.get('/', async (req, res) => {
  try {
    const result = await query(`
      SELECT i.*, p.name, p.sku, p.category, p.bag_size, p.unit,
             CASE
               WHEN i.quantity <= i.reorder_point THEN 'low'
               WHEN i.quantity <= (i.reorder_point * 2) THEN 'medium'
               ELSE 'good'
             END as stock_status
      FROM inventory i
      JOIN products p ON i.product_id = p.id
      WHERE p.active = true
      ORDER BY
        CASE
          WHEN i.quantity <= i.reorder_point THEN 1
          WHEN i.quantity <= (i.reorder_point * 2) THEN 2
          ELSE 3
        END,
        p.name
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
});

// Get inventory for specific product
router.get('/product/:productId', async (req, res) => {
  try {
    const { productId } = req.params;

    const result = await query(`
      SELECT i.*, p.name, p.sku, p.category
      FROM inventory i
      JOIN products p ON i.product_id = p.id
      WHERE i.product_id = $1
    `, [productId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Inventory record not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
});

// Get low stock items
router.get('/low-stock', async (req, res) => {
  try {
    const result = await query(`
      SELECT i.*, p.name, p.sku, p.category, p.bag_size
      FROM inventory i
      JOIN products p ON i.product_id = p.id
      WHERE i.quantity <= i.reorder_point AND p.active = true
      ORDER BY (i.quantity - i.reorder_point), p.name
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching low stock items:', error);
    res.status(500).json({ error: 'Failed to fetch low stock items' });
  }
});

// Update inventory quantity (restock/adjustment)
router.post('/adjust', async (req, res) => {
  try {
    const { product_id, quantity, transaction_type, notes } = req.body;

    if (!product_id || quantity === undefined || !transaction_type) {
      return res.status(400).json({ error: 'Product ID, quantity, and transaction type are required' });
    }

    const validTypes = ['restock', 'adjustment', 'sale'];
    if (!validTypes.includes(transaction_type)) {
      return res.status(400).json({ error: 'Invalid transaction type' });
    }

    await query('BEGIN');

    try {
      // Update inventory
      const updateResult = await query(`
        UPDATE inventory
        SET quantity = quantity + $1,
            last_restock_date = CASE WHEN $2 = 'restock' THEN CURRENT_TIMESTAMP ELSE last_restock_date END,
            updated_at = CURRENT_TIMESTAMP
        WHERE product_id = $3
        RETURNING *
      `, [quantity, transaction_type, product_id]);

      if (updateResult.rows.length === 0) {
        throw new Error('Inventory record not found');
      }

      // Record transaction
      await query(`
        INSERT INTO inventory_transactions (product_id, transaction_type, quantity, notes, created_by)
        VALUES ($1, $2, $3, $4, $5)
      `, [product_id, transaction_type, quantity, notes, req.user.id]);

      await query('COMMIT');

      res.json(updateResult.rows[0]);
    } catch (error) {
      await query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Error adjusting inventory:', error);
    res.status(500).json({ error: error.message || 'Failed to adjust inventory' });
  }
});

// Update reorder settings
router.put('/reorder/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const { reorder_point, reorder_quantity } = req.body;

    const result = await query(`
      UPDATE inventory
      SET reorder_point = COALESCE($1, reorder_point),
          reorder_quantity = COALESCE($2, reorder_quantity),
          updated_at = CURRENT_TIMESTAMP
      WHERE product_id = $3
      RETURNING *
    `, [reorder_point, reorder_quantity, productId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Inventory record not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating reorder settings:', error);
    res.status(500).json({ error: 'Failed to update reorder settings' });
  }
});

// Get inventory transaction history
router.get('/transactions', async (req, res) => {
  try {
    const { product_id, limit = 100 } = req.query;

    let queryText = `
      SELECT it.*, p.name as product_name, p.sku, au.username as created_by_username
      FROM inventory_transactions it
      JOIN products p ON it.product_id = p.id
      LEFT JOIN admin_users au ON it.created_by = au.id
    `;

    const params = [];
    if (product_id) {
      queryText += ' WHERE it.product_id = $1';
      params.push(product_id);
    }

    queryText += ' ORDER BY it.created_at DESC LIMIT $' + (params.length + 1);
    params.push(limit);

    const result = await query(queryText, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching inventory transactions:', error);
    res.status(500).json({ error: 'Failed to fetch inventory transactions' });
  }
});

module.exports = router;
