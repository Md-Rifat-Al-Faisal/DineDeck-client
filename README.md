# DineDeck — Catering Service Management Platform (Client)

DineDeck is a three-role catering service management platform built around a **Pay-After-Completion** fixed-price hospitality workflow. Event hosts browse verified per-person catering packages, lock in immutable course-by-course menu snapshots, track four sequential service execution stages, settle payment via **SSLCommerz** only after their event is completed, and submit verified post-settlement reviews.

---

## Pay-After-Completion Workflow

1. **Discover & Request**: Customers browse fixed-price catering packages by occasion category and per-person BDT budget, then submit an event booking request with venue, date, and guest count (no price negotiation, custom quotes, or advance deposits).
2. **Manager Review & Confirmation**: Catering Managers inspect full customer and menu snapshot details, then accept (`Confirmed`) or decline (`Rejected`) incoming requests. Customers receive in-app notifications immediately.
3. **4-Stage Event Execution**: Managers advance confirmed bookings strictly through four sequential stages: **`Confirmed` → `Preparation` → `In Progress` → `Completed`** (`confirmed` → `preparation` → `in_progress` → `completed`).
4. **Verified Post-Event Settlement (SSLCommerz)**: Once an event reaches `Completed`, single-session SSLCommerz checkout unlocks. Payment status changes to `Paid` only after backend `val_id`, BDT currency, exact paisa total, and ACID booking/payment verification succeed.
5. **Verified Reviews & Testimonials**: Completed and paid bookings unlock one verified review per booking, feeding package rating summaries and homepage client testimonials.

---

## Tech Stack & Installed Packages

- **Framework**: Next.js `16.5.3` (App Router, JavaScript/JSX), React `19.3.1`
- **Styling & UI Primitives**: Tailwind CSS `4.3.3`, ShadCN UI (`shadcn`, `@base-ui/react`, `class-variance-authority`, `clsx`, `cn`, `tailwind-merge`, `tw-animate-css`), `lucide-react`
- **Motion & Data Visualization**: `framer-motion`, `recharts`
- **Feedback**: `sonner` toast notifications + accessible inline alert/status banners
- **Backend Integration**: Native `fetch` through Next.js same-origin `/api/:path*` proxy rewrites to the Express 5 + native MongoDB backend (Better Auth session cookies + JWKS JWT Bearer authorization)

---

## Key Features

### Public Storefront & Challenge 1 Catalog
- Animated landing page (`/`) featuring hero CTAs, dynamic catering categories, featured packages with rating badges, 4-stage workflow guide, trust highlights, dynamic verified client testimonials (`GET /api/reviews/featured`), and catering partner CTA
- Full `/packages` catalog powered by backend search, category filtering, min/max per-person price range validation, sorting (**Newest First**, **Price: Low to High**, **Price: High to Low**), and server-side pagination
- Detailed `/packages/[id]` view with course-grouped embedded menus, business profile details, verified reviews, and idempotent fixed-price booking form
- About Us (`/about`) and persisted Contact & Partner Inquiry desk (`/contact` → `POST /api/inquiries`; footer newsletter widget is a lightweight UI-only preview)

### Role-Protected Dashboards (Challenge 2 & Challenge 3)
- **Customer Dashboard (`/dashboard/customer`)**: Required KPIs (Total Bookings, Pending Requests, Confirmed Bookings, Completed Events, Total Paid), paid-date monthly spending & status distribution charts, recent bookings list, paginated package explorer, booking cancellation (pending only), live stage progress refresh, verified SSLCommerz payment & receipt flow, payment history, verified review submission, and profile editor.
- **Catering Manager Dashboard (`/dashboard/manager`)**: Operational KPIs (Total Packages, Booking Requests, Confirmed Bookings, Completed Events, Total Revenue, Awaiting Payment), monthly revenue & booking charts, package CRUD with embedded dish builder and read-only menu viewer, incoming booking request review modal (`Accept` / `Reject`), sequential 4-stage event tracker, scoped transaction details & awaiting balances, customer reviews, and business profile editor.
- **Admin Dashboard (`/dashboard/admin`)**: Platform-wide KPIs (Customers, Catering Managers, Total Packages, Total Bookings, Completed Events, Platform Revenue), Recharts analytics, category CRUD, manager onboarding/activation & activity inspection (packages + bookings), customer inspection & role assignment (`Manager` / `Admin`), global package moderation/editing & menu inspection, all-bookings monitor with manager/status/payment/date filters, and payment transaction verification monitor.

### Grounded Gemini AI Catering Assistant & In-App Notifications
- Global **Ask DineDeck AI** widget grounded in live active packages, active categories/providers, and server-computed guest & BDT budget eligibility checks with clickable package cards
- Live **NotificationBell** in both the public Navbar and Dashboard header showing unread booking and payment updates

---

## Environment Variables

Copy `.env.example` to `.env.local`:

```env
API_URL=http://localhost:5000
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_NAME=DineDeck
```

| Variable | Description |
| --- | --- |
| `API_URL` | Backend Express + MongoDB server origin used by Next.js `rewrites()` to proxy `/api/:path*` on the same origin |
| `NEXT_PUBLIC_API_URL` | Fallback backend origin for SSR / rewrite configuration |
| `NEXT_PUBLIC_APP_NAME` | Application display name (`DineDeck`) |

> **Production Proxy Setup (Vercel):** Set `API_URL=https://dinedeck-server.onrender.com` in Vercel project environment variables. Browser requests call relative `/api/...` on the Vercel origin so Better Auth cookies remain first-party across strict browsers.

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server on http://localhost:3000
npm run dev

# Run ESLint checks
npm run lint

# Build production bundle
npm run build
```

---

## Evaluator Access

- **Customer Account**: Register directly at `/register` (default role is `customer`; privileged roles cannot be self-assigned).
- **Catering Manager & Admin Accounts**: Privileged evaluator credentials are submitted privately with the assignment submission rather than exposed in public UI or repository documentation.

---

## Deployment & Repository Links

- **Live Client URL**: https://dine-deck-client.vercel.app
- **Live API Server URL**: https://dinedeck-server.onrender.com
- **Server Repository**: https://github.com/Md-Rifat-Al-Faisal/DineDeck-server
