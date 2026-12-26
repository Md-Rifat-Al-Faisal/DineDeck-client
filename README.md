<div align="center">

# DineDeck — Curated Catering & Event Dining Platform

**A three-role, fixed-price catering management platform built around a transparent Pay-After-Completion workflow, immutable menu snapshots, 4-stage live event tracking, SSLCommerz verified checkout, and a grounded Google Gemini AI catering concierge.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-dine--deck--client.vercel.app-183D32?style=for-the-badge&logo=vercel&logoColor=white)](https://dine-deck-client.vercel.app)
[![Live API](https://img.shields.io/badge/Live_API-dinedeck--server.onrender.com-46E3B7?style=for-the-badge&logo=render&logoColor=183D32)](https://dinedeck-server.onrender.com)
[![Server Repo](https://img.shields.io/badge/Server_Repo-DineDeck--server-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Md-Rifat-Al-Faisal/DineDeck-server)

<br />

![DineDeck Homepage](./public/homepage.png)

</div>

---

## Tech Stack

<div align="center">

### Frontend & UI
![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?style=for-the-badge&logo=shadcnui&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-22B5BF?style=for-the-badge&logo=chartdotjs&logoColor=white)
![Lucide Icons](https://img.shields.io/badge/Lucide_Icons-F56565?style=for-the-badge&logo=lucide&logoColor=white)

### Backend, Auth, Payments & AI
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Better Auth](https://img.shields.io/badge/Better_Auth_JWKS-183D32?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Google OAuth](https://img.shields.io/badge/Google_OAuth-4285F4?style=for-the-badge&logo=google&logoColor=white)
![SSLCommerz](https://img.shields.io/badge/SSLCommerz-0052CC?style=for-the-badge&logo=stripe&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Gemini_AI-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)

</div>

---

## Pay-After-Completion Workflow

1. **Discover & Lock Fixed Pricing**: Hosts browse curated per-person BDT menus by occasion category, price range, and guest count—locking an immutable course-by-course menu snapshot at booking (`৳0` upfront).
2. **Manager Review & Confirmation**: Catering Managers inspect customer details and menu snapshots, then **Accept** (`Confirmed`) or **Decline** (`Rejected`) requests with real-time in-app notifications.
3. **4-Stage Live Execution**: Managers progress events strictly through **`Confirmed` → `Preparation` → `In Progress` → `Completed`** with a full timestamped audit trail.
4. **Verified SSLCommerz Settlement**: Once marked `Completed`, single-session **SSLCommerz** checkout unlocks. Payment settles atomically via MongoDB ACID transactions only after server-side `val_id` / gateway verification, exact BDT paisa matching, and currency validation.
5. **Verified Reviews & Testimonials**: Completed and paid bookings unlock one verified review per booking, automatically powering package rating summaries and the homepage **What Hosts Say** testimonials section.

---

## Key Features

### Public Storefront & Catalog
- **Editorial Landing Page (`/`)**: Parallax hero with spotlight CTA, bento occasion categories, featured menus with aggregated star ratings, sticky 4-stage workflow guide, live verified testimonials (`GET /api/reviews/featured`), accordion FAQ, and caterer onboarding CTA.
- **Advanced Menu Catalog (`/packages`)**: Backend search, occasion category filters, min/max per-person BDT range filtering, sorting (**Newest**, **Price: Low → High**, **Price: High → Low**), and server-side pagination.
- **Package Details (`/packages/[id]`)**: Interactive guest-count slider with live BDT total calculation, course-grouped embedded menus, verified caterer profile, wishlist toggle, customer reviews, and mobile sticky reserve bar.
- **Grounded Gemini AI Concierge (`Ask DineDeck AI`)**: Multi-turn assistant grounded in live active packages with deterministic server-side guest-count and BDT budget eligibility filtering and clickable package cards.

### Role-Based Dashboards

| Role | Route | Capabilities |
|---|---|---|
| **Customer** | `/dashboard/customer` | KPI overview, Recharts spending & status charts, booking lifecycle tracker, printable **PDF Quotation**, single-session **SSLCommerz** checkout & verified receipt, wishlist, notifications, verified reviews, and profile editor. |
| **Catering Manager** | `/dashboard/manager` | Operational KPIs & revenue analytics, package CRUD with embedded multi-course dish builder, incoming request approval (`Accept` / `Reject`), sequential 4-stage event tracker, event calendar, payment settlement history, and customer reviews. |
| **Admin** | `/dashboard/admin` | Full-width platform analytics, category CRUD, manager provisioning & activity inspector (packages + filtered bookings), customer role & status management, global package moderation (`Featured` / `Hidden`), all-bookings monitor, and transaction audit & refund controls. |

---

## Architecture & Security Highlights

- **Same-Origin First-Party Auth Proxy**: Next.js `rewrites()` proxies `/api/:path*` to the Express 5 server so Better Auth HTTP-only session cookies remain first-party across strict browsers, backed by JWKS JWT verification (`jose`) and live MongoDB role/active-account checks.
- **ACID Payment Integrity**: Single active checkout lock per booking, server-enforced BDT minor-unit (`paisa`) math, `val_id` + `sessionkey` gateway reconciliation fallbacks, and atomic booking + payment settlement transactions.
- **Responsive Design**: Editorial forest green (`#183D32`), champagne gold (`#C6A36A`), warm ivory (`#F8F5EF`), and terracotta (`#B85D3B`) palette engineered cleanly from `390px` mobile to `1440px+` wide desktop dashboards.

---

## Local Development

### 1. Clone & Install

```bash
git clone https://github.com/Md-Rifat-Al-Faisal/DineDeck-client.git
cd DineDeck-client
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```env
API_URL=http://localhost:5000
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_NAME=DineDeck
```

| Variable | Description |
| --- | --- |
| `API_URL` | Backend Express + MongoDB server origin used by Next.js `rewrites()` for same-origin `/api/:path*` proxying |
| `NEXT_PUBLIC_API_URL` | Fallback backend origin for SSR / rewrite configuration |
| `NEXT_PUBLIC_APP_NAME` | Application display name (`DineDeck`) |

> **Production (Vercel):** Set `API_URL=https://dinedeck-server.onrender.com` in Vercel environment variables.

### 3. Run Locally

```bash
# Development server (http://localhost:3000)
npm run dev

# Lint check
npm run lint

# Production build
npm run build
```

---

## Evaluator Access & Deployment Links

- **Customer Account**: Register directly at `/register` (new sign-ups default to `customer`; privileged roles cannot be self-assigned).
- **Manager & Admin Accounts**: Provided privately in the assignment submission portal rather than exposed in public UI or repository docs.
- **Live Client**: https://dine-deck-client.vercel.app
- **Live API Server**: https://dinedeck-server.onrender.com
- **Server Repository**: https://github.com/Md-Rifat-Al-Faisal/DineDeck-server
