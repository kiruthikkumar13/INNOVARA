# INNOVARA — Inclusive Innovation & Opportunity Network

Full-stack React + TypeScript + Vite + Express web application connecting students and business/partner organizations with projects, portfolios, internships, jobs, team formation, messaging, trust & safety workflows, and optional Gemini AI-assisted tools.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run build
npm start
```

- `npm run build` builds the Vite frontend into `dist/` and bundles `server.ts` into `server.js`.
- `npm start` runs `node server.js --prod`, serving the Express API routes (`/api/*`) and the React SPA from `dist/` with deep-link fallback.

## Deploying on Render (via GitHub)

### Option 1: Render Blueprint (Automatic)
This repository includes `render.yaml`. Push to GitHub, then in Render choose **New → Blueprint** and select this repository.

### Option 2: Manual Web Service
- **Runtime:** Node
- **Build Command:** `npm install --include=dev && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `NODE_ENV` = `production`
  - `GEMINI_API_KEY` = *(optional — enables live Gemini replies; if omitted, built-in local fallbacks handle all AI tools without errors)*

Note: Demo portal accounts, messages, notifications, and submissions are persisted in browser `localStorage` for prototype exploration.
