const express = require('express');
const { query } = require('../config/db');
const authMiddleware = require('../middleware/auth');
const { sendOrderConfirmationEmail } = require('../utils/email');
const router = express.Router();

// Generate order number
function generateOrderNumber() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD-${year}${month}${day}-${random}`;
}

// Get all orders (admin only)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { status } = req.query;

    let queryText = `
      SELECT o.*,
             COUNT(oi.id) as item_count,
             c.name as customer_name_ref
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN customers c ON o.customer_id = c.id
    `;

    const params = [];
    if (status) {
      queryText += ' WHERE o.status = $1';
      params.push(status);
    }

    queryText += ' GROUP BY o.id, c.name ORDER BY o.created_at DESC';

    const result = await query(queryText, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Get single order with items
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const orderResult = await query('SELECT * FROM orders WHERE id = $1', [id]);

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const itemsResult = await query('SELECT * FROM order_items WHERE order_id = $1', [id]);

    res.json({
      ...orderResult.rows[0],
      items: itemsResult.rows
    });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// Create new order (public endpoint)
router.post('/', async (req, res) => {
  try {
    const { customer_name, customer_email, customer_phone, customer_location, items, notes } = req.body;

    if (!customer_name || !items || items.length === 0) {
      return res.status(400).json({ error: 'Customer name and items are required' });
    }

    // Start transaction
    await query('BEGIN');

    try {
      // Check or create customer
      let customerId = null;
      if (customer_email || customer_phone) {
        const customerResult = await query(`
          SELECT id FROM customers
          WHERE email = $1 OR phone = $2
          LIMIT 1
        `, [customer_email, customer_phone]);

        if (customerResult.rows.length > 0) {
          customerId = customerResult.rows[0].id;

          // Update customer info
          await query(`
            UPDATE customers
            SET name = $1,
                location = COALESCE($2, location),
                last_order_date = CURRENT_TIMESTAMP,
                total_orders = total_orders + 1
            WHERE id = $3
          `, [customer_name, customer_location, customerId]);
        } else {
          // Create new customer
          const newCustomer = await query(`
            INSERT INTO customers (name, email, phone, location, first_order_date, last_order_date, total_orders)
            VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 1)
            RETURNING id
          `, [customer_name, customer_email, customer_phone, customer_location]);
          customerId = newCustomer.rows[0].id;
        }
      }

      // Calculate total
      let totalAmount = 0;
      const orderItems = [];

      for (const item of items) {
        const productResult = await query('SELECT * FROM products WHERE id = $1', [item.product_id]);

        if (productResult.rows.length === 0) {
          throw new Error(`Product ${item.product_id} not found`);
        }

        const product = productResult.rows[0];
        const subtotal = product.price * item.quantity;
        totalAmount += subtotal;

        orderItems.push({
          product_id: product.id,
          product_name: product.name,
          quantity: item.quantity,
          unit_price: product.price,
          subtotal
        });
      }

      // Create order
      const orderNumber = generateOrderNumber();
      const orderResult = await query(`
        INSERT INTO orders (order_number, customer_id, customer_name, customer_email, customer_phone, customer_location, total_amount, notes)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `, [orderNumber, customerId, customer_name, customer_email, customer_phone, customer_location, totalAmount, notes]);

      const order = orderResult.rows[0];

      // Create order items
      for (const item of orderItems) {
        await query(`
          INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, subtotal)
          VALUES ($1, $2, $3, $4, $5, $6)
        `, [order.id, item.product_id, item.product_name, item.quantity, item.unit_price, item.subtotal]);

        // Update inventory
        await query(`
          UPDATE inventory
          SET quantity = quantity - $1
          WHERE product_id = $2
        `, [item.quantity, item.product_id]);

        // Record inventory transaction
        await query(`
          INSERT INTO inventory_transactions (product_id, transaction_type, quantity, notes)
          VALUES ($1, 'sale', $2, $3)
        `, [item.product_id, -item.quantity, `Order ${orderNumber}`]);
      }

      await query('COMMIT');

      // Send confirmation email
      if (customer_email) {
        try {
          await sendOrderConfirmationEmail(order, orderItems);
        } catch (emailError) {
          console.error('Failed to send confirmation email:', emailError);
          // Don't fail the order if email fails
        }
      }

      res.status(201).json({ ...order, items: orderItems });
    } catch (error) {
      await query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: error.message || 'Failed to create order' });
  }
});

// Update order status (admin only)
router.patch('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const result = await query(`
      UPDATE orders
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `, [status, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// Delete order (admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    await query('BEGIN');

    try {
      // Get order items to restore inventory
      const itemsResult = await query('SELECT * FROM order_items WHERE order_id = $1', [id]);

      // Restore inventory
      for (const item of itemsResult.rows) {
        await query(`
          UPDATE inventory
          SET quantity = quantity + $1
          WHERE product_id = $2
        `, [item.quantity, item.product_id]);

        await query(`
          INSERT INTO inventory_transactions (product_id, transaction_type, quantity, notes)
          VALUES ($1, 'adjustment', $2, 'Order deleted')
        `, [item.product_id, item.quantity]);
      }

      // Delete order (cascade will delete items)
      await query('DELETE FROM orders WHERE id = $1', [id]);

      await query('COMMIT');
      res.json({ message: 'Order deleted successfully' });
    } catch (error) {
      await query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({ error: 'Failed to delete order' });
  }
});

module.exports = router;
