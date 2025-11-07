const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});

// Send order confirmation email
async function sendOrderConfirmationEmail(order, items) {
  if (!order.customer_email) {
    throw new Error('Customer email is required');
  }

  const itemsList = items.map(item =>
    `- ${item.product_name} x ${item.quantity} @ $${item.unit_price.toFixed(2)} = $${item.subtotal.toFixed(2)}`
  ).join('\n');

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'The Birds <noreply@thebirds.co.nz>',
    to: order.customer_email,
    subject: `Order Confirmation - ${order.order_number}`,
    text: `
Hi ${order.customer_name},

Thank you for your order! We've received your request and will process it shortly.

Order Details:
Order Number: ${order.order_number}
Date: ${new Date(order.created_at).toLocaleString('en-NZ')}

Items:
${itemsList}

Total: $${order.total_amount.toFixed(2)}

${order.notes ? `Notes: ${order.notes}\n` : ''}
We'll be in touch soon to arrange delivery/pickup and payment.

Best regards,
The Birds
Canterbury Bird Seed Supply
    `,
    html: `
      <h2>Order Confirmation</h2>
      <p>Hi ${order.customer_name},</p>
      <p>Thank you for your order! We've received your request and will process it shortly.</p>

      <h3>Order Details</h3>
      <p><strong>Order Number:</strong> ${order.order_number}<br>
      <strong>Date:</strong> ${new Date(order.created_at).toLocaleString('en-NZ')}</p>

      <h3>Items</h3>
      <table style="border-collapse: collapse; width: 100%;">
        <thead>
          <tr style="background-color: #f2f2f2;">
            <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Product</th>
            <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Quantity</th>
            <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Price</th>
            <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${items.map(item => `
            <tr>
              <td style="border: 1px solid #ddd; padding: 8px;">${item.product_name}</td>
              <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${item.quantity}</td>
              <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">$${item.unit_price.toFixed(2)}</td>
              <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">$${item.subtotal.toFixed(2)}</td>
            </tr>
          `).join('')}
        </tbody>
        <tfoot>
          <tr style="font-weight: bold;">
            <td colspan="3" style="border: 1px solid #ddd; padding: 8px; text-align: right;">Total:</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">$${order.total_amount.toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>

      ${order.notes ? `<p><strong>Notes:</strong> ${order.notes}</p>` : ''}

      <p>We'll be in touch soon to arrange delivery/pickup and payment.</p>

      <p>Best regards,<br>
      <strong>The Birds</strong><br>
      Canterbury Bird Seed Supply</p>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Order confirmation email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

module.exports = {
  sendOrderConfirmationEmail
};
