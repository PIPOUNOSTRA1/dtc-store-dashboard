# NAWABEAUTY.SHOP - Complete Technical Documentation

## For AI Coder: Project Overview & Architecture

---

## 1. PROJECT STRUCTURE

```
/mnt/agents/output/app/
├── api/                          # Backend API (Hono + tRPC)
│   ├── boot.ts                   # Server entry point + migration + sheets
│   ├── context.ts                # tRPC context (auth user)
│   ├── middleware.ts             # tRPC procedures (publicQuery, adminQuery)
│   ├── router.ts                 # Main router (registers all sub-routers)
│   ├── auth-router.ts            # Kimi OAuth auth router
│   ├── lib/                      # Internal utilities
│   │   ├── env.ts                # Environment variables
│   │   ├── cookies.ts            # Cookie helpers
│   │   ├── http.ts               # HTTP utilities
│   │   └── vite.ts               # Static file serving
│   ├── queries/                  # Database queries
│   │   └── connection.ts         # Drizzle DB connection
│   ├── routers/                  # Feature routers
│   │   ├── product-router.ts     # Product CRUD
│   │   ├── order-router.ts       # Order creation & management
│   │   ├── analytics-router.ts   # Dashboard analytics
│   │   └── pixel-router.ts       # Server-side CAPI tracking
│   └── kimi/                     # Kimi OAuth SDK (DO NOT MODIFY)
├── contracts/                    # Shared types (frontend + backend)
│   ├── constants.ts
│   ├── errors.ts
│   └── types.ts
├── db/                           # Database schema & migrations
│   ├── schema.ts                 # All table definitions
│   ├── relations.ts              # Drizzle relations
│   └── seed.ts                   # Seed script
├── docker/                       # Docker configuration
│   ├── frontend.Dockerfile
│   ├── backend.Dockerfile
│   ├── docker-compose.yml
│   └── nginx.conf
├── csv-templates/                # CSV import templates
│   ├── products-template.csv
│   └── orders-template.csv
├── src/                          # Frontend (React + Vite)
│   ├── main.tsx                  # Entry point (TRPCProvider + BrowserRouter)
│   ├── App.tsx                   # Routes + Layout
│   ├── config.ts                 # NAWABEAUTY brand config
│   ├── const.ts                  # Frontend constants
│   ├── index.css                 # Global styles
│   ├── stores/
│   │   └── cartStore.ts          # Zustand cart store
│   ├── hooks/
│   │   ├── useAuth.ts            # Auth hook
│   │   └── usePixelTracking.ts   # Pixel tracking hook
│   ├── providers/
│   │   └── trpc.tsx              # tRPC client setup
│   ├── pages/
│   │   ├── Login.tsx             # Kimi OAuth login
│   │   ├── NotFound.tsx          # 404 page
│   │   ├── ProductPage.tsx       # Product detail + Add to Cart
│   │   ├── CartPage.tsx          # Shopping cart + upsell
│   │   ├── CheckoutPage.tsx      # Checkout form + payment
│   │   ├── OrderSuccessPage.tsx  # Thank you page
│   │   └── DashboardPage.tsx     # Admin dashboard
│   ├── sections/                 # Homepage sections (from template)
│   │   ├── HeroField.tsx
│   │   ├── PhilosophyCarousel.tsx
│   │   ├── ImmersiveGallery.tsx
│   │   ├── MediumsGlossary.tsx
│   │   └── Footer.tsx
│   ├── components/
│   │   ├── Navigation.tsx        # Nav with cart icon
│   │   ├── FluidBackground.tsx   # Three.js shader background
│   │   ├── AuthLayout.tsx        # Auth wrapper
│   │   └── ecom/                 # E-commerce components
│   └── lib/
│       └── utils.ts
├── public/                       # Static assets
│   └── images/                   # Product images
│       ├── product-hair-oil.jpg
│       ├── product-hair-mask.jpg
│       ├── product-serum.jpg
│       └── product-shampoo.jpg
├── .env                          # Environment variables
├── .env.example                  # Full env example
├── .env.frontend.example         # Frontend-only env example
├── google-sheets-integration.js  # Google Apps Script code
├── drizzle.config.ts             # Drizzle ORM config
├── vite.config.ts                # Vite config
├── tsconfig.json                 # TypeScript config
└── package.json                  # Dependencies & scripts
```

---

## 2. TECH STACK

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS + shadcn/ui |
| Backend | Hono + tRPC 11.x |
| Database | MySQL + Drizzle ORM |
| Auth | Kimi OAuth 2.0 |
| State | Zustand (cart) |
| Charts | Recharts |
| Notifications | Sonner |
| Build | Vite + esbuild |

---

## 3. DATABASE SCHEMA

### Tables:

**`users`** - OAuth users with roles (user/admin)
**`products`** - Product catalog with inventory, pricing, ingredients
**`orders`** - Orders with customer info, payment, tracking IDs
**`orderItems`** - Line items linked to orders
**`pixelEvents`** - Server-side pixel event log

### Key Relationships:
- orders → orderItems (one-to-many)
- products → orderItems (referenced by productId)

---

## 4. API ROUTERS (tRPC)

### `product.*`
- `product.list` - List all active products
- `product.featured` - Get featured products only
- `product.getBySlug` - Get product by slug
- `product.getById` - Get product by ID

### `order.*`
- `order.create` - Create new order (public)
- `order.getById` - Get order by ID (public, for thank you page)
- `order.getByNumber` - Get order by order number
- `order.list` - List all orders (admin only)
- `order.updateStatus` - Update order status (admin only)
- `order.updatePayment` - Update payment status (admin only)
- `order.delete` - Delete order (admin only)

### `analytics.*` (all admin only)
- `analytics.summary` - Dashboard summary stats
- `analytics.ordersByStatus` - Orders grouped by status
- `analytics.revenueByDate` - Revenue chart data (30 days)
- `analytics.topProducts` - Best selling products
- `analytics.recentOrders` - Latest 10 orders
- `analytics.paymentMethods` - Payment method breakdown

### `pixel.*`
- `pixel.sendCapi` - Send server-side CAPI event

### `auth.*`
- `auth.me` - Get current user
- `auth.logout` - Clear session

---

## 5. PIXEL TRACKING ARCHITECTURE

### Web Pixels (Frontend - Deferred Loading)
All web pixels load **3 seconds after page load** for performance:

1. **Facebook Pixel** - `fbq()` - Loaded from `connect.facebook.net`
2. **TikTok Pixel** - `ttq.track()` - Loaded from `analytics.tiktok.com`
3. **Snapchat Pixel** - `snaptr()` - Loaded from `sc-static.net`

### Events Tracked:
| Event | Trigger | Platforms |
|-------|---------|-----------|
| PageView | Every page load | FB, TT, SC |
| ViewContent | Product page view | FB, TT, SC |
| AddToCart | Add to cart click | FB, TT, SC |
| InitiateCheckout | Cart page visit | FB, TT, SC |
| Purchase | Order placed | FB, TT, SC |
| PurchaseConfirmed | Order success page | FB, TT |

### CAPI (Server-Side) - Backend
- Located in: `api/routers/pixel-router.ts`
- SHA-256 hashing for email/phone (with `+` prefix for phone as required by TikTok)
- Event deduplication via unique `eventId` per event
- Automatic logging to `pixelEvents` table

### Environment Variables Needed:
```
VITE_FB_PIXEL_ID=xxx (frontend)
VITE_TT_PIXEL_ID=xxx (frontend)
VITE_SC_PIXEL_ID=xxx (frontend)
FB_CAPI_TOKEN=xxx (backend)
TT_CAPI_TOKEN=xxx (backend)
SC_CAPI_TOKEN=xxx (backend)
```

---

## 6. GOOGLE SHEETS INTEGRATION

### Two Methods:

**Method 1: Webhook (Built-in)**
- Endpoint: `POST /api/webhooks/sheets/order`
- Backend sends order data directly to Google Sheets API using Service Account
- Requires: `GOOGLE_SHEETS_ID`, `GOOGLE_CLIENT_EMAIL`, `GOOGLE_PRIVATE_KEY`

**Method 2: Google Apps Script (Standalone)**
- File: `google-sheets-integration.js`
- Deploy as Web App in Google Apps Script
- Backend sends POST to the Apps Script URL
- Includes daily summary email function

### Sheet Columns:
A: Timestamp | B: Order # | C: Customer | D: Phone | E: Email | F: Address | G: Payment | H: Total | I: Status | J: Items | K: Source | L: City

---

## 7. ENVIRONMENT VARIABLES

### Production (.env):
```env
# App
APP_ID=xxx
APP_SECRET=xxx
VITE_APP_ID=xxx
VITE_KIMI_AUTH_URL=https://auth.kimi.com

# Database
DATABASE_URL=mysql://USER:PASS@HOST:PORT/DB

# OAuth
KIMI_AUTH_URL=https://auth.kimi.com
KIMI_OPEN_URL=https://open.kimi.com
OWNER_UNION_ID=xxx

# Web Pixels (Frontend)
VITE_FB_PIXEL_ID=xxx
VITE_TT_PIXEL_ID=xxx
VITE_SC_PIXEL_ID=xxx

# CAPI Tokens (Backend)
FB_CAPI_TOKEN=xxx
TT_CAPI_TOKEN=xxx
SC_CAPI_TOKEN=xxx

# Google Sheets
GOOGLE_SHEETS_ID=xxx
GOOGLE_CLIENT_EMAIL=xxx
GOOGLE_PRIVATE_KEY=xxx

# URLs
APP_URL=https://nawabeauty.shop
API_URL=https://api.nawabeauty.shop
```

---

## 8. DOCKER DEPLOYMENT

### Build & Run:
```bash
cd docker
docker-compose up --build -d
```

### Services:
- **frontend** (port 80) - Nginx serving React app
- **backend** (port 3000) - API server with auto-migration
- **db** (port 3306) - MySQL database

### Backend auto-migration:
The backend Dockerfile runs `npx drizzle-kit migrate` before starting the server.

---

## 9. DEPLOYMENT TO EASYPANEL

### Steps:
1. Push code to GitHub
2. In EasyPanel, create new project from Git
3. Add environment variables from `.env.example`
4. For database, use EasyPanel's MySQL service or your Postgres URL
5. Backend service: set command to `npm start` (runs migration + server)
6. Frontend service: set build to `npm run build`, serve `dist/public`
7. Set domains: `nawabeauty.shop` (frontend), `api.nawabeauty.shop` (backend)

---

## 10. HOW TO ADD NEW PRODUCTS

### Option 1: Database (Recommended)
```bash
# Connect to database
npx drizzle-kit studio
# Or use MySQL client
INSERT INTO products (name, slug, price, ...) VALUES (...);
```

### Option 2: API
Add a product creation endpoint to `product-router.ts` with `adminQuery` middleware.

### Option 3: CSV Import
Use the template in `csv-templates/products-template.csv` format.

---

## 11. HOW TO MODIFY

### Add a new page:
1. Create `src/pages/NewPage.tsx`
2. Add route in `src/App.tsx` in the `<Routes>` section
3. Add navigation link in `src/config.ts` if needed

### Add a new API endpoint:
1. Add route to the appropriate router in `api/routers/`
2. If new router needed, create file and register in `api/router.ts`
3. Use `publicQuery` for public, `adminQuery` for admin-only

### Add a new database table:
1. Add table to `db/schema.ts`
2. Add relations to `db/relations.ts` if needed
3. Run `npm run db:push` to sync
4. Generate migration: `npm run db:generate`

### Modify pixel tracking:
- Frontend events: `src/hooks/usePixelTracking.ts`
- Backend CAPI: `api/routers/pixel-router.ts`

---

## 12. CRO OPTIMIZATIONS IMPLEMENTED

| Feature | Location | Purpose |
|---------|----------|---------|
| Trust badges (Shield/Truck/Lock) | ProductPage, CheckoutPage | Reduce friction |
| Free shipping threshold | CartPage, CheckoutPage | Increase AOV |
| Upsell recommendations | CartPage | Increase AOV |
| Progress timeline | OrderSuccessPage | Reduce buyer's remorse |
| Multiple payment methods | CheckoutPage | Reduce abandonment |
| COD option | CheckoutPage | KSA market preference |
| Tamara installments | CheckoutPage | AOV booster |
| WhatsApp support | Footer, OrderSuccessPage | Customer confidence |
| Share on order success | OrderSuccessPage | Organic marketing |
| Sticky cart summary | CartPage | Easy checkout access |
| Mobile responsive | All pages | Mobile-first KSA |

---

## 13. DOMAIN SETUP

- **Frontend**: `https://nawabeauty.shop`
- **Backend API**: `https://api.nawabeauty.shop`
- **Database**: Your Postgres URL (or use EasyPanel MySQL)

### DNS Records:
```
A     nawabeauty.shop      → YOUR_SERVER_IP
A     api.nawabeauty.shop  → YOUR_SERVER_IP
```

---

## 14. IMPORTANT NOTES FOR AI CODER

1. **Do NOT modify** `api/lib/`, `api/kimi/` - these are framework internals
2. **Do NOT modify** `api/queries/connection.ts`, `drizzle.config.ts` - auto-generated
3. Use `npm run check` before committing - zero type errors required
4. Use `npm run db:push` for dev schema changes (NOT `db:push --force`)
5. Use `npm run db:generate` for production migrations
6. Frontend → Backend communication ONLY via tRPC (`trpc.*` hooks)
7. Types are shared via `@contracts/` - do NOT create duplicate types
8. Cart uses Zustand with localStorage persistence
9. Pixel tracking is deferred by 3 seconds for page speed
10. All CAPI events use SHA-256 hashing and unique event IDs for dedup

---

## 15. CUSTOMER JOURNEY FLOW

```
Ad (Snapchat/TikTok) → Landing Page (Home) → Product Page → Add to Cart
→ Cart (Upsell) → Checkout (Form + Payment) → Order Success
→ Google Sheets (Order logged) → WhatsApp Confirmation → Fulfillment
```

---

## 16. FILE DELIVERABLES SUMMARY

| File | Purpose |
|------|---------|
| `frontend/` | React app (this entire src/ directory) |
| `backend/` | API server (api/, db/, contracts/) |
| `google-sheets-integration.js` | Add to Google Apps Script |
| `csv-templates/products-template.csv` | Product import template |
| `csv-templates/orders-template.csv` | Order export template |
| `docker/docker-compose.yml` | Full stack deployment |
| `.env.example` | All environment variables |
| `AI_CODER_DOCUMENTATION.md` | This documentation |
