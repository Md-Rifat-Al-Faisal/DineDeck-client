# DineDeck — Curated Catering & Event Dining Platform (Client)

DineDeck is a full-stack catering marketplace and event-operations platform built with a **Pay-After-Completion** hospitality model. Customers browse curated catering packages, submit event booking requests, track 4-stage kitchen & event execution, pay securely via **SSLCommerz** only after their event is completed, and leave verified post-event reviews.

---

## Pay-After-Completion Workflow

1. **Discover & Request**: Customers explore catering packages by event category, guest capacity, and per-person pricing, then submit an event booking request with venue, date, and guest count.
2. **Manager Review & Acceptance**: Catering Managers review incoming requests, accept or decline with operational notes, and lock in event preparation.
3. **4-Stage Event Execution**: Managers advance confirmed events through four live stages (`CONFIRMED` → `PREPARING` → `SERVED` → `COMPLETED`).
4. **Post-Event Payment (SSLCommerz)**: Once an event reaches `COMPLETED`, the customer's payment action unlocks. Payments are processed via SSLCommerz with server-side validation and clean `/payment/success`, `/payment/fail`, and `/payment/cancel` callbacks.
5. **Verified Reviews**: After payment is settled, customers can submit verified ratings and reviews tied directly to their completed booking.

---

## Tech Stack

- **Framework**: Next.js (App Router, Plain JS/JSX)
- **Styling & UI**: Tailwind CSS v4, ShadCN UI (`@base-ui/react`), Lucide Icons
- **Motion & Charts**: Framer Motion, Recharts
- **Authentication**: BetterAuth JWT session flow with role-based route protection (`CUSTOMER`, `MANAGER`, `ADMIN`)
- **Payments**: SSLCommerz gateway integration
- **AI Concierge**: Grounded Gemini AI Catering Assistant (`/api/ai/status`, `/api/ai/chat`)
- **Notifications**: Sonner toast notifications

---

## Key Features

### Public Catalog (Challenge 1)
- Animated home page showcasing featured packages, event categories, and how DineDeck works
- Full `/packages` catalog with search, category filtering, guest-count/price sorting, and pagination
- Rich `/packages/[id]` detail pages with embedded multi-course menus, dietary tags, verified customer reviews, and direct booking request form
- About (`/about`) and Contact (`/contact`) pages

### 3-Role Dashboards (Challenge 2 & 3)
- **Customer Dashboard (`/dashboard/customer`)**: Overview stats, booking request tracking, live event stage progress, post-completion SSLCommerz payment flow, verified review submission, payment history, and profile management.
- **Catering Manager Dashboard (`/dashboard/manager`)**: Operational KPIs, incoming request queue (accept/decline), 4-stage event execution controls, embedded menu builder & package management, payout/payment tracking, customer review moderation/overview, and profile settings.
- **Admin Dashboard (`/dashboard/admin`)**: Platform-wide analytics with Recharts visualizations, category management, manager & customer account management, global package oversight, booking oversight, and transaction/refund management.

### Grounded Gemini AI Catering Assistant
- Floating **Ask DineDeck AI** widget mounted globally across public pages and dashboards
- Checks live AI availability (`GET /api/ai/status`) and grounds recommendations in the live package catalog (`POST /api/ai/chat`)
- Renders clickable suggested package cards linking directly to `/packages/[id]`

---

## Environment Variables

Copy `.env.example` to `.env.local` and configure the values for your environment:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_NAME=DineDeck
```

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the DineDeck Express/Prisma backend API |
| `NEXT_PUBLIC_APP_NAME` | Display name used in UI metadata and branding |

---

## Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Lint codebase
npm run lint

# Create production build
npm run build
```

---

## Demo Credentials

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| **Admin** | `admin@dinedeck.com` | `ChangeMe123!` | Full platform analytics, categories, users, and refunds |
| **Catering Manager** | `manager@dinedeck.com` | `Manager123!` | Package & menu builder, request approvals, 4-stage event controls |
| **Customer** | *Register any new account* | *Your choice* | Browse packages, book events, pay after completion, leave reviews |

---

## Deployment Links

- **Live Client URL**: [https://dine-deck-client.vercel.app](https://dine-deck-client.vercel.app)
- **Live API URL**: [https://dinedeck-server.onrender.com](https://dinedeck-server.onrender.com)
- **Server Repository**: [https://github.com/Md-Rifat-Al-Faisal/DineDeck-server](https://github.com/Md-Rifat-Al-Faisal/DineDeck-server)
