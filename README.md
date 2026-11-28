# Eya Facture

**Invoicing web application for freelancers and small businesses**: clients, quotes, contracts, invoices, payments and PDF receipts, with a real-time dashboard. Built for the Beninese and West African market (XOF/FCFA, Mobile Money, French-language UI) and installable as an app on phones and desktops.

> Designed and built by **Yaji Nonfon** — [yajidev.com](https://yajidev.com) · EYA Digital
>
> 🧪 **No public demo**: to avoid exposing the production infrastructure, the app runs locally in a few commands (see [Local setup](#local-setup)). The screenshots below show the interface. The UI is in French; code, API and documentation are in English.

![Dashboard — light theme](docs/screenshots/d3-light.png)

---

## Table of contents

1. [Features](#features)
2. [Screenshots](#screenshots)
3. [Architecture](#architecture)
4. [Tech stack](#tech-stack)
5. [Repository structure](#repository-structure)
6. [Data model](#data-model)
7. [Business rules](#business-rules)
8. [API](#api)
9. [Security](#security)
10. [Local setup](#local-setup)
11. [Environment variables](#environment-variables)
12. [Scripts](#scripts)
13. [Tests and continuous integration](#tests-and-continuous-integration)
14. [Deployment](#deployment)
15. [Demo data](#demo-data)
16. [Roadmap](#roadmap)

---

## Features

**Complete sales cycle, from first contact to payment**

| Step | What the app does |
|---|---|
| **Clients** | Client record (contact, address, tax number, notes), search, detail view with invoice and quote summary. |
| **Quotes** | Line items, discount (fixed or %), tax, validity date, statuses `Draft → Sent → Accepted / Rejected / Expired`, PDF. |
| **Contracts** | Generated from a quote, tracked `Draft → Sent → Signed`, start/end dates, PDF. |
| **Invoices** | Created from a quote or a contract (or from scratch), configurable deposit (30% by default), due date, statuses `Draft → Sent → Partially paid → Paid / Overdue`, PDF. |
| **Payments** | Partial or full payments, 6 methods (bank transfer, Mobile Money, card, cheque, cash, other), reference, automatic reconciliation with the invoice. |
| **Receipts** | Generated **automatically** as soon as an invoice is fully settled, downloadable as PDF. |
| **Activity** | Audit log of every action (creation, update, sending, status change, PDF generation). |
| **Administration** | Overview, account list, login history, account activation/deactivation, role management. |

**Dashboard**

- Key indicators (collected, invoiced, outstanding, average invoice, overdue invoices, quote value and acceptance rate) with change versus the previous period.
- Period filter: 7 days, 30 days, 3, 6 or 12 months, or custom dates. Figures are recomputed client-side from the user's data.
- Charts: collection rate, monthly collections, billing by client, quote breakdown.

**User experience**

- **Light** (white, green) and **dark** (midnight blue) themes, user-selected or following the system.
- Installable app (PWA) with an offline page and data caching.
- Responsive interface: mobile, portrait tablet and desktop.
- Guided 3-step registration, incremental list loading ("Load more"), detail views and edit forms in dedicated dialogs.

## Screenshots

| | |
|---|---|
| ![Dark theme](docs/screenshots/d3-dark.png) | ![Login](docs/screenshots/login-light.png) |
| Dashboard — dark theme | Login |
| ![Invoices](docs/screenshots/p-invoices.png) | ![Payments](docs/screenshots/p-payments.png) |
| Invoices — payment tracking | Payments — monthly timeline |
| ![Quotes](docs/screenshots/p-quotes.png) | ![Receipts](docs/screenshots/p-receipts.png) |
| Quotes | Receipts |
| ![Contracts](docs/screenshots/p-contracts.png) | ![Activity](docs/screenshots/p-activity.png) |
| Contracts | Activity log |
| ![Client detail](docs/screenshots/client-detail.png) | ![Settings](docs/screenshots/set-company.png) |
| Client detail | Company settings |

Mobile version:

![Mobile](docs/screenshots/mobile-all.png)

> Screenshots use fictitious data.

## Architecture

```mermaid
flowchart LR
    U[Browser / PWA] -->|HTTPS · JSON| F[Next.js front-end]
    F -->|Bearer JWT + refresh cookie| A[Express API]
    A --> P[(PostgreSQL<br/>Supabase)]
    A --> C[Cloudinary<br/>logos]
    A --> G[Headless Chromium<br/>PDF]
    A -.cron.-> A
```

- **Front-end**: Next.js (App Router) application consuming the REST API. Data is cached with TanStack Query (persisted cache for offline use).
- **Back-end**: Express REST API organized by business module (`auth`, `clients`, `sales`, `billing`, `audit`, `admin`, `stats`). Every module follows the same layering: routes → controller → service → repository (Prisma), with a `domain/` folder for pure rules (state machines, calculations, number generators).
- **Scheduled jobs**: nightly switch of overdue invoices (timezone `Africa/Porto-Novo`) and a host keep-alive ping.
- **PDF**: HTML templates rendered by headless Chromium (`puppeteer-core` + `@sparticuz/chromium`).

## Tech stack

| Layer | Technologies |
|---|---|
| **Front-end** | Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Radix / shadcn/ui components · TanStack Query · Zustand · React Hook Form + Zod · Recharts · next-themes · Serwist (PWA) · Sonner |
| **Back-end** | Node.js 22 · Express 5 · TypeScript · Prisma 7 (`pg` adapter) · PostgreSQL · Zod · JWT · bcryptjs · Helmet · Multer · node-cron · Cloudinary · Puppeteer (PDF) |
| **Quality** | Jest (unit and e2e tests) · strict TypeScript · GitHub Actions |
| **Infrastructure** | Render (API + front-end) · Supabase (PostgreSQL) · Cloudinary (images) · Docker (optional) |

## Repository structure

```
eya-facture/
├── back/                    REST API (Express + Prisma)
│   ├── prisma/              schema and migrations
│   ├── src/
│   │   ├── modules/         auth · clients · sales (quotes, contracts) · billing (invoices, payments, receipts) · audit · admin · stats
│   │   ├── shared/          config (env), middlewares, errors, audit, utilities
│   │   ├── infrastructure/  database, PDF, Cloudinary, cron, logger
│   │   ├── app.ts · routes.ts · server.ts
│   ├── docs/swagger.ts      OpenAPI specification
│   ├── e2e/                 end-to-end tests
│   ├── scripts/             PostgreSQL backup / restore
│   └── Dockerfile
├── front/                   web application (Next.js)
│   ├── app/                 pages (App Router): dashboard, clients, quotes, contracts, invoices, payments, receipts, activity, settings, admin
│   ├── components/          ui (design system), layout, dialogs, forms, dashboard, auth, pwa
│   ├── lib/                 API client, services, hooks, stores, validations, dashboard metrics
│   └── public/              icons and logo
├── tools/seed-demo/         demo dataset
├── docs/screenshots/        screenshots
└── .github/workflows/       back-end CI and front-end CI
```

## Data model

```mermaid
erDiagram
    User ||--o{ Client : owns
    User ||--o{ LoginEvent : logins
    User ||--o{ RefreshToken : sessions
    Client ||--o{ Quote : receives
    Quote ||--o{ QuoteLineItem : contains
    Quote ||--o| Contract : leads_to
    Client ||--o{ Contract : signs
    Client ||--o{ Invoice : receives
    Quote ||--o{ Invoice : origin
    Contract ||--o{ Invoice : origin
    Invoice ||--o{ InvoiceLineItem : contains
    Invoice ||--o{ Payment : collects
    Invoice ||--o| Receipt : "settled → receipt"
    User ||--o{ AuditLog : actions
```

Amounts are stored as `Decimal(12,2)`, documents use soft deletion (`deletedAt`), and the currency is carried by each document.

## Business rules

**State machines** (forbidden transitions are rejected by the API with a clear message):

| Document | Allowed transitions |
|---|---|
| Quote | `Draft → Sent / Cancelled` · `Sent → Accepted / Rejected / Expired / Cancelled` · `Accepted → Cancelled` |
| Contract | `Draft → Sent / Cancelled` · `Sent → Signed / Cancelled` |
| Invoice | `Draft → Sent / Cancelled` · `Sent → Partially paid / Paid / Overdue / Cancelled` · `Partially paid → Paid / Overdue / Cancelled` · `Overdue → Paid / Cancelled` · `Paid` and `Cancelled` are final |

**Calculations**: subtotal, discount (fixed amount or percentage), tax, total, deposit (percentage of the invoice, 30% by default), amount paid and balance due — centralized in `domain/*-calculator.ts` and covered by tests.

**Payments**: a payment is validated (amount, currency, overpayment) then reconciled with the invoice; the invoice status moves on (`Partially paid` then `Paid`), the deposit is tracked separately, and **a receipt is generated automatically** when the invoice is fully settled.

**Overdue handling**: a daily scheduled job (midnight, `Africa/Porto-Novo`) switches sent or partially paid invoices past their due date to `Overdue`.

**Numbering**: every quote, contract, invoice and receipt gets a unique, human-readable number, checked before saving.

## API

Base path: `/api/v1` — authentication via `Authorization: Bearer <accessToken>` (except register, login and refresh).

| Resource | Main routes |
|---|---|
| `/auth` | `POST /register` · `POST /login` · `POST /refresh` · `POST /logout` · `GET/PATCH /me` · logo upload · password change |
| `/clients` | `POST /` · `GET /` · `GET /:id` · `PATCH /:id` · `DELETE /:id` |
| `/quotes` | `POST /` · `GET /` · `GET /:id` · `PATCH /:id` · `PATCH /:id/status` · `GET /:id/pdf` · `DELETE /:id` |
| `/contracts` | same as quotes (created from a quote) |
| `/invoices` | same, plus the payments sub-resource |
| `/receipts` | `GET /` · `GET /:id` · `GET /:id/pdf` (created automatically) |
| `/audit-logs` | `GET /` |
| `/stats` | `GET /summary` |
| `/admin` | `GET /overview` · `GET /users` · `GET /logins` · `PATCH /users/:id/active` · `PATCH /users/:id/role` |
| `/health` | health check (also queries the database) |

Lists are paginated (`page`, `limit` ≤ 100) and filterable (search, status).

**Interactive documentation**: Swagger UI is served at `/api/docs` **outside production only** (on purpose, so the API surface is not exposed). To browse it, run the back-end locally (`NODE_ENV=development`) and open `http://localhost:5000/api/docs`.

## Security

- Passwords hashed with **bcrypt**, complexity rules at registration and password change.
- Short-lived **access JWT** + **refresh token** stored in the database and sent in an `httpOnly` cookie (configurable `SameSite`); transparent renewal on the front-end.
- **Rate limiting** on authentication routes, **Helmet** security headers, **CORS** restricted to the declared front-end origins.
- Systematic input validation (**Zod**), HTML sanitization, file upload limited (2 MB, JPEG/PNG/WebP).
- **Data isolation**: every request is filtered by the authenticated user; the `ADMIN` role is granted through the `ADMIN_EMAILS` variable.
- Login history (IP, date) for administration; audit log of actions.
- Environment variables validated at startup: the server refuses to start if a critical value is missing.

## Local setup

**Prerequisites**: Node.js 22+, npm, a PostgreSQL database (local, Docker or Supabase).

```bash
git clone <repository-url> eya-facture && cd eya-facture
```

### 1. API

```bash
cd back
cp .env.example .env          # fill in DATABASE_URL, JWT_SECRET, FRONTEND_URL…
npm ci                        # also generates the Prisma client
npx prisma migrate deploy     # apply migrations
npm run dev                   # http://localhost:5000
```

Check: `http://localhost:5000/health` should answer `{"status":"ok","database":"up"}`.

> For development, set `NODE_ENV=development` in `.env` (enables Swagger) and `FRONTEND_URL=http://localhost:3000`.

### 2. Front-end

```bash
cd front
cp .env.example .env.local    # NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
npm ci
npm run dev                   # http://localhost:3000
```

Create an account from `/register`, then log in.

## Environment variables

**Back-end (`back/.env`)**

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (Supabase: *Session pooler*, port 5432). **Required.** |
| `JWT_SECRET` | Token signing secret (16 characters minimum). **Required.** |
| `ADMIN_EMAILS` | Emails that automatically become administrators (comma-separated). |
| `FRONTEND_URL` | Origin(s) allowed by CORS (comma-separated). |
| `COOKIE_SAMESITE` | `none` if front-end and API are on different domains, `lax` otherwise. |
| `CLOUDINARY_*` | Cloudinary cloud name, key and secret — optional: without them, logo upload is disabled. |
| `KEEP_ALIVE_ENABLED`, `KEEP_ALIVE_CRON`, `SELF_URL` | Host keep-alive ping (every 14 minutes by default). |
| `PORT`, `NODE_ENV` | Port (5000) and environment. |

**Front-end (`front/.env.local`)**

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Public URL of the API, including `/api/v1`. |

## Scripts

| Where | Command | Action |
|---|---|---|
| back | `npm run dev` | Development server (hot reload) |
| back | `npm run build` / `npm start` | TypeScript build / production start |
| back | `npm run typecheck` | Type checking |
| back | `npm test` / `npm run test:e2e` | Unit tests / end-to-end tests |
| back | `npm run migrate:deploy` | Apply Prisma migrations |
| back | `npm run backup` / `npm run restore` | PostgreSQL backup / restore (run manually) |
| front | `npm run dev` | Development server |
| front | `npm run build` / `npm start` | Production build and start |
| front | `npm run typecheck` | Type checking |

## Tests and continuous integration

- **Back-end**: unit tests of the business rules (authentication, state machines, quote and invoice calculations) and e2e API tests against a real PostgreSQL database.
- **GitHub Actions** (`.github/workflows`):
  - `back-ci.yml`: install, typecheck, unit tests, migrations and e2e tests on PostgreSQL 16.
  - `front-ci.yml`: typecheck and production build.

## Deployment

Current production architecture: **front-end and API on Render**, **PostgreSQL on Supabase**, **images on Cloudinary**.

1. **Database**: create the Supabase project and copy the *Session pooler* URL.
2. **API** (Render, web service): root `back`, build `npm ci && npm run build`, start `npm run migrate:deploy && npm start`, environment variables as above. A multi-stage `Dockerfile` is also provided (migrations applied at startup).
3. **Front-end** (Render or any Next.js host): root `front`, build `npm ci && npm run build`, start `npm start`, variable `NEXT_PUBLIC_API_URL`.
4. Set `FRONTEND_URL` (back-end) to the front-end URL, and `COOKIE_SAMESITE=none` if the domains differ.

## Demo data

`tools/seed-demo/` contains a script that creates 6 clients, 8 quotes, 18 invoices and 15 payments through the API, to exercise the dashboard and its period filters. See [`tools/seed-demo/README.md`](tools/seed-demo/README.md). Use it on a test database.

## Roadmap

- Email delivery of documents and password reset by email.
- Automatic reminders for overdue invoices.
- Social login (Google).
- Period filter and aggregates computed server-side for very large volumes.
- Shared rate limiter (Redis) for multi-instance deployments.
- Automated front-end tests.

---

© EYA Digital — Yaji Nonfon. All rights reserved (no open-source license is granted at this stage).
