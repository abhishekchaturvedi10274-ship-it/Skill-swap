# SkillSwap — Peer Skill Exchange & Time-Credit Platform

> **Tagline:** "Teach One. Learn One. Grow Together."  
> **College Roll Number:** 110

SkillSwap is a client-side React + Vite web application where college peers exchange skills using time credits instead of money. No login, paid APIs, or external backend configuration are required—everything persists directly in browser `localStorage`.

---

## Tech Stack

- **React 18** + **Vite**
- **JavaScript (ES Modules)**
- **React Router DOM v6**
- **Lucide React** icons
- **CSS Design System** (Black + Red theme)
- **Browser `localStorage`** for persistent state

---

## Quick Start (Run Locally)

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Run Unit Tests & Production Build

```bash
npm test
npm run build
```

---

## Project Structure

```text
skill-swap/
├── public/
│   └── _redirects                # Netlify SPA routing fallback
├── src/
│   ├── components/               # Reusable UI components (BrandLogo, SkillCard, Modals, Toasts)
│   ├── context/                  # SkillSwapContext (shared state + localStorage persistence)
│   ├── data/                     # Seeded demo members, 14 skill offers, bookings & ledger
│   ├── pages/                    # Landing page, Dashboard shell, and the 5 mandatory modules
│   ├── styles/                   # Black & Red theme CSS design system
│   ├── utils/                    # Pure business logic engine & date formatters
│   ├── App.jsx                   # Routes & layout wiring
│   └── main.jsx                  # React entry point
├── tests/
│   └── skillSwapEngine.test.js   # Automated unit tests for all business rules
├── index.html
├── package.json
├── vercel.json                   # Vercel SPA routing fallback
└── vite.config.js
```

---

## Five Core Modules

1. **Skill Marketplace (`/dashboard`)**: Search by skill or mentor, filter by category and level, sort by credit cost or rating, see "Fully Booked" badges, and view category-based recommendations.
2. **Credit Wallet (`/dashboard/wallet`)**: Live balance, total earned, total spent, refund tracking, ledger verification proof, transaction filter, and CSV export.
3. **Session Booking (`/dashboard/book`)**: Pick an offer and 7-day time slot with real-time rule validation (insufficient credits, own offer, taken slot, past slot, max 3 active bookings, overlapping times).
4. **My Sessions (`/dashboard/sessions`)**: View Booked, Completed, and Cancelled sessions in List or Upcoming Calendar view, cancel with 100%/50% refund rules, and submit one-time 1–5 star ratings.
5. **Mentor Desk (`/dashboard/mentor`)**: Publish new skill offers with validated slots, manage incoming bookings sorted by start time, mark sessions Completed after start time to earn credits, and view the Mentor Leaderboard.

---

## Deploying Publicly

### Vercel
1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Framework preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`.
4. Click **Deploy** (`vercel.json` handles React Router refreshes automatically).

### Netlify
1. Push this repository to GitHub.
2. Import the repository in [Netlify](https://app.netlify.com).
3. Build command: `npm run build`, Publish directory: `dist`.
4. Click **Deploy site** (`public/_redirects` handles React Router refreshes automatically).
