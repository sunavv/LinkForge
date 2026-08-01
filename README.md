# 🔗 LinkForge – Premium URL Shortener SaaS

LinkForge is a full-stack, modular, and production-ready URL Shortener web application designed for high performance and scalability. Built on Next.js 15, React 19, Tailwind CSS, and Prisma ORM, it features detailed analytics dashboards, custom URL aliases, expiration dates, password protection, and automated QR code generation.

---

## ✨ Features

- **⚡ Lightning Redirection:** Dynamic root redirection (`/[code]`) engineered for minimum latency.
- **📊 Realtime Click Analytics:** Tracking click patterns over the past 7 days, browser usage, device splits, operating systems, geolocations, and referrers.
- **🔒 Password-Gated Links:** Restrict link visibility via custom passwords checked securely on the server.
- **⏳ Link Expiration:** Schedule link lifetimes (by date) after which visitors are routed to a custom expiration page.
- **🏷️ Custom Branding & Aliases:** Define custom short codes (e.g., `/promo-2026`) instead of random sequences.
- **📱 Color-Customizable QR Codes:** Generate and download custom colored QR codes for distribution.
- **🍪 Secure JWT Authentication:** Password hashing using `bcryptjs` and session persistence with HttpOnly JWT cookies.
- **🎨 Glassmorphism Design:** Modern UI designed with responsive dark modes, smooth hover animations, and charts.

---

## 🛠️ Tech Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, Lucide Icons, Recharts.
- **Backend:** Next.js API Routes, Prisma Client, JWT Session Handlers.
- **Database:** SQLite (default/development), compatible with PostgreSQL.
- **Deployment:** Docker, Docker Compose, Redis.

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18.x or v20.x+)
- npm

### Installation & Local Setup

1. **Clone and Navigate:**
   ```bash
   cd URL_Shortner
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Initialize the Database:**
   Apply database schemas and generate Prisma client bindings:
   ```bash
   npx prisma db push
   ```

4. **Run Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## 🐳 Docker Deployment

A multi-stage `Dockerfile` and a `docker-compose.yml` configuration are provided for production clustering:

```bash
docker-compose up --build
```

This starts:
- The **Next.js web application** on port `3000`.
- A **Redis instance** on port `6379` for caching support.

---

## 📂 Project Structure

```text
src/
├── app/                  # Next.js 15 App router (pages, layouts, endpoints)
│   ├── [code]/           # Redirection dynamic path matching
│   ├── api/              # Backend API routes (auth, urls, analytics, verification)
│   ├── dashboard/        # Dashboard console & detailed analytics layout
│   └── expired/          # Link expiry page
├── components/           # Modular React components (Dashboard, Analytics, Forms)
├── lib/                  # Singletons & helpers (db, auth, analytics, shortcode)
prisma/
└── schema.prisma         # Prisma Schema for relational SQLite/Postgres DB
Dockerfile                # Multi-stage production container runner
docker-compose.yml        # Docker compose cluster (Web App & Redis)
```

---

## 🌐 Public REST API

Provide external programmatic endpoint bindings for link creation:

- `POST   /api/auth/register` : User sign-up.
- `POST   /api/auth/login`    : User sign-in (sets HttpOnly cookie).
- `POST   /api/urls`          : Creates a short URL.
- `GET    /api/urls`          : Lists shortened URLs for authenticated session.
- `PATCH  /api/urls/:id`      : Updates destination, password, or expiration settings.
- `DELETE /api/urls/:id`      : Deletes shortened URL mapping.
- `GET    /api/urls/:id/analytics` : Fetch click summaries.

---

## 📝 License

This project is open-source. Customize and deploy it under your own SaaS product line.
