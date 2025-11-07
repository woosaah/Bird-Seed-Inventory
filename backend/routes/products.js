const express = require('express');
const { query } = require('../config/db');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get all active products (public endpoint)
router.get('/', async (req, res) => {
  try {
    const result = await query(`
      SELECT p.*, i.quantity as stock_quantity, i.reorder_point
      FROM products p
      LEFT JOIN inventory i ON p.id = i.product_id
      WHERE p.active = true
      ORDER BY p.category, p.name
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Get all products including inactive (admin only)
router.get('/all', authMiddleware, async (req, res) => {
  try {
    const result = await query(`
      SELECT p.*, i.quantity as stock_quantity, i.reorder_point
      FROM products p
      LEFT JOIN inventory i ON p.id = i.product_id
      ORDER BY p.active DESC, p.category, p.name
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching all products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Get single product by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(`
      SELECT p.*, i.quantity as stock_quantity, i.reorder_point
      FROM products p
      LEFT JOIN inventory i ON p.id = i.product_id
      WHERE p.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// Create new product (admin only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, description, sku, category, bag_size, price, unit, image_url } = req.body;

    if (!name || !price) {
      return res.status(400).json({ error: 'Name and price are required' });
    }

    const result = await query(`
      INSERT INTO products (name, description, sku, category, bag_size, price, unit, image_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [name, description, sku, category, bag_size, price, unit || 'kg', image_url]);

    const product = result.rows[0];

    // Create inventory entry
    await query(`
      INSERT INTO inventory (product_id, quantity, reorder_point, reorder_quantity)
      VALUES ($1, 0, 10, 50)
    `, [product.id]);

    res.status(201).json(product);
  } catch (error) {
    console.error('Error creating product:', error);
    if (error.constraint === 'products_sku_key') {
      return res.status(400).json({ error: 'SKU already exists' });
    }
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Update product (admin only)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, sku, category, bag_size, price, unit, image_url, active } = req.body;

    const result = await query(`
      UPDATE products
      SET name = COALESCE($1, name),
          description = COALESCE($2, description),
          sku = COALESCE($3, sku),
          category = COALESCE($4, category),
          bag_size = COALESCE($5, bag_size),
          price = COALESCE($6, price),
          unit = COALESCE($7, unit),
          image_url = COALESCE($8, image_url),
          active = COALESCE($9, active),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $10
      RETURNING *
    `, [name, description, sku, category, bag_size, price, unit, image_url, active, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating product:', error);
    if (error.constraint === 'products_sku_key') {
      return res.status(400).json({ error: 'SKU already exists' });
    }
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Delete product (admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

module.exports = router;
