# INNOVARA — Inclusive Innovation & Opportunity Network

> **Every Idea Deserves a Fair Opportunity.**

INNOVARA is a full-stack web application built around a **Two-Portal Ecosystem** that connects **students** with **companies, startups, entrepreneurs, recruiters, investors, and innovation organizations** in a fair, transparent, AI-assisted workspace. Students can build and showcase projects in **any domain**—software, AI/ML, hardware, research, design, business, or startups—while partners discover talent, post internships and jobs, publish project briefs, and collaborate directly with student teams.

---

## Table of Contents

- [Core Architecture: Two-Portal Ecosystem](#core-architecture-two-portal-ecosystem)
- [Portal A: Student Portal (15 Views)](#portal-a-student-portal-15-views)
- [Portal B: Business & Partners Portal (14 Views)](#portal-b-business--partners-portal-14-views)
- [Shared Platform Modules](#shared-platform-modules)
- [Key Cross-Portal Workflows](#key-cross-portal-workflows)
- [Access & Navigation](#access--navigation)
- [Tech Stack](#tech-stack)
- [API Endpoints](#api-endpoints)
- [Project Structure](#project-structure)
- [Local Development](#local-development)
- [Production Build](#production-build)
- [Deploying on Render (via GitHub)](#deploying-on-render-via-github)
- [Environment Variables](#environment-variables)
- [Team & Contributors](#team--contributors)
- [Prototype Notes & Limitations](#prototype-notes--limitations)

---

## Core Architecture: Two-Portal Ecosystem

Unauthenticated visitors land directly on a compact portal sign-in screen. There is no email verification required for the prototype—users enter a portal immediately with a single click using either **Login as Demo Student** or **Login as Demo Business and Partners**.

Once inside a portal, navigation stays isolated to that portal. Each portal header includes a **Logout** button right beside the notification bell to return to the sign-in screen and switch roles.

Organization categories (**Companies**, **Startups**, **Entrepreneurs**, **Recruiters**, **Independent business owners**, **Investors**, and **Innovation organizations**) operate as subcategories inside the **Business & Partners Portal**, keeping the platform clean and unified.

---

## Portal A: Student Portal (15 Views)

Routes under `/student/*`:

| View | Route | What It Does |
| --- | --- | --- |
| Overview | `/student/overview` | KPIs, active applications, projects, notifications, and quick actions |
| My Profile | `/student/profile` | Skills, languages, academic info, availability, links, resume metadata, and visibility (`Public`, `Partners Only`, `Private`) |
| My Portfolio | `/student/portfolio` | Publish and showcase individual or team builds with tech stack, repo, and live demo links |
| Projects | `/student/projects` | Create project workspaces, manage stages (`Idea` → `Completed`), tasks, progress updates, group chat links, and convert to a startup |
| Find Teammates | `/student/teammates` | Browse open student projects, send join requests, and accept/reject incoming applicants (auto-adds accepted members to the project group chat) |
| Student Community | `/student/community` | Post, like, comment, and flag discussions across 8 categories (AI, Web Dev, App Dev, Hardware, Startups, Research, Hackathons, General) |
| Startup Builder | `/student/startup-builder` | Manage venture workspaces, track milestones, and generate AI-assisted startup roadmaps via `/api/ai/startup-plan` |
| Internships | `/student/internships` | Search and filter partner-posted internships and submit applications with resume metadata |
| Jobs | `/student/jobs` | Search and filter entry-level/student jobs and apply directly |
| Applications | `/student/applications` | Track all applications across 7 statuses (`Submitted`, `Under Review`, `Shortlisted`, `Interview`, `Selected`, `Rejected`, `Withdrawn`) and withdraw if needed |
| Partner Connections | `/student/connections` | Respond to partner invitations and submit team interest on real-world partner project briefs |
| Messages | `/student/messages` | Unified messaging supporting Student ↔ Student, Student ↔ Partner, and Project Group conversations with safe attachment metadata |
| AI Innovation Mentor | `/student/ai-mentor` | Guided AI mentoring for beginners covering roadmaps, tech stacks, validation, and next steps |
| Notifications | `/student/notifications` | In-platform alerts for application updates, team requests, invitations, briefs, and messages |
| Settings | `/student/settings` | Switch between seeded student demo profiles, open shared safety tools, or reset local portal data |

---

## Portal B: Business & Partners Portal (14 Views)

Routes under `/partner/*`:

| View | Route | What It Does |
| --- | --- | --- |
| Overview | `/partner/overview` | Open listings, candidate applications, shortlisted count, brief interests, and unread alerts |
| Organization Profile | `/partner/profile` | Edit org details, category, industry, website, description, and view read-only simulated verification status (organizations cannot self-verify) |
| Discover Students | `/partner/discover` | Filter discoverable students (`Private` profiles are hidden) by skill, department, year, or keyword; save, shortlist, invite, or message |
| Student Portfolios | `/partner/portfolios` | Browse portfolio builds from non-private students with technology filters and direct contact |
| Post Internship | `/partner/post-internship` | Publish structured internship listings with eligibility, mode, compensation, openings, and deadlines |
| Post Jobs | `/partner/post-job` | Publish structured job listings and track applicant counts |
| Find Project Teams | `/partner/teams` | Publish real-world project requirement briefs and review/invite interested student teams |
| Innovation Marketplace | `/partner/marketplace` | Browse and bookmark published innovations from the shared marketplace inside the partner shell |
| Applications | `/partner/applications` | Filter candidate applications, inspect notes/resume metadata, add optional feedback notes, and update status across all 7 stages (fires student notifications) |
| Shortlisted Candidates | `/partner/shortlisted` | Manage saved and shortlisted student talent with quick message and invite actions |
| Messages | `/partner/messages` | Direct threads with students and project teams |
| Collaboration Requests | `/partner/requests` | Manage sent invitations and incoming student connection requests |
| Notifications | `/partner/notifications` | Alerts for new applications, team brief interests, messages, and connection responses |
| Settings | `/partner/settings` | Switch between seeded partner demo accounts, access governance links, or reset portal data |

---

## Shared Platform Modules

Accessible alongside the portals for browsing, prototyping, and accountability:

- **Innovation Marketplace (`/explore`, `/marketplace`, `/innovation/:id`)** — Searchable catalog across 9 categories with technology/stage filters, sorting, featured listings, favorites, creator profiles, and collaboration/purchase/licensing inquiries.
- **Publish Innovation (`/publish`, `/publish/:id`)** — Multi-section submission form with optional topic tags (open to any field), draft saving, visibility controls, ownership declaration, and a pre-publish public disclosure warning.
- **AI Innovation Lab (`/ai-lab`, `/ai-lab/mentor`)** — Structured **AI Innovation Evaluator** and **AI Innovation Mentor** backed by server-side Gemini API routes with deterministic local fallbacks.
- **Student Hub & Team Finder (`/student-hub`, `/team-finder`)** — Student showcase, hackathons, competitions, research opportunities, and standalone team formation directory.
- **Collaboration Network (`/collaboration`)** — Directory across 8 disciplines (developers, designers, researchers, engineers, mentors, manufacturers, consultants, domain specialists).
- **Opportunities (`/opportunities`)** — Categorized sample opportunity discovery and deadline tracking.
- **Trust & Safety Centre (`/trust-safety`, `/idea-protection`, `/transparency`)** — Private idea storage, visibility/permission controls, version history, IP awareness resources, grievance submissions with unique `GRV-YYYY-XXXX` references, simulated organization verification workflow, and Recharts transparency analytics.
- **Role / Admin Moderation (`/login`, `/dashboard`, `/admin/moderation`)** — Separate role-based governance workspace for reviewing grievances, audit records, and verification requests.
- **About (`/about`)** — Platform overview, architecture summary, roadmap, and demo inquiry form.

---

## Key Cross-Portal Workflows

1. **Internship / Job Application Flow** — Student applies to a partner listing → Partner reviews in Applications and changes status (e.g., `Shortlisted` / `Interview`) → Student sees updated status and receives a notification.
2. **Talent Discovery & Invitation** — Partner filters students by skill (respecting profile visibility), inspects portfolios, and sends an invitation → Student receives notification and can accept/decline/message.
3. **Team Formation & Group Chat** — Student creates a project workspace requesting teammates → Peers apply to join → Owner accepts → Accepted member is automatically added to the shared team workspace and group conversation.
4. **Project-to-Startup Builder** — Student converts a project workspace into a startup venture, tracks milestones, and generates an AI-assisted startup roadmap via `/api/ai/startup-plan`.
5. **Partner Project Brief Collaboration** — Partner publishes a project requirement brief → Student team submits interest → Partner reviews and invites the team to collaborate → Both sides communicate via Messages.

---

## Access & Navigation

- **Mandatory Login Gate:** Visitors must enter a portal before exploring dashboards or platform modules.
- **Instant One-Click Demo Entry:** Use **Login as Demo Student** or **Login as Demo Business and Partners** to jump directly into the corresponding portal dashboard—no email verification or visible credentials required.
- **Top-Level Navigation:** Active dashboard access sits right at the top of the navbar, with **Marketplace** and **Notifications** quick links inside portal headers.
- **Portal Isolation:** While logged into a portal, cross-portal switchers and "All Dashboards" exits are hidden. Click the **Logout** button beside the notification bell (or in the sidebar) to return to the login screen.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, Lucide React, Recharts
- **Backend:** Node.js (`>=20`), Express 4, `dotenv`, `@google/genai` (server-side Gemini integration with graceful local fallback)
- **Bundling & Tooling:** `esbuild` (bundles `server.ts` → `server.js`), `tsx` (dev runner), TypeScript (`tsc --noEmit`)
- **Persistence (Prototype):** Browser `localStorage` via decoupled React context adapters (`PortalContext`, `PlatformDataContext`, `AuthContext`)

---

## API Endpoints

All AI routes run exclusively server-side so API keys are never exposed to the browser:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Health check returning `{ ok: true, aiConfigured: boolean }` |
| `POST` | `/api/ai/evaluate` | Structured innovation evaluation report (Gemini or local fallback) |
| `POST` | `/api/ai/mentor` | Conversational AI Innovation Mentor reply (Gemini or local fallback) |
| `POST` | `/api/ai/startup-plan` | Structured student startup roadmap (Gemini or local fallback) |
| `ALL` | `/api/*` | Returns JSON `404` for unknown API paths |

In production (`node server.js --prod`), Express serves static assets from `dist/` and falls back to `dist/index.html` for all client-side routes so refreshing deep links works without 404 errors.

---

## Project Structure

```text
├── index.html
├── metadata.json
├── package.json
├── render.yaml                  # Render Blueprint for GitHub deployment
├── server.ts                    # Express server + AI proxy routes + SPA serving
├── tsconfig.json
├── vite.config.ts
├── .env.example
└── src/
    ├── App.tsx                  # Providers, mandatory login gate, all routes
    ├── main.tsx
    ├── index.css
    ├── assets/
    ├── components/
    │   ├── ai/                  # Evaluator & Mentor workspaces
    │   ├── auth/                # Mandatory one-click LoginGatePage
    │   ├── home/                # Interactive ecosystem pipeline diagram
    │   ├── innovations/         # Marketplace cards, detail & submit modals
    │   ├── layout/              # Navbar, Footer, BrandMark, PublicLayout
    │   ├── portal/              # StudentPortalShell, PartnerPortalShell, MessagingView
    │   ├── student/             # Student hub widgets
    │   ├── trust/               # Protection, grievance, verification, transparency UI
    │   └── ui/                  # Shared Button, Modal, FormControls, SearchBar, EmptyState
    ├── context/
    │   ├── AuthContext.tsx      # Legacy / admin governance demo auth
    │   ├── PlatformDataContext.tsx
    │   ├── PortalContext.tsx    # Unified Two-Portal state & cross-portal notifications
    │   └── ToastContext.tsx
    ├── data/
    │   ├── mockData.ts          # Sample marketplace innovations & governance accounts
    │   ├── portalSeedData.ts    # Seeded students, partners, internships, jobs, briefs, chats
    │   └── stage3Data.ts        # Student hub, collaboration network, opportunities
    ├── pages/
    │   ├── dashboard/           # Role dashboards & Admin Moderation Console
    │   ├── portal/              # StudentViewsA/B (15) & PartnerViewsA/B (14)
    │   └── public/              # Home, Explore, Publish, AI Lab, Hub, Trust, About, Auth
    ├── services/
    │   ├── api.ts               # Client wrappers for /api/ai/* routes
    │   ├── config.ts
    │   └── storage.ts           # localStorage helper keys
    └── types/
        ├── index.ts
        └── portal.ts            # Two-Portal TypeScript interfaces & enums
```

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Useful scripts:

- `npm run dev` — Starts Express with Vite middleware (`tsx server.ts`)
- `npm run lint` — Runs TypeScript checks (`tsc --noEmit`)
- `npm run build` — Builds the Vite client (`dist/`) and bundles the server (`server.js`)
- `npm start` — Runs the production server (`node server.js --prod`)
- `npm run clean` — Deletes `dist/` and `server.js`

---

## Production Build

```bash
npm run build
npm start
```

Verify the server is running:

```bash
curl http://localhost:3000/api/health
```

---

## Deploying on Render (via GitHub)

### Option 1: Render Blueprint (Automatic)

This repository includes [`render.yaml`](./render.yaml):

1. Push this repository to GitHub.
2. In Render, click **New → Blueprint**.
3. Connect your GitHub repository and deploy—Render reads `render.yaml` automatically.

### Option 2: Manual Web Service

1. In Render, click **New → Web Service** and connect your GitHub repository.
2. Configure:
   - **Runtime:** `Node`
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add Environment Variables:
   - `NODE_ENV` = `production`
   - `GEMINI_API_KEY` = *(optional — enables live Gemini AI replies; if omitted, built-in local fallbacks run cleanly with zero errors)*

---

## Environment Variables

Copy `.env.example` to `.env` for local overrides (never commit `.env` or real API keys):

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | No | Enables live Gemini responses on `/api/ai/*`; falls back locally when unset |
| `PORT` | No | Server port (defaults to `3000`; Render sets this automatically) |
| `NODE_ENV` | No | Set to `production` in deployment environments |
| `APP_URL` | No | Optional public URL of your deployed instance |

---

## Team & Contributors

Add each teammate below (once teammates accept the collaborator invite and commit their line to `main`, GitHub will also list them automatically in the repository's **Contributors** section):

- **Team Member 1** — Project Lead / Full-Stack Architecture (`@github-username`)
- **Team Member 2** — Role / Contributions (`@github-username`)
- **Team Member 3** — Role / Contributions (`@github-username`)
- **Team Member 4** — Role / Contributions (`@github-username`)

---

## Prototype Notes & Limitations

- **Local Persistence:** Demo accounts, portfolios, applications, briefs, messages, notifications, complaints, and audit logs persist in browser `localStorage` so the prototype works immediately with zero external database setup.
- **Messaging:** In-platform messaging is persistent across refreshes in local demo storage (not real-time WebSockets across separate devices).
- **Safe File Handling:** Resume, message attachment, and evidence uploads record file metadata only (`fileName`, `sizeLabel`, `mimeType`, `uploadedAt`).
- **Verification & IP Notices:** Organization verification states are simulated (partners cannot self-verify). Platform timestamps and draft records are **not** patents, legal ownership certificates, or guarantees of funding.
- **AI Outputs:** Evaluator scores, Mentor advice, and Startup Builder roadmaps are advisory planning drafts, not verified market data or guarantees of success.
