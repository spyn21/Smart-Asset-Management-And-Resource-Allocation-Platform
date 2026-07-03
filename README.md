# Smart Asset Management & Resource Allocation Platform

> A production-ready, full-stack inventory and booking system built for the **IIT Roorkee Cultural Council** — solving real-world resource allocation challenges at scale.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Prisma](https://img.shields.io/badge/ORM-Prisma-2D3748?logo=prisma)](https://www.prisma.io/)
[![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens)](https://jwt.io/)
[![Docker](https://img.shields.io/badge/Deploy-Docker-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## Live Demo

**Try the app online** (deploy yours via [Render Blueprint](docs/DEPLOYMENT.md)):

| | |
|---|---|
| **Live App** | [https://smart-asset-app.onrender.com](https://smart-asset-app.onrender.com) *(update this URL after deploying)* |
| **API Health** | `https://smart-asset-api.onrender.com/api/health` |

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)

> Replace the deploy link with `https://render.com/deploy?repo=https://github.com/YOUR_USERNAME/smart-asset-platform` after pushing to GitHub.

**Demo login:**

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@iitr.ac.in` | `admin123` |
| User | `student@iitr.ac.in` | `user123` |

---

## At a Glance

| | |
|---|---|
| **Problem** | Shared assets (cameras, lighting, costumes, audio) managed via spreadsheets and informal coordination |
| **Solution** | Centralized platform with booking workflows, approval gates, and live analytics |
| **Users** | Admins (inventory + approvals) and Students (browse + request assets) |
| **Stack** | React · Express · Prisma · PostgreSQL · JWT · Docker |
| **Status** | Fully functional — all mandatory features + bonus features implemented |

---

## Screenshots

### Sign In — Role-Based Authentication

JWT-powered login with separate **Admin** and **User** roles. Demo credentials are shown on the page for quick evaluation.

<p align="center">
  <img src="docs/screenshots/login-page.png" alt="Login page with email, password fields and demo credentials" width="800"/>
  <br/>
  <em>Figure 1 — Login screen with built-in demo accounts for admin and student roles.</em>
</p>

---

### Admin Dashboard — Operational Command Center

Real-time KPIs: total assets, available inventory, active bookings, pending requests, overdue returns, and user count.

<p align="center">
  <img src="docs/screenshots/dashboard-overview.png" alt="Admin dashboard with KPI stat cards" width="800"/>
  <br/>
  <em>Figure 2 — Dashboard overview with live inventory and booking statistics.</em>
</p>

---

### Analytics — Data-Driven Decisions

Interactive charts powered by **Recharts** — inventory breakdown by category and booking status distribution.

<p align="center">
  <img src="docs/screenshots/dashboard-analytics.png" alt="Pie chart showing inventory by category" width="800"/>
  <br/>
  <em>Figure 3 — Inventory breakdown by category (pie chart) and booking status summary.</em>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-charts.png" alt="Line and bar charts for booking trends" width="800"/>
  <br/>
  <em>Figure 4 — Booking trend line chart and status distribution bar chart.</em>
</p>

---

### Asset Catalog — Browse & Request

Searchable, filterable asset inventory across 7 categories with availability and condition details.

<p align="center">
  <img src="docs/screenshots/assets-browse.png" alt="Asset browsing page with category filters" width="800"/>
  <br/>
  <em>Figure 5 — Asset catalog with search, filters, and availability indicators.</em>
</p>

---

### Admin Requests — Approval Workflow

Admins review, approve, or reject booking requests with notes before assets are issued.

<p align="center">
  <img src="docs/screenshots/admin-requests.png" alt="Admin booking requests management panel" width="800"/>
  <br/>
  <em>Figure 6 — Admin panel for managing pending booking requests.</em>
</p>

---

## Why This Project Stands Out

This is not a CRUD demo — it models a **complete asset lifecycle** with data integrity guarantees:

```
Browse → Request → Approve → Issue → Return → Analytics
```

| Engineering Highlight | What It Demonstrates |
|------------------------|----------------------|
| **Date-overlap availability engine** | Prevents overbooking for concurrent date ranges |
| **Transactional inventory updates** | Atomic approve/return operations keep counts consistent |
| **Role-based access control** | Admin-only routes enforced on both frontend and backend |
| **Audit trail** | Every critical action logged with user, entity, and timestamp |
| **In-app notifications** | Real-time feedback on booking status changes |
| **Modular architecture** | Controllers, routes, middleware, and services cleanly separated |
| **Dockerized deployment** | One-command reproducible environment |

---

## Features Implemented

### Core Requirements (100% Complete)

- [x] **User Authentication** — Register, login, JWT sessions, role-based access (Admin / User)
- [x] **Inventory Management** — Add, edit, delete, categorize assets; track quantities and status
- [x] **Asset Discovery & Booking** — Search, filter, view availability, request assets for date ranges
- [x] **Approval Workflow** — Admin approve/reject with notes; users track request status
- [x] **Issue & Return Management** — Asset issuance, due dates, return tracking, inventory sync
- [x] **Analytics Dashboard** — Bar charts, pie charts, line graphs, summary cards
- [x] **Borrowing History** — Personal history for users; system-wide view for admins

### Bonus Features

- [x] In-app notification system
- [x] Audit logs for accountability
- [x] Asset health / condition tracking
- [x] Docker Compose deployment

---

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, Vite, Tailwind CSS, Recharts, React Router, Axios |
| **Backend** | Node.js, Express.js, express-validator |
| **Database** | PostgreSQL |
| **ORM** | Prisma 5 |
| **Auth** | JWT + bcrypt (12 rounds) |
| **DevOps** | Docker, Docker Compose, Nginx, GitHub Actions, Render |

---

## Quick Start

### Option 1 — Local Development

**Prerequisites:** Node.js 20+, Docker (for PostgreSQL)

```bash
# 1. Start database
docker compose up db -d

# 2. Backend
cd backend
cp .env.example .env
npm install
npm run db:setup
npm run dev          # → http://localhost:5000

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev          # → http://localhost:3000
```

### Option 2 — Docker (Production-like)

```bash
docker compose up --build
# Frontend → http://localhost:3000
# API      → http://localhost:5000/api/health
```

---

## Publishing to GitHub

This repository is ready to push as a standalone project:

```bash
cd "smart asset MANGEMENT AND resource allocation PLATFORM"
git init
git add .
git commit -m "Initial commit: Smart Asset Management Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/smart-asset-platform.git
git push -u origin main
```

After pushing:

1. Deploy a live demo via [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) (Render recommended).
2. Update the **Live Demo** URLs at the top of this README.
3. Add the Render deploy button with your repo URL.

---

## Demo Credentials

| Role | Email | Password | Access |
|------|-------|----------|--------|
| **Admin** | `admin@iitr.ac.in` | `admin123` | Full platform — manage assets, approve bookings, issue/return, audit logs |
| **User** | `student@iitr.ac.in` | `user123` | Browse assets, submit booking requests, view history |

> 15 pre-seeded assets across 7 categories (DSLR Cameras, Studio Lighting, Audio Systems, Costumes, Stage Props, Recording Equipment, Event Infrastructure).

---

## Suggested Evaluation Flow

For recruiters or judges reviewing this project in under 3 minutes:

1. **Login** as `student@iitr.ac.in` → Browse Assets → Submit a booking request
2. **Login** as `admin@iitr.ac.in` → Requests → Approve → Issue asset
3. **Dashboard** → View updated KPIs and charts
4. **Allocations** → Process return → Confirm inventory restored
5. **Audit Logs** → Review logged actions

---

## API Overview

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/api/auth/register` | Register new user | Public |
| `POST` | `/api/auth/login` | Login | Public |
| `GET` | `/api/assets` | List / search assets | Auth |
| `POST` | `/api/assets` | Create asset | Admin |
| `POST` | `/api/bookings` | Create booking request | Auth |
| `PATCH` | `/api/bookings/:id/approve` | Approve booking | Admin |
| `PATCH` | `/api/bookings/:id/reject` | Reject booking | Admin |
| `PATCH` | `/api/bookings/:id/issue` | Issue asset | Admin |
| `PATCH` | `/api/bookings/:id/return` | Return asset | Admin |
| `GET` | `/api/analytics/dashboard` | Dashboard analytics | Auth |
| `GET` | `/api/analytics/history` | Borrowing history | Auth |
| `GET` | `/api/notifications` | User notifications | Auth |
| `GET` | `/api/audit` | System audit logs | Admin |

---

## Project Structure

```
smart-asset-platform/
├── backend/
│   ├── prisma/              # Database schema, seed data
│   └── src/
│       ├── controllers/     # Business logic
│       ├── middleware/      # JWT auth, admin guard
│       ├── routes/          # REST API routes
│       └── utils/           # Audit, notifications
├── frontend/
│   └── src/
│       ├── components/      # Layout, StatusBadge
│       ├── context/         # Auth context
│       ├── pages/           # Dashboard, Assets, Admin panels
│       └── services/        # Axios API client
├── docs/
│   ├── DESIGN.md            # System design document
│   ├── DEPLOYMENT.md        # Live demo deployment guide
│   └── screenshots/         # Application screenshots
├── .github/workflows/       # CI pipeline
├── docker-compose.yml
├── render.yaml              # One-click Render deployment
└── LICENSE
```

---

## Design Document

Full system architecture, ERD, API design, and engineering decisions:

📄 **[docs/DESIGN.md](docs/DESIGN.md)**

---

## Skills Demonstrated

- Full-stack web development (React + Node.js)
- RESTful API design and implementation
- Database modeling and ORM (Prisma)
- Authentication & authorization (JWT, RBAC)
- Data visualization (Recharts)
- Transactional business logic & data integrity
- Clean code architecture (MVC pattern)
- Containerized deployment (Docker)
- Technical documentation

---

**Built with ❤️ to solve real-world resource allocation IIT ROORKEE challenge**
 
*This project demonstrates transactional database management, interactive React dashboards, and robust API design. Perfect for showcasing end-to-end full-stack capabilities, relational data modeling, and operational problem-solving.*

**Made by Bhukya Naresh**

---

## License

[MIT](LICENSE)
