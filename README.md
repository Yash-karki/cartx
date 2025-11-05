# CartX - Premium E-commerce Platform

Full-stack e-commerce application with custom data structures (Map, LinkedList, Stack) and persistent PostgreSQL database.

## 🚀 Tech Stack

**Frontend:**
- React 18
- Vite
- Custom CSS (Glassmorphism/Neumorphism)

**Backend:**
- Node.js + Express
- PostgreSQL
- RESTful API

**Data Structures:**
- HashMap for product inventory
- Linked List for cart management
- Stack for undo/redo operations

## 📦 Features

- ✅ Product catalog with stock management
- ✅ Shopping cart with quantity controls
- ✅ Discount coupons (DISCOUNT10, LUXE50)
- ✅ Checkout with stock validation
- ✅ Undo/Redo functionality
- ✅ Real-time inventory updates
- ✅ Persistent database storage
- ✅ Success modals and error notifications
- ✅ Responsive design (Mobile + Desktop)

## 🛠️ Local Development

### Prerequisites
- Node.js 18+
- PostgreSQL database

### Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment variables:**
Create `.env` file:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/cartx
PORT=5174
NODE_ENV=development
```

3. **Seed database:**
```bash
npm run seed
```

4. **Start development servers:**
```bash
npm run dev
```

Frontend: http://localhost:5173  
Backend API: http://localhost:5174

## 🌐 Deployment

### Backend (Railway)

1. Create new project on Railway
2. Add PostgreSQL database
3. Deploy from GitHub
4. Set environment variables:
   - `DATABASE_URL` (auto-set by Railway)
   - `NODE_ENV=production`
5. Run seed command: `npm run seed`

### Frontend (Vercel/Netlify)

1. Build command: `npm run build`
2. Output directory: `dist`
3. Set environment variable:
   - `VITE_API_BASE_URL=https://your-railway-app.railway.app/api`

## 📝 API Endpoints

- `GET /api/products` - List all products
- `POST /api/products` - Create new product
- `POST /api/checkout` - Process checkout

## 🎨 Discount Codes

- `DISCOUNT10` - 10% off
- `LUXE50` - $50 off

## 📄 License

MIT
