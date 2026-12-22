# SOCIEBUY — Community Group-Buying Platform (India / INR)

**Buy together. Save together.**

SOCIEBUY aggregates move-in demand from newly constructed residential societies across India so residents unlock bulk pricing, compare verified vendor quotations side by side, and coordinate society-gate deliveries transparently.

---

## Core Architecture

- **5 Role Portals**: Resident (`/dashboard/resident`), Society Admin (`/dashboard/society`), Vendor / Supplier (`/dashboard/vendor`), Builder Partner (`/dashboard/builder`), and Platform Admin (`/admin`).
- **30-Table PostgreSQL + RLS Schema**: [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql) covering users, profiles, builders, societies, society members, vendors, documents, products, campaigns, non-binding interests, offers, quotations, bulk orders, customer orders, payments, refunds, deliveries, events, wishlists, notifications, support tickets, configurable platform fees, and audit logs.
- **Server-Side Payment & Duplicate Order Guards**:
  - `POST /api/orders`: Validates idempotency key, prevents duplicate orders per `(campaignId, userId)`, prevents inventory over-allocation, and computes transparent checkout totals.
  - `POST /api/payments/verify`: Verifies Razorpay test-mode HMAC-SHA256 signature on the server before marking any order `confirmed` or decrements stock.
  - `POST /api/quotations`: Highlights lowest quote, fastest delivery, longest warranty, and composite best-overall offer without blindly auto-selecting cheapest.

---

## Local Setup & Deployment

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and server-only `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`.
2. Apply `supabase/migrations/001_initial_schema.sql` in Supabase SQL Editor.
3. Run `npm install && npm run dev` and open [http://localhost:3000](http://localhost:3000).
4. Deploy on Vercel with the same environment variables (`NEXT_PUBLIC_*` public keys only; never expose service-role or Razorpay secrets in client code).
