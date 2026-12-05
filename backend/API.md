# REDPULSE Backend API Documentation

Base URL: `http://localhost:4000`
API Version: `/api/v1`

All responses follow this envelope:

```json
{
  "success": true,
  "data": { ... },
  "meta": { "timestamp": "2026-..." }
}
```

Error responses:

```json
{
  "success": false,
  "error": { "code": "...", "message": "...", "details": { ... } },
  "meta": { "timestamp": "2026-..." }
}
```

---

## Authentication

### POST `/api/v1/auth/register`
Register a new user account. Rate-limited.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "secure1234",
  "name": "Full Name",
  "role": "DONOR",
  "city": "Bengaluru",
  "pinCode": "560034"
}
```

**Roles:** `DONOR`, `REQUESTER`, `BLOOD_BANK_ADMIN`, `PLATFORM_ADMIN`

### POST `/api/v1/auth/login`
Authenticate and create a secure HttpOnly session cookie.

**Body:**
```json
{ "email": "user@example.com", "password": "secure1234" }
```

### POST `/api/v1/auth/logout`
Destroy the current session. Requires session cookie.

### GET `/api/v1/auth/me`
Get the current authenticated user. Requires session cookie.

### POST `/api/v1/auth/forgot-password`
Simulate a password reset (demo-safe, no email enumeration).

**Body:** `{ "email": "user@example.com" }`

### POST `/api/v1/auth/reset-password`
Reset password with a reset token.

**Body:** `{ "token": "...", "newPassword": "newSecure1234" }`

---

## Donors

### GET `/api/v1/donors/search`
Search public donor directory. Sensitive fields (phone, email, full PIN, address) are never exposed.

**Query params:** `bloodGroup`, `city`, `pinCodePrefix`, `availability`, `verifiedOnly`, `limit`, `offset`

### GET `/api/v1/donors/me`
Get the current user's donor profile (includes internal fields like full PIN). Requires auth.

### PATCH `/api/v1/donors/me`
Update donor profile privacy and contact info. Requires auth.

### PATCH `/api/v1/donors/me/availability`
Toggle availability status (`AVAILABLE`, `STANDBY`, `UNAVAILABLE`). Requires auth.

### POST `/api/v1/donors`
Register a donor profile for the authenticated user. Requires auth.

**Body:**
```json
{
  "fullName": "Aarav Mehta",
  "email": "aarav@example.com",
  "phone": "+91 98765 43210",
  "bloodGroup": "O_MINUS",
  "city": "Bengaluru",
  "pinCode": "560034",
  "availabilityPreference": "IMMEDIATE",
  "privacyConsent": true
}
```

---

## Blood Requests

### POST `/api/v1/requests`
Create a blood request. Requires auth (REQUESTER or any authenticated role).

### GET `/api/v1/requests`
List requests. Non-admins see only their own requests.

### GET `/api/v1/requests/:id`
Get a single request. Requires ownership or admin role.

### PATCH `/api/v1/requests/:id`
Update request status or notes. Requires ownership or admin role.

### POST `/api/v1/requests/:id/cancel`
Cancel a request. Requires ownership.

**Statuses:** `PENDING`, `UNDER_REVIEW`, `VERIFIED`, `IN_PROGRESS`, `FULFILLED`, `REJECTED`, `CANCELLED`

---

## Contact Requests (Encrypted Relay)

### POST `/api/v1/contact-requests`
Send an encrypted contact request to a donor. Donor's phone/address are never revealed. Requires auth.

### GET `/api/v1/contact-requests`
List contact requests sent by the current user (as requester). Requires auth.

### GET `/api/v1/contact-requests/donor`
List contact requests received by the current user's donor profile. Requires auth.

### PATCH `/api/v1/contact-requests/:id/respond`
Accept or decline a contact request (donor only). Requires auth.

**Body:** `{ "status": "ACCEPTED" | "DECLINED" }`

---

## Donation Camps

### GET `/api/v1/camps`
List donation camps. Public.

### POST `/api/v1/camps`
Create a donation camp. Requires BLOOD_BANK_ADMIN or PLATFORM_ADMIN.

### PATCH `/api/v1/camps/:id`
Update a camp. Requires admin.

### POST `/api/v1/camps/:id/toggle-status`
Cycle camp status (UPCOMING → ACTIVE → COMPLETED → UPCOMING). Requires admin.

### POST `/api/v1/camps/:id/reserve-slot`
Reserve a slot at a camp. Public.

---

## Admin

### GET `/api/v1/admin/dashboard`
Platform admin dashboard analytics. Requires PLATFORM_ADMIN.

### GET `/api/v1/admin/blood-banks`
List blood banks. Requires auth.

### POST `/api/v1/admin/blood-banks`
Register a blood bank. Requires BLOOD_BANK_ADMIN or PLATFORM_ADMIN.

### PATCH `/api/v1/admin/blood-banks/:id`
Update blood bank verification/inventory. Requires BLOOD_BANK_ADMIN or PLATFORM_ADMIN.

---

## Security

- All session cookies are **HttpOnly**, **SameSite=Lax**, and **Secure** in production.
- Passwords are hashed with **Argon2id**.
- CSRF protection via double-submit cookie (`XSRF-TOKEN`).
- Rate limiting on auth endpoints.
- Input validation with **Zod**.
- Centralized error handling — no stack traces leaked.
- CORS restricted to the frontend origin.
- SQL injection prevention via Prisma ORM (parameterized queries).

---

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Donor | `donor@redpulse.demo` | `demo1234` |
| Requester | `requester@redpulse.demo` | `demo1234` |
| Platform Admin | `admin@redpulse.demo` | `demo1234` |
| Blood Bank Admin | `bankadmin@redpulse.demo` | `demo1234` |

All data is fictional and for demonstration purposes only.
