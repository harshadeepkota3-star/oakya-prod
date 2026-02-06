# Oakya Backend API

Production-ready Express.js backend for Oakya E-Commerce platform, designed for deployment on Render.

## 🚀 Quick Start

### Prerequisites
- Node.js 18.x
- Firebase project with Firestore enabled
- Firebase service account key

### Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up Firebase credentials:**
   - Download your Firebase service account key from Firebase Console
   - Save it as `serviceAccountKey.json` in the `backend` folder
   - Or set environment variables (see `.env.example`)

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Server runs at:** `http://localhost:3000`

## 📦 Deployment on Render

### Method 1: Manual Setup

1. **Create a new Web Service** on Render dashboard

2. **Configure build settings:**
   - **Root Directory:** `backend`
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`

3. **Set environment variables** in Render dashboard:
   ```
   NODE_ENV=production
   PORT=3000
   ALLOWED_ORIGINS=https://your-frontend.com
   FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}  # Paste full JSON
   ```

4. **Health Check Path:** `/health/ping`

### Method 2: Infrastructure as Code

1. Connect your GitHub repo to Render
2. Render will automatically detect `render.yaml`
3. Set the secret environment variables in the Render dashboard

## 🔐 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NODE_ENV` | Yes | `development` or `production` |
| `PORT` | No | Server port (default: 3000) |
| `ALLOWED_ORIGINS` | Yes | Comma-separated list of allowed CORS origins |
| `FIREBASE_SERVICE_ACCOUNT` | Yes* | Full JSON of service account key |
| `FIREBASE_PROJECT_ID` | Yes* | Firebase project ID |
| `FIREBASE_PRIVATE_KEY` | Yes* | Firebase private key |
| `FIREBASE_CLIENT_EMAIL` | Yes* | Firebase client email |

*Use either `FIREBASE_SERVICE_ACCOUNT` (recommended) OR individual credentials, not both.

## 📚 API Endpoints

### Health
- `GET /health` - Full health check with Firestore connection test
- `GET /health/ping` - Simple ping (for Render health checks)

### Authentication
- `POST /api/v1/auth/register-user` - Register user after Firebase Auth signup
- `POST /api/v1/auth/set-admin` - Set first admin (one-time)
- `POST /api/v1/auth/transfer-admin` - Transfer admin role
- `GET /api/v1/auth/me` - Get current user info

### Products
- `GET /api/v1/products` - List products (public)
- `GET /api/v1/products/:id` - Get product by ID (public)
- `GET /api/v1/products/slug/:slug` - Get product by slug (public)
- `POST /api/v1/products` - Create product (admin)
- `PUT /api/v1/products/:id` - Update product (admin)
- `PUT /api/v1/products/:id/variants/:variantId/stock` - Update stock (admin)

### Orders
- `GET /api/v1/orders` - Get user's orders
- `GET /api/v1/orders/:id` - Get order by ID
- `POST /api/v1/orders` - Create order
- `POST /api/v1/orders/:id/cancel` - Cancel order
- `PUT /api/v1/orders/:id/status` - Update status (admin)

### Payments
- `POST /api/v1/payments/create-order` - Create Razorpay order
- `POST /api/v1/payments/verify` - Verify payment

### Shipping
- `POST /api/v1/shipping/create-shipment` - Create Shiprocket shipment (admin)
- `POST /api/v1/shipping/assign-awb` - Assign AWB and pickup (admin)
- `POST /api/v1/shipping/fetch-label` - Get shipping label (admin)
- `POST /api/v1/shipping/track` - Track shipment

### Admin
- `GET /api/v1/admin/dashboard/stats` - Dashboard statistics
- `GET /api/v1/admin/orders` - All orders
- `GET/POST/PUT/DELETE /api/v1/admin/categories` - Category management
- `GET/POST/PUT/DELETE /api/v1/admin/banners` - Banner management
- `GET/POST/PUT/DELETE /api/v1/admin/coupons` - Coupon management
- `GET/PUT /api/v1/admin/config/:type` - Config management

### Webhooks
- `POST /webhooks/payment` - Razorpay webhook
- `POST /webhooks/shiprocket` - Shiprocket webhook

## 🔒 Authentication

All protected endpoints require a Firebase ID token:

```bash
Authorization: Bearer <firebase_id_token>
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── index.ts              # Main entry point
│   ├── config/
│   │   └── firebase.ts       # Firebase Admin SDK setup
│   ├── middleware/
│   │   ├── auth.ts           # Authentication middleware
│   │   └── errorHandler.ts   # Error handling
│   ├── routes/
│   │   ├── auth.ts           # Auth routes
│   │   ├── products.ts       # Product routes
│   │   ├── orders.ts         # Order routes
│   │   ├── payments.ts       # Payment routes
│   │   ├── shipping.ts       # Shipping routes
│   │   ├── admin.ts          # Admin routes
│   │   ├── webhooks.ts       # Webhook handlers
│   │   └── health.ts         # Health checks
│   ├── types/
│   │   └── index.ts          # TypeScript types
│   └── utils/
│       └── helpers.ts        # Utility functions
├── package.json
├── tsconfig.json
├── render.yaml               # Render deployment config
├── .env.example              # Environment template
└── README.md
```

## 🧪 Testing

```bash
# Build the project
npm run build

# Run locally
npm start
```

## 📝 License

Private - Oakya E-Commerce
