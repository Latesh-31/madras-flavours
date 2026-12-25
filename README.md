# Single-Vendor E-Commerce Platform

A production-ready, single-vendor direct-to-consumer (D2C) e-commerce web application built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS**, and **Supabase**.

Specialized for natural and organic goods, farm-direct harvests, wellness essentials, and artisanal food products.

---

## 🌟 Key Features

### 🛒 Customer Storefront & Shopping Experience
- **Frictionless Browsing & Guest Cart**: Browse catalog, filter by collection, adjust quantities, and add items directly to cart without mandatory login.
- **Direct Buy Now**: 1-click checkout option on every product detail page bypassing cart drawer.
- **Live Search & Dynamic Filtering**: Instant search across titles, descriptions, categories, and health benefits, paired with price range brackets and sort options (Featured, Price Low-High, Price High-Low, Name A-Z).
- **Variant Selector**: Seamless pack size selection (500g, 1kg, 500ml, 1L, etc.) with automatic price and stock recalculation.
- **Promo Code Engine**: Dynamic discount calculation supporting percentage off (`WELCOME10`), tiered discounts (`ORGANIC15`, `PURE200`), and free delivery (`FREESHIP`).
- **Free Shipping Progress Tracker**: Visual progress bar indicating remaining spend to reach free shipping (default threshold: ₹999).
- **Nationwide Cash on Delivery (COD)**: Supports Cash on Delivery across all valid 6-digit Indian PIN codes (`/^[1-9]\d{5}$/`).
- **Online Payments Ready**: Integrated Razorpay checkout flow with webhook and signature verification.
- **Printable Tax Invoices**: Customers can view, download, or print official itemized tax invoices directly from `/orders`.

### 🛡️ Admin Management Panel
- **Analytics Overview**: High-level sales metrics, recent order tracking, inventory counts, and total catalog valuation.
- **Order Processing**: Real-time status updates (Pending → Confirmed → Processing → Shipped → Delivered → Cancelled).
- **Product Catalog Management**: Create, edit, and update organic product specifications (Packaging types, Harvest Origin, Processing method, Shelf life, and Net weights).
- **Bulk Import**: CSV product upload endpoint supporting comprehensive organic product schemas.

---

## 🧱 Architecture & Tech Stack

- **Framework**: Next.js 16.2.10 (App Router, Turbopack)
- **UI & Styling**: React 19, Tailwind CSS, Lucide Icons, Canvas Confetti
- **State Management**: Zustand (cart store, product store, admin store)
- **Backend & Database**: Supabase PostgreSQL with Row Level Security (RLS)
- **Authentication**: Supabase Auth (Cookie-based SSR sessions via `@supabase/ssr`)
- **Validation**: Zod schema validation
- **Testing**: Vitest (`npx vitest run`)

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18.18+ or Node.js 20+
- npm or pnpm

### 2. Environment Configuration
Create a `.env.local` file in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...

# Payments (Optional for live Razorpay)
NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Email Notifications (Optional for Resend)
RESEND_API_KEY=
STORE_ADMIN_EMAIL=admin@store.com
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Production Build & Test
```bash
# Run unit & validation tests
npx vitest run

# Run production build
npm run build

# Start production server
npm run start -- -p 3000
```

---

## 👥 Default Accounts

| Role | Email | Default Password | Access |
|---|---|---|---|
| **Store Admin** | `admin@store.com` | `Admin@123` | Full Admin Dashboard (`/admin`), Orders, Inventory |
| **Customer** | `user@store.com` | `User@123` | Storefront, Checkout, Order History (`/orders`) |

---

## 📄 License
Private & Proprietary. All rights reserved.
