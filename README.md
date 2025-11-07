# The Birds - Bird Seed Inventory System

A full-stack web application for managing bird seed inventory, customer orders, and product catalog for The Birds seed supply business in Canterbury, NZ.

## Features

### Customer-Facing
- Browse product catalog with stock availability
- Filter products by category
- Place orders online with automatic email confirmation
- Mobile-friendly responsive design

### Admin Dashboard
- Order management (view, update status, track)
- Inventory tracking with low-stock alerts
- Product management (CRUD operations)
- Customer database with order history
- Real-time stock updates
- Transaction history tracking

## Tech Stack

### Backend
- **Node.js** with Express.js
- **PostgreSQL** database (hosted on deathstar: 192.168.1.243)
- **JWT** authentication
- **Nodemailer** for email notifications
- **bcrypt** for password hashing

### Frontend
- **React** 18.x
- **React Router** for navigation
- **Axios** for API calls
- **Context API** for state management

## Project Structure

```
Bird-Seed-Inventory/
├── backend/
│   ├── config/
│   │   └── db.js              # Database connection
│   ├── middleware/
│   │   └── auth.js            # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js            # Authentication routes
│   │   ├── products.js        # Product endpoints
│   │   ├── orders.js          # Order endpoints
│   │   ├── customers.js       # Customer endpoints
│   │   └── inventory.js       # Inventory endpoints
│   ├── scripts/
│   │   ├── schema.sql         # Database schema
│   │   └── initDb.js          # Database initialization script
│   ├── utils/
│   │   └── email.js           # Email service
│   ├── server.js              # Express server
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.js
│   │   ├── contexts/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── HomePage.js
│   │   │   ├── ProductsPage.js
│   │   │   ├── OrderFormPage.js
│   │   │   └── admin/
│   │   │       ├── AdminLogin.js
│   │   │       ├── AdminDashboard.js
│   │   │       ├── AdminOrders.js
│   │   │       ├── AdminProducts.js
│   │   │       ├── AdminInventory.js
│   │   │       └── AdminCustomers.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Access to deathstar database server (192.168.1.243)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Bird-Seed-Inventory
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Edit .env with your configuration
nano .env
```

Configure your `.env` file:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration (deathstar)
DB_HOST=192.168.1.243
DB_PORT=5432
DB_NAME=birdseed
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# JWT Secret (generate a secure random string)
JWT_SECRET=your_secure_jwt_secret_here

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
EMAIL_FROM=The Birds <noreply@thebirds.co.nz>
```

### 3. Database Initialization

```bash
# Initialize the database schema
npm run init-db
```

This will:
- Create all necessary tables
- Set up indexes and triggers
- Insert sample products
- Create default admin user (username: `admin`, password: `admin123`)

**IMPORTANT:** Change the default admin password after first login!

### 4. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env to point to your backend
nano .env
```

Configure your `.env` file:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 5. Start the Application

**Backend:**
```bash
cd backend
npm run dev    # Development with auto-reload
# OR
npm start      # Production
```

**Frontend:**
```bash
cd frontend
npm start      # Starts on http://localhost:3000
```

## Default Credentials

After database initialization:
- **Username:** `admin`
- **Password:** `admin123`

**SECURITY WARNING:** Change this password immediately after first login!

## API Endpoints

### Public Endpoints

- `GET /api/products` - Get all active products
- `POST /api/orders` - Create new order

### Admin Endpoints (Require Authentication)

#### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/change-password` - Change password

#### Products
- `GET /api/products/all` - Get all products (including inactive)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

#### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get order with items
- `PATCH /api/orders/:id/status` - Update order status
- `DELETE /api/orders/:id` - Delete order

#### Customers
- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer with order history
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

#### Inventory
- `GET /api/inventory` - Get all inventory
- `GET /api/inventory/low-stock` - Get low stock items
- `POST /api/inventory/adjust` - Adjust inventory
- `PUT /api/inventory/reorder/:productId` - Update reorder settings
- `GET /api/inventory/transactions` - Get transaction history

## Database Schema

### Tables

- **admin_users** - Admin authentication
- **products** - Product catalog
- **customers** - Customer information
- **inventory** - Stock levels
- **inventory_transactions** - Inventory change history
- **orders** - Order headers
- **order_items** - Order line items

See `backend/scripts/schema.sql` for full schema definition.

## Email Configuration

### Using Gmail

1. Enable 2-factor authentication on your Google account
2. Generate an App Password:
   - Go to Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
3. Use the app password in your `.env` file

### Using SendGrid or Other SMTP

Update the SMTP settings in `.env`:

```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=your_sendgrid_api_key
```

## Deployment

### Backend Deployment (deathstar or VPS)

1. Install Node.js and PM2:
```bash
npm install -g pm2
```

2. Set environment to production:
```bash
export NODE_ENV=production
```

3. Start with PM2:
```bash
cd backend
pm2 start server.js --name bird-seed-api
pm2 save
pm2 startup
```

### Frontend Deployment

1. Build production bundle:
```bash
cd frontend
npm run build
```

2. Serve with nginx or serve the `build` folder:
```bash
npm install -g serve
serve -s build -l 3000
```

### Nginx Configuration Example

```nginx
server {
    listen 80;
    server_name thebirds.co.nz;

    # Frontend
    location / {
        root /path/to/frontend/build;
        try_files $uri /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Development Notes

### Adding New Products

Use the admin interface at `/admin/products` or insert directly:

```sql
INSERT INTO products (name, description, sku, category, bag_size, price, unit)
VALUES ('Product Name', 'Description', 'SKU-001', 'Category', '5kg', 25.00, 'bag');
```

### Inventory Management

- Stock automatically decreases when orders are placed
- Use the admin interface to restock or adjust inventory
- Set reorder points to get low-stock alerts
- All changes are tracked in `inventory_transactions`

### Order Flow

1. Customer places order → Order created with "pending" status
2. Admin reviews → Status changed to "confirmed"
3. Order fulfilled → Status changed to "completed"
4. If cancelled → Status changed to "cancelled" (inventory restored)

## Troubleshooting

### Database Connection Issues

Check:
- Database server is running on 192.168.1.243
- Credentials in `.env` are correct
- Network can reach the database server
- PostgreSQL is accepting connections

### Email Not Sending

Check:
- SMTP credentials are correct
- App password is used (for Gmail)
- Firewall allows outbound SMTP connections
- Check server logs for error details

### Frontend Can't Connect to Backend

Check:
- Backend server is running
- `REACT_APP_API_URL` in frontend `.env` is correct
- CORS is enabled in backend (already configured)
- Check browser console for errors

## Support & Maintenance

### Backup Database

```bash
pg_dump -h 192.168.1.243 -U your_user birdseed > backup_$(date +%Y%m%d).sql
```

### Restore Database

```bash
psql -h 192.168.1.243 -U your_user birdseed < backup_20231215.sql
```

### View Logs

```bash
# PM2 logs
pm2 logs bird-seed-api

# Follow logs in real-time
pm2 logs bird-seed-api --lines 100
```

## Future Enhancements

- [ ] Online payment integration (Stripe/PayPal)
- [ ] Product images upload
- [ ] Advanced reporting and analytics
- [ ] Email notifications for low stock
- [ ] Automated reorder suggestions
- [ ] Customer accounts with order history
- [ ] Invoice generation
- [ ] Multi-user admin support

## License

Private - The Birds Seed Supply Business

## Contact

Stuart - The Birds, Rangiora, Canterbury, NZ
