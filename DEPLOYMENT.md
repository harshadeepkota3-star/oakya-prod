# 🚀 Oakya Production Deployment Guide

Follow these steps exactly to move your local project to the live web.

## 🧱 1. Preparation
Ensure your code is pushed to a private or public GitHub repository.

## 🍃 2. Database (MongoDB Atlas)
1. **Account**: Sign up at [mongodb.com](https://www.mongodb.com/).
2. **Cluster**: Create a **Shared FREE Cluster**.
3. **Database User**: Create a user (Username/Password). Save these!
4. **Network Access**: Add IP `0.0.0.0/0` (Allow all).
5. **Connection String**: Copy the `mongodb+srv://...` string and replace `<password>` with your real password.

## 🛠️ 3. Backend (Render)
1. **New Web Service**: Connect your GitHub repo.
2. **Root Directory**: `backend`
3. **Build Command**: `npm install && npm run build`
4. **Start Command**: `npm start`
5. **Environment Variables**:
   - `MONGODB_URI`: (Your Atlas string)
   - `JWT_SECRET`: (Any random long string)
   - `ALLOWED_ORIGINS`: (Your Vercel URL - update after Step 4)

## 🎨 4. Frontend (Vercel)
1. **New Project**: Connect your GitHub repo.
2. **Root Directory**: `frontend`
3. **Framework**: Vite
4. **Environment Variables**:
   - `VITE_API_URL`: (Your Render Web Service URL)

## 🔗 5. Final Step
Once Vercel gives you your live site link, go back to Render and update the `ALLOWED_ORIGINS` variable with that link so the backend allows requests from your new site.

---
**Deployment Success!**
Your site is now live. Use the Admin Dashboard to add your first products.
