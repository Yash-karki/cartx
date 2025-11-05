# 🚀 Deployment Guide - CartX

## Railway Backend Deployment (Step-by-Step)

### 1. Create Railway Account
- Go to https://railway.app
- Sign up with GitHub

### 2. Create New Project
1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Connect your GitHub account
4. Select your CartX repository

### 3. Add PostgreSQL Database
1. In your project, click "New"
2. Select "Database" → "PostgreSQL"
3. Railway will automatically create `DATABASE_URL` environment variable

### 4. Configure Environment Variables
Railway dashboard → Variables tab:
```
NODE_ENV=production
```
(DATABASE_URL is auto-set by Railway)

### 5. Configure Build Settings
Railway will auto-detect Node.js. Verify:
- **Build Command:** (leave empty, no build needed for backend)
- **Start Command:** `node server/index.js`
- **Root Directory:** `/` (or leave empty)

### 6. Seed Database
After first deployment:
1. Go to Railway dashboard
2. Click on your service
3. Go to "Settings" → "Deploy"
4. Run command: `npm run seed`

OR use Railway CLI:
```bash
railway run npm run seed
```

### 7. Get Your Backend URL
- Railway will provide a URL like: `https://cartx-production.up.railway.app`
- Copy this URL for frontend configuration

---

## Vercel Frontend Deployment

### 1. Install Vercel CLI (Optional)
```bash
npm i -g vercel
```

### 2. Configure Environment Variable
Create `.env.production` file:
```env
VITE_API_BASE_URL=https://your-railway-app.railway.app/api
```

### 3. Deploy via Vercel Dashboard
1. Go to https://vercel.com
2. Import your GitHub repository
3. Configure:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Root Directory:** `/`

4. Add Environment Variable:
   - Key: `VITE_API_BASE_URL`
   - Value: `https://your-railway-app.railway.app/api`

5. Click "Deploy"

### 4. OR Deploy via CLI
```bash
cd d:/cartx
vercel --prod
```

---

## Netlify Frontend Deployment (Alternative)

### 1. Via Netlify Dashboard
1. Go to https://netlify.com
2. "Add new site" → "Import from Git"
3. Select your repository
4. Configure:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`

5. Environment variables:
   - `VITE_API_BASE_URL` = `https://your-railway-app.railway.app/api`

### 2. Via Netlify CLI
```bash
npm i -g netlify-cli
netlify deploy --prod
```

---

## Post-Deployment Checklist

✅ Backend is running on Railway  
✅ PostgreSQL database is connected  
✅ Database is seeded with initial products  
✅ Frontend is deployed on Vercel/Netlify  
✅ Frontend can communicate with backend API  
✅ Test all features:
   - Load products
   - Add new product
   - Add to cart
   - Apply discount
   - Checkout
   - Undo/Redo

---

## Troubleshooting

### Backend Issues

**Database connection error:**
- Check `DATABASE_URL` in Railway variables
- Ensure PostgreSQL service is running

**API not responding:**
- Check Railway logs
- Verify `PORT` is not hardcoded (Railway assigns dynamically)

### Frontend Issues

**API calls failing:**
- Check `VITE_API_BASE_URL` environment variable
- Verify CORS is enabled on backend
- Check browser console for errors

**Build fails:**
- Clear node_modules: `rm -rf node_modules && npm install`
- Check for TypeScript errors
- Verify all dependencies are in package.json

---

## Environment Variables Summary

### Backend (Railway)
```
DATABASE_URL=<auto-set-by-railway>
NODE_ENV=production
```

### Frontend (Vercel/Netlify)
```
VITE_API_BASE_URL=https://your-railway-app.railway.app/api
```

---

## Useful Commands

```bash
# Local development
npm run dev

# Build frontend
npm run build

# Seed database (local)
npm run seed

# Start production server (backend)
npm start

# Railway CLI
railway login
railway link
railway run npm run seed
railway logs

# Vercel CLI
vercel login
vercel --prod

# Netlify CLI
netlify login
netlify deploy --prod
```

---

## Support

If you encounter issues:
1. Check Railway logs: `railway logs`
2. Check browser console (F12)
3. Verify environment variables
4. Test API endpoints directly with Postman/curl
