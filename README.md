# Lamset Anaqa (لمسة أناقة) — Women's Fashion E-Commerce Platform

A full-stack, bilingual (Arabic RTL default + English LTR), dual-theme (Light Mode default + Dark Mode) luxury women's fashion e-commerce platform with a protected Admin Studio and a MongoDB-backed AI Shopping Assistant.

## Architecture

- **Frontend (`/frontend`)**: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, Framer Motion, Lucide React, Recharts.
- **Backend (`/backend`)**: Node.js, Express.js, TypeScript, MongoDB, Mongoose, JWT (HTTP-only cookies), bcryptjs, Zod validation, Cloudinary upload, Rate limiting.
- **Database**: MongoDB (`lamset_anaqa`) with Models for `Product`, `Category`, `Order`, `Admin`, `StoreSettings`, `FAQ`, `ChatConversation`.

## Setup Instructions

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed   # Seeds initial admin, categories, products, FAQs, and sample orders
npm run dev    # Runs Express API on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev    # Runs Next.js Storefront & Admin on http://localhost:3000
```

### 3. Default Admin Login
Navigate to `http://localhost:3000/admin` and sign in with the credentials configured in `backend/.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).
