# The Manna Restaurant — Restaurant Management System

A full-stack Restaurant Management System built with **React 19, TypeScript, Vite, Tailwind CSS, Express.js, and MongoDB (Mongoose)**.

## Features

### Customer Storefront
- Modern clean white & warm orange UI with responsive mobile, tablet, and desktop layouts
- Interactive homepage with live promo deals, category cards, popular dishes, and restaurant hours
- Menu catalog with real-time search, category filters, Pure Veg toggle, price sorting, and dish detail modal
- Persistent shopping cart with Dine-In table selection, Take-Out option, promo code validation, and 5% GST calculation
- Checkout with selectable payment methods (UPI, Card, Net Banking, Cash) and duplicate-order idempotency protection
- Real-time Order Tracking (`/track`) and printable Tax Invoices
- Table Reservation booking (`/reservations`) and Customer Account/Profile with Order History & Reorder

### Staff Kitchen & Floor Portal (`/staff`)
- Live order ticket board (`Pending` → `Preparing` → `Ready` → `Completed`)
- Cash payment settlement and printable invoices
- Floor table status updates and reservation seating management

### Admin Suite (`/admin`)
- Analytics Dashboard with 6 KPI cards and Daily / Weekly / Monthly interactive revenue charts
- Menu & Categories Management (add, edit, delete, availability toggle, Veg/Non-Veg)
- Orders & Billing Management with status controls, payment tracking, and invoice printing
- Table Management & Table Reservations
- Customer Directory with cumulative order counts and spend
- Inventory Management with low-stock alerts and quick stock adjustment
- Staff Management (database-backed role/shift/status control)
- Promo Deals Management & Reports with CSV Export

## Running Locally (Single Command)

1. **Install dependencies** (if not already installed):
   ```bash
   npm run install:all
   ```
2. **Start both Frontend (`3000`) & Backend (`3001`) simultaneously** from either the workspace root or `newproject-repo`:
   ```bash
   npm run dev
   ```
   *(If MongoDB is not already running on port `27017`, the backend automatically starts a local `mongod` instance using `.mongodb-data/` when MongoDB 7/8 is installed.)*

## Default Demo Accounts (Seeded Automatically)
- **Admin Portal** (`/portal-login`): `admin@manna.com` / `admin123`
- **Staff Portal** (`/portal-login`): `staff@manna.com` / `staff123`
- **Customer Account** (`/login`): `customer@manna.com` / `customer123`
- **Sample Promo Codes**: `MANNA15`, `LUNCH10`, `FAMILY20`
