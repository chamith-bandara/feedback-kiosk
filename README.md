# EDL Customer Feedback Kiosk

A touch-friendly, trilingual customer feedback kiosk and admin analytics dashboard built for **Electricity Distribution Lanka (Private) Limited (EDL)**.

Customers rate their service experience on a public touchscreen kiosk using a smiley scale, and administrators review results in a secure, password-protected dashboard with live charts, filters, and CSV export.

**Live Kiosk:** https://edl-feedback-kiosk.netlify.app  
**Admin Dashboard:** https://edl-feedback-kiosk.netlify.app/admin

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [How It Works](#how-it-works)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Admin Dashboard](#admin-dashboard)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Running as a Kiosk](#running-as-a-kiosk)
- [Security Notes](#security-notes)
- [Scripts](#scripts)
- [License](#license)

---

## Features

### Customer Kiosk (`/`)
- **Welcome screen** with an animated golden network background — tap anywhere to start (no buttons).
- **Trilingual UI**: English, සිංහල (Sinhala), தமிழ் (Tamil). All labels, placeholders, and rating text switch instantly.
- **Account / Mobile number** field (required, exactly 10 digits) with a dedicated numeric keypad.
- **Service selector**: New Connection, Billing & Payment, Power Supply / Fault, Meter Service, Customer Support, Other Service.
- **5-point smiley rating** (Very Satisfied → Very Unsatisfied) with color-coded SVG faces.
- **Optional comment box** (up to 500 characters).
- **Built-in on-screen virtual keyboard** that matches the selected language (English QWERTY, Sinhala with pillam/diacritics, Tamil with vowels/consonants/modifiers). The OS keyboard is suppressed. Tapping outside closes the keyboard.
- **Animated Thank You screen** (drawing checkmark, one-time sparkle burst, smooth countdown bar), then automatically returns to the Welcome screen for the next customer.
- **Responsive** — works on large kiosk touchscreens, tablets, and mobile phones.

### Admin Dashboard (`/admin`)
- **Secure login** (`/admin/login`) with signed, HTTP-only session cookies.
- **KPI cards**: Total Feedbacks (with time-range filter) and Average Overall Rating.
- **Satisfaction Rating Distribution** bar chart (percentages, smiley-colored bars) with 1 Day / 7 Days / 1 Month / 3 Months / All filters.
- **Feedback by Service Type** donut chart (percentages, per-service colors) with the same time filters.
- **Feedback Log** table (Timestamp, Account / Mobile No, Service, Rating, Comment) with time-range filter.
- **CSV export** with range selection — files are named automatically, e.g. `edl_feedback_log_today.csv`, `edl_feedback_log_last_month.csv`.
- **Manual refresh** (no background polling), so the serverless database can scale to zero when idle and conserve free-tier compute hours.
- **Themed confirmation dialog** for "Clear All" and click-outside-to-close for all dropdowns/panels.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 14](https://nextjs.org/) (App Router) |
| Language | TypeScript |
| Styling | [Tailwind CSS 3](https://tailwindcss.com/) |
| Charts | [Recharts](https://recharts.org/) |
| Icons | [lucide-react](https://lucide.dev/) |
| Database | [Neon](https://neon.tech/) serverless PostgreSQL (`@neondatabase/serverless`) |
| Auth | Environment-based admin credentials + HMAC-SHA256 signed session cookie (Web Crypto API) |
| Hosting | [Netlify](https://www.netlify.com/) (or any Node/Next.js host) |

---

## How It Works

```text
Customer (Kiosk "/")
   │  POST /api/feedback   (public)
   ▼
Next.js Route Handler ──► Neon PostgreSQL (feedback table)
   ▲
   │  GET / DELETE /api/feedback   (admin session required)
Admin (Dashboard "/admin") ◄── middleware checks signed cookie ◄── /admin/login
```

- The kiosk only **writes** feedback; it cannot read or delete data.
- Reading and deleting feedback requires a valid admin session cookie.
- `middleware.ts` redirects unauthenticated visitors from `/admin` to `/admin/login`.

---

## Project Structure

```text
feedback-kiosk/
├── public/
│   └── logo.png                      # EDL logo
├── src/
│   ├── app/
│   │   ├── globals.css               # Tailwind layers + custom animations
│   │   ├── layout.tsx                # Root layout & metadata
│   │   ├── page.tsx                  # Kiosk flow (/)
│   │   ├── admin/
│   │   │   ├── page.tsx              # Admin dashboard (/admin)
│   │   │   └── login/page.tsx        # Admin login (/admin/login)
│   │   └── api/
│   │       ├── feedback/route.ts     # GET / POST / DELETE feedback
│   │       └── admin/
│   │           ├── login/route.ts    # Verify credentials, set session cookie
│   │           └── logout/route.ts   # Clear session cookie
│   ├── components/
│   │   ├── WelcomeScreen.tsx         # Animated welcome (canvas network)
│   │   ├── SmileyRating.tsx          # 5-point SVG smiley rating
│   │   ├── VirtualKeyboard.tsx       # English / Sinhala / Tamil / numeric keyboard
│   │   └── ThankYouScreen.tsx        # Animated confirmation screen
│   ├── lib/
│   │   ├── types.ts                  # Shared types & constants
│   │   ├── i18n.ts                   # EN / SI / TA translations
│   │   ├── keyboards.ts              # Virtual keyboard layouts
│   │   ├── feedbackStore.ts          # Client-side repository (calls /api/feedback)
│   │   ├── db.ts                     # Neon SQL client
│   │   └── auth.ts                   # Session token sign/verify (HMAC-SHA256)
│   └── middleware.ts                 # Protects /admin routes
├── .env.example                      # Environment variable template
├── netlify.toml                      # Netlify build config
├── next.config.mjs
├── tailwind.config.ts                # EDL brand colors & animations
├── tsconfig.json
└── package.json
```

---

## Getting Started

### Prerequisites
- **Node.js** 18.18 or newer
- A **Neon** (or any PostgreSQL) database

### 1. Clone and install

```bash
git clone https://github.com/chamith-bandara/feedback-kiosk.git
cd feedback-kiosk
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local      # Windows PowerShell: Copy-Item .env.example .env.local
```

Edit `.env.local` with your own values (see [Environment Variables](#environment-variables)).

### 3. Create the database table

Run the SQL from [Database Setup](#database-setup) in the Neon SQL Editor.

### 4. Start the development server

```bash
npm run dev
```

| Page | URL |
|---|---|
| Kiosk | http://localhost:3000 |
| Admin login | http://localhost:3000/admin/login |
| Admin dashboard | http://localhost:3000/admin |

---

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (e.g. from Neon) |
| `ADMIN_USERNAME` | Admin dashboard username |
| `ADMIN_PASSWORD` | Admin dashboard password |
| `AUTH_SECRET` | Long random string (32+ chars) used to sign session cookies |

Generate a strong `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> **Never commit `.env.local`.** It is already listed in `.gitignore`.

---

## Database Setup

Run this once in the Neon SQL Editor:

```sql
CREATE TABLE IF NOT EXISTS feedback (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  language   VARCHAR(2) NOT NULL CHECK (language IN ('en', 'si', 'ta')),
  service    VARCHAR(20) NOT NULL CHECK (
               service IN ('connection', 'billing', 'fault', 'meter', 'support', 'other')
             ),
  rating     SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  contact    VARCHAR(10) CHECK (contact IS NULL OR contact ~ '^\d{10}$'),
  comment    TEXT NOT NULL DEFAULT '' CHECK (char_length(comment) <= 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feedback_created_at
  ON feedback (created_at DESC);
```

---

## Admin Dashboard

1. Open `/admin` — you will be redirected to `/admin/login`.
2. Sign in with `ADMIN_USERNAME` / `ADMIN_PASSWORD` from your environment variables.
3. Sessions last **12 hours**. Use **Logout** in the header to end the session sooner.
4. Click **Refresh** to load the latest feedback (data is fetched on demand, not polled).

### CSV Export
**Export CSV** offers: Today, Last 7 Days, Last Month, Last 3 Months, All Time.
Columns: `Account / Mobile No`, `Timestamp`, `Service`, `Satisfaction Rating`, `Comment`. Files include a UTF-8 BOM so Sinhala/Tamil text opens correctly in Excel.

---

## API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/feedback` | Public | Submit a feedback record |
| `GET` | `/api/feedback` | Admin | List all feedback (newest first) |
| `DELETE` | `/api/feedback` | Admin | Delete all feedback |
| `POST` | `/api/admin/login` | Public | Verify credentials and set session cookie |
| `POST` | `/api/admin/logout` | Public | Clear session cookie |

**`POST /api/feedback` body**

```json
{
  "language": "en",
  "service": "billing",
  "rating": 5,
  "contact": "0771234567",
  "comment": "Great service!"
}
```

Validation: `language` ∈ `en|si|ta`, `service` ∈ `connection|billing|fault|meter|support|other`, `rating` 1–5, `contact` exactly 10 digits (or null), `comment` ≤ 500 characters.

---

## Deployment

### Netlify (recommended free option — commercial use allowed)

1. Push this repository to GitHub.
2. In Netlify: **Add new site → Import an existing project** → select the repository.
3. Build command: `npm run build` (already set in `netlify.toml`).
4. Add environment variables under **Site configuration → Environment variables** (enable *Contains secret values*):
   - `DATABASE_URL`
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `AUTH_SECRET`
5. Deploy. Environment variables only take effect on a **new deploy** — redeploy after editing them.

> **Note:** Vercel's free *Hobby* plan does not permit commercial use. Use Netlify, Cloudflare, or a paid plan for commercial deployments.

### Self-hosting

```bash
npm run build
npm start
```

---

## Running as a Kiosk

For a public touchscreen, launch the browser in full-screen kiosk mode:

```bash
# Windows (Chrome)
chrome --kiosk https://your-site.netlify.app

# Linux
chromium-browser --kiosk --incognito https://your-site.netlify.app
```

The flow loops automatically: **Welcome → Feedback form → Thank You → Welcome**.

---

## Security Notes

- Admin credentials and the session signing key live **only** in environment variables.
- Session cookies are **HTTP-only**, `SameSite=Lax`, **Secure** in production, and signed with HMAC-SHA256.
- Reading and deleting feedback is blocked at the API level without a valid session (not just hidden in the UI).
- The kiosk endpoint (`POST /api/feedback`) validates all fields server-side.
- Use a strong `ADMIN_PASSWORD` and a unique random `AUTH_SECRET` in production.
- Rotate the database password if the connection string is ever exposed.

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run lint` | Run Next.js linting |

---

## License

Internal project for Electricity Distribution Lanka (Private) Limited. All rights reserved. Update this section if you intend to publish under an open-source license.
