# REDPULSE — Precision Blood Donation Network

A premium, futuristic blood donation frontend connecting verified donors, hospital requesters, blood banks, and administrators. Built with React, Vite, TypeScript, Tailwind CSS v4, Three.js, React Three Fiber, Drei, Framer Motion, and Lucide React.

> **Demo notice:** All donors, hospitals, requests, camps, testimonials, and statistics are fictional demo data. This is a frontend prototype with local browser persistence, not a live medical service.

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 15+

### Full-Stack Quick Start

**1. Install dependencies (frontend + backend)**

```bash
# Frontend (root)
npm install

# Backend
cd backend
npm install
cd ..
```

**2. Configure the backend**

```bash
cd backend
cp .env.example .env
# Edit .env: set DATABASE_URL, SESSION_SECRET, CSRF_SECRET, etc.
cd ..
```

**3. Set up the database**

```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed     # Loads fictional demo data
cd ..
```

**4. Start both servers (in separate terminals)**

```bash
# Terminal 1 — Frontend (http://localhost:5173)
npm run dev

# Terminal 2 — Backend (http://localhost:4000)
cd backend
npm run dev
```

**5. Verify**

- Open `http://localhost:5173` for the frontend
- Open `http://localhost:4000/health` for the backend health check
- Full API is at `http://localhost:4000/api/v1`

### Available Scripts

**Frontend (root):**
```bash
npm run dev      # Start Vite dev server
npm run build    # Type-check and create a production build
npm run preview  # Preview the production build
npm run lint     # Run oxlint
```

**Backend (/backend):**
```bash
npm run dev            # Start dev server on port 4000
npm run build          # Type-check and compile to dist/
npm start              # Run production build
npm test               # Run unit and integration tests
npx prisma studio      # Visual database browser
```


## Demo Accounts

Open `/auth` in the frontend and use the quick demo session buttons, or sign in with any email and a 6+ character password.

| Role | Email | Password | Backend Role |
|------|-------|----------|--------------|
| Donor | `donor@redpulse.demo` | `demo1234` | `DONOR` |
| Requester | `requester@redpulse.demo` | `demo1234` | `REQUESTER` |
| Admin | `admin@redpulse.demo` | `demo1234` | `PLATFORM_ADMIN` |
| Blood Bank Admin | `bankadmin@redpulse.demo` | `demo1234` | `BLOOD_BANK_ADMIN` |

## Pages & Routes

| Route                   | Description                                                                 |
| ----------------------- | --------------------------------------------------------------------------- |
| `/`                     | Landing page: 3D blood drop, stats, workflow, blood groups, camps, FAQ        |
| `/find-blood`           | Privacy-shielded donor directory with blood group, city, PIN & availability |
| `/become-donor`         | Validated donor registration with confirmation state                         |
| `/request-blood`        | Hospital blood request form with urgency, date & live request tracker        |
| `/auth`                 | Login, registration, forgot password, and account settings                   |
| `/dashboard/donor`      | Donor profile, availability toggle, relay requests, history, privacy         |
| `/dashboard/requester`  | Create, filter, advance, and cancel hospital requests                        |
| `/dashboard/admin`      | Analytics, donors, requests, verifications, banks, camps, and users          |

## Privacy by Design

- Public donor cards only expose an alias, blood group, city, masked PIN prefix (`560***`), availability, and verification status.
- Phone numbers, emails, full PIN codes, and home addresses are never rendered in the public directory.
- Contact requests use an encrypted relay flow, and donors accept or decline in their dashboard.
- The mock service layer strips full PIN codes from public donor results.

## Architecture

```
src/
├── animations/     Framer Motion variants
├── assets/         Brand logo
├── components/
│   ├── layout/     Navbar, Footer
│   ├── three/      Lazy-loaded R3F blood drop, particles, network
│   └── ui/         Button, Badge, GlassCard, Modal, Toast, Loader, StatCounter
├── hooks/          Auth context, reduced-motion detection
├── layouts/        Public and dashboard shells
├── pages/          All eight product surfaces
├── services/       Fictional mock data + localStorage-backed mock API
├── types/          Shared TypeScript domain models
└── utils/          Blood compatibility matrix, masking, class helpers
```

## Performance & Accessibility

- The Three.js scene is lazy-loaded and code-split.
- Route-level code splitting keeps the initial bundle small.
- A lightweight SVG fallback renders when WebGL fails or reduced motion is requested.
- `prefers-reduced-motion` is respected via CSS and `MotionConfig`.
- Responsive mobile navigation and dashboard layouts.

## Mock Integrations Remaining

- Replace `src/services/redpulseService.ts` with real API calls.
- Connect authentication to a real identity provider and secure sessions.
- Wire the encrypted relay, SMS/email alerts, and verification workflow to backend services.
- Connect blood bank inventory, camp slots, and analytics to live clinical systems.
- Add server-side validation, audit logging, and role-based authorization.

---

## Backend (`/backend`)

A production-ready Node.js/Express backend with TypeScript, PostgreSQL, Prisma ORM, Argon2id password hashing, Zod validation, and REST API versioning (`/api/v1`).

### Quick Start

```bash
cd backend
cp .env.example .env   # Configure DATABASE_URL, SESSION_SECRET, etc.
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed    # Seed fictional demo data
npm run dev            # Start dev server on port 4000
npm run build          # Type-check and compile to dist/
npm start              # Run production build
npm test               # Run unit and integration tests
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express.js |
| Language | TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth Hashing | Argon2id |
| Validation | Zod |
| Sessions | Server-managed, HttpOnly cookies |
| Security | Helmet, CORS, CSRF, rate limiting |
| Testing | Vitest + Supertest |

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Donor | `donor@redpulse.demo` | `demo1234` |
| Requester | `requester@redpulse.demo` | `demo1234` |
| Platform Admin | `admin@redpulse.demo` | `demo1234` |
| Blood Bank Admin | `bankadmin@redpulse.demo` | `demo1234` |

### API Endpoints (`/api/v1`)

**Authentication**
- `POST /auth/register` — Register a new user
- `POST /auth/login` — Login (creates HttpOnly session cookie)
- `POST /auth/logout` — Logout
- `GET /auth/me` — Get current user
- `POST /auth/forgot-password` — Simulated password reset
- `POST /auth/reset-password` — Reset password

**Donors**
- `GET /donors/search` — Public donor search (PII-shielded)
- `GET /donors/me` — My donor profile (auth required)
- `PATCH /donors/me` — Update my profile (auth required)
- `PATCH /donors/me/availability` — Toggle availability (auth required)
- `POST /donors` — Register donor profile (auth required)

**Blood Requests**
- `POST /requests` — Create a blood request (auth required)
- `GET /requests` — List requests (auth required)
- `GET /requests/:id` — Get a request (auth required)
- `PATCH /requests/:id` — Update a request (auth required)
- `POST /requests/:id/cancel` — Cancel a request (auth required)

**Contact Requests (Encrypted Relay)**
- `POST /contact-requests` — Send contact request to a donor (auth required)
- `GET /contact-requests` — My sent requests (auth required)
- `GET /contact-requests/donor` — Requests to my donor profile (auth required)
- `PATCH /contact-requests/:id/respond` — Accept/decline (auth required)

**Donation Camps**
- `GET /camps` — List camps (public)
- `POST /camps` — Create camp (auth + admin required)
- `PATCH /camps/:id` — Update camp (auth + admin required)
- `POST /camps/:id/toggle-status` — Cycle camp status (auth + admin required)
- `POST /camps/:id/reserve-slot` — Reserve a camp slot

**Admin**
- `GET /admin/dashboard` — Platform analytics (platform admin only)
- `GET /admin/blood-banks` — List blood banks (auth required)
- `POST /admin/blood-banks` — Register blood bank (auth + admin)
- `PATCH /admin/blood-banks/:id` — Update blood bank (auth + admin)

### Database Models

- `User` — Account with role (DONOR, REQUESTER, BLOOD_BANK_ADMIN, PLATFORM_ADMIN)
- `DonorProfile` — Privacy-safe donor profile (public alias, masked PIN, no public phone/address)
- `BloodRequest` — Hospital blood requests with status tracking
- `ContactRequest` — Encrypted relay contact requests between requesters and donors
- `BloodBank` — Verified blood bank institutions with inventory
- `DonationCamp` — Community blood donation camps with slot booking
- `DonationRecord` — Donation history with certificate codes
- `Session` — Server-managed sessions with expiration
- `ConsentRecord` — Privacy consent tracking
- `AuditLog` — Audit trail for admin actions

### Security

- Passwords hashed with **Argon2id**
- Session cookies are **HttpOnly**, **SameSite=Lax**, **Secure** (production)
- **CSRF** protection via double-submit cookie
- **Rate limiting** on auth endpoints
- **CORS** restricted to frontend origin
- **Zod** validation on all inputs
- No stack traces leaked in error responses
- SQL injection prevention via Prisma parameterized queries

See [`backend/API.md`](backend/API.md) for full API documentation.

### Database Migrations

```bash
npx prisma migrate dev --name init      # Create development migrations
npx prisma migrate deploy                # Deploy migrations (production)
npx prisma studio                        # Visual database browser
```
