# Deployment Guide — Live Demo

This guide explains how to publish a **free live demo** of the Smart Asset Management Platform so visitors can try it directly from your GitHub README.

## Option 1 — Render (Recommended, Free Tier)

The repo includes a [`render.yaml`](render.yaml) blueprint for one-click deployment.

### Steps

1. Push this repository to GitHub.
2. Go to [Render Dashboard](https://dashboard.render.com/) → **New** → **Blueprint**.
3. Connect your GitHub repo and apply the blueprint.
4. Wait for all three resources to deploy:
   - `smart-asset-db` (PostgreSQL)
   - `smart-asset-api` (Express API)
   - `smart-asset-app` (React frontend + Nginx)
5. Copy the **frontend URL** (e.g. `https://smart-asset-app.onrender.com`).
6. Update the `LIVE_DEMO_URL` in `README.md` with your deployed URL.

### Deploy button (add to README after pushing)

Replace `YOUR_USERNAME` and `YOUR_REPO` with your GitHub details:

```markdown
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/YOUR_USERNAME/YOUR_REPO)
```

> **Note:** Free-tier Render services spin down after inactivity. The first visit may take 30–60 seconds to wake up.

---

## Option 2 — Docker (VPS / Cloud VM)

On any server with Docker installed:

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO
docker compose up --build -d
```

- Frontend: `http://YOUR_SERVER_IP:3000`
- API health: `http://YOUR_SERVER_IP:5000/api/health`

Use a reverse proxy (Nginx, Caddy) and HTTPS for production.

---

## Option 3 — Local Demo (Development)

```bash
# Start PostgreSQL
docker compose up db -d

# Backend
cd backend
cp .env.example .env
npm install
npm run db:setup
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Demo Credentials

| Role  | Email               | Password  |
|-------|---------------------|-----------|
| Admin | `admin@iitr.ac.in`  | `admin123` |
| User  | `student@iitr.ac.in`| `user123`  |

---

## Regenerating README Screenshots

With the app running locally (`backend` on :5000, `frontend` on :3000):

```bash
npx puppeteer scripts/capture-screenshots.js
```

Screenshots are saved to `docs/screenshots/`.
