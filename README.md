# Water-Jal — 20L Water Can Marketplace

**Live Demo:** `https://water-jal-demo.vercel.app` _(placeholder — deploy to Vercel and replace with your deployment URL)_

## Problem

Across Indian homes, shops, offices, and hostels, finding a reliable local 20L RO water-can supplier often depends on unverified phone numbers, unclear pricing, and zero visibility into whether a delivery is actually on the way.

## Solution

**Water-Jal** connects nearby customers with verified local 20L water-can plants using geospatial distance matching, transparent per-can and delivery-fee pricing, instant/morning/evening delivery slots, COD/UPI payment options, and real-time order tracking powered by Supabase.

## Key Features

- **Bilingual UI (English / हिन्दी):** Switch between English and Hindi anywhere using `lib/i18n.ts`.
- **Authentication & Role Protection:** Email/password signup and login with `customer` / `supplier` role metadata, protected routes via Next.js 16 `proxy.ts` middleware, and clean sign-out.
- **Customer Discovery (`/find`):** Browser GPS detection with instant fallback to Indian city presets (**Patna, Lucknow, Delhi, Mumbai, Bengaluru**) and adjustable search radius calling the `nearby_suppliers` PostGIS RPC.
- **Live Order Placement (`/order/[supplierId]`):** Quantity (1–100 cans), delivery address, slot (`now`, `morning`, `evening`), payment mode (`cod`, `upi`), live price preview, and Zod validation. Authoritative `total_amount` and `status` are set by Postgres triggers.
- **Real-time Order History (`/orders`):** Live status updates via Supabase Realtime, order cancellation while `placed`, and 1–5 star reviews on `delivered` orders.
- **Supplier Portal (`/supplier/setup` & `/supplier/dashboard`):** Create/edit plant coordinates, service radius, and pricing (without writing the trigger-managed `location` column), toggle availability, view earnings KPIs, and advance incoming orders (`Accept` → `Out for delivery` → `Delivered`) in real time.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript (`strict: true`, no `any`)
- **Styling:** Tailwind CSS v4
- **Backend & Realtime:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`, Row-Level Security, PostGIS RPC, Realtime)
- **Validation:** Zod (`lib/validators.ts`)
- **Testing & Quality:** Vitest, React Testing Library, jsdom, ESLint, Prettier

## Architecture

```mermaid
flowchart TD
  Browser["Browser (Customer / Supplier)"] -->|"HTTPS + Security Headers"| Proxy["Next.js proxy.ts (Session & Role Guard)"]
  Proxy --> App["Next.js App Router (Server + Client Components)"]
  App -->|"Anon Key + User JWT (RLS Enforced)"| SupabaseAuth["Supabase Auth & Profiles Trigger"]
  App -->|"RPC: nearby_suppliers"| PostGIS["Supabase Postgres + PostGIS"]
  App -->|"Orders & Reviews CRUD"| PostGIS
  PostGIS -->|"Triggers: location, total_amount, status"| PostGIS
  PostGIS -->|"Realtime WebSocket (orders)"| Browser
```

## Setup Steps

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your existing Supabase project credentials (anon key only — never use `service_role`):

   ```bash
   cp .env.example .env.local
   ```

   Required variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3. **Run development server:**
   ```bash
   npm run dev
   ```

## Seeding Demo Suppliers

Because this app connects to an existing Supabase database with Row-Level Security enabled:

1. **Via the UI (recommended):**
   - Visit `/signup?role=supplier` and create a supplier account (e.g., for Patna or Lucknow).
   - Complete `/supplier/setup` with the plant name, address, GPS coordinates (or select a city preset like Patna `25.5941, 85.1376`), radius (`10` km), price per can (`40`), and delivery fee (`10`).
2. **Via SQL (Supabase SQL Editor):**
   - Insert into `suppliers(owner_id, name, address, lat, lng, service_radius_km, can_price, delivery_fee, is_available)` using an existing supplier user's `id` as `owner_id`.
   - Do **not** provide the `location` column — the existing Postgres trigger automatically computes `location` from `lat` and `lng`.

## Running Tests, Lint, and Build

```bash
npm test          # Runs Vitest + React Testing Library suite
npm run lint      # Runs ESLint (including strict no-any check)
npm run build     # Verifies production Next.js TypeScript + App Router build
```

## Deploying on Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel**.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` under **Project Settings → Environment Variables**.
4. Deploy (`next build` and `next start` are configured automatically).

## Security and Accessibility

- **Security:** Uses only the Supabase `anon` key and relies on PostgreSQL Row-Level Security (RLS) plus database triggers for `location`, `total_amount`, and initial `status`. Every form and server action validates inputs with Zod, sanitizes text without `dangerouslySetInnerHTML`, and sets strict response headers in `next.config.ts` (`Content-Security-Policy`, `X-Frame-Options: DENY`, `Referrer-Policy`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`).
- **Accessibility:** Semantic HTML landmarks, single `<h1>` per page, explicit `<label>` associations, `aria-live` status and error announcements, visible focus outlines, keyboard-operable controls, WCAG AA color contrast, `next/image` alt text, and `>= 44px` (`min-h-11`) touch targets.
