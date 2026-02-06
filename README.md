# 🧶 Oakya E-Commerce Platform

A professional, high-performance e-commerce suite built with the **MERN Stack** (MongoDB, Express, React, Node.js). Engineered for maximum precision, standalone reliability, and clean deployment on Render (Backend) and Vercel (Frontend).

## 🚀 Architecture Highlights
- **Standalone Auth**: Pure JWT (JSON Web Tokens) with Bcrypt hashing. No Firebase, no third-party SDKs.
- **Database**: MongoDB (Mongoose) for strictly typed, high-speed document storage.
- **High-Performance UI**: React with Vite and Tailwind CSS for the fastest loading times and sleek, professional aesthetics.
- **Render Ready**: Optimized Infrastructure-as-Code with `render.yaml`.

---

## 🛠️ Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS, React Router, FontAwesome.
- **Backend**: Node.js, Express, Mongoose, JWT.
- **Integrations**: Razorpay (Payments), Shiprocket (Shipping).

---

## 📦 Deployment Guide

### Phase 1: Backend (Render)
1. Fork/Clone the repository.
2. Create a **Web Service** on Render.
3. **Root Directory**: `backend`
4. **Environment Variables**:
   - `MONGODB_URI`: Your MongoDB Atlas connection string.
   - `JWT_SECRET`: A long, secure random string.
   - `RAZORPAY_KEY_ID`: Your Razorpay ID.
   - `RAZORPAY_KEY_SECRET`: Your Razorpay Secret.
   - `ALLOWED_ORIGINS`: Your Vercel frontend URL.

### Phase 2: Frontend (Vercel)
1. Create a **New Project** on Vercel.
2. **Root Directory**: `frontend`
3. **Environment Variables**:
   - `VITE_API_URL`: Your Render backend URL (e.g., `https://oakya-api.onrender.com`).

---

## 🏗️ Project Structure
```text
.
├── backend/                # Express Server
│   ├── src/
│   │   ├── config/         # DB & External integration setup
│   │   ├── models/         # Mongoose schemas (User, Product, Order)
│   │   ├── routes/         # API endpoints (Auth, Products, etc.)
│   │   └── middleware/     # JWT verification & Error handlers
│   └── render.yaml         # IaC for Render
└── frontend/               # Vite React App
    ├── src/
    │   ├── components/     # UI building blocks
    │   ├── pages/          # Full page views
    │   └── services/       # API & Auth clients
    └── vite.config.ts      # Build configuration
```

---

## 📜 Development
To run locally:
1. `cd backend && npm run dev` (Starts on port 3000)
2. `cd frontend && npm run dev` (Starts on port 5173)

---

**Built with Precision by Antigravity © 2026**
