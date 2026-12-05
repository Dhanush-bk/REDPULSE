# REDPULSE — Precision Blood Donation Network

A premium, futuristic blood donation frontend connecting verified donors, hospital requesters, blood banks, and administrators. Built with React, Vite, TypeScript, Tailwind CSS v4, Three.js, React Three Fiber, Drei, Framer Motion, and Lucide React.

> **Demo notice:** All donors, hospitals, requests, camps, testimonials, and statistics are fictional demo data. This is a frontend prototype with local browser persistence, not a live medical service.

## Getting Started

```bash
npm install
npm run dev      # Start Vite dev server
npm run build    # Type-check and create a production build
npm run preview  # Preview the production build
npm run lint     # Run oxlint
```

## Demo Accounts

Open `/auth` and use the quick demo session buttons, or sign in with any email and a 6+ character password.

| Role      | Email                      |
| --------- | -------------------------- |
| Donor     | `donor@redpulse.demo`      |
| Requester | `requester@redpulse.demo`  |
| Admin     | `admin@redpulse.demo`      |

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
