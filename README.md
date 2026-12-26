<div align="center">

<img src="docs/assets/banner.svg" alt="SafeStep — Community Alert and Accountability Prototype" width="100%" />

[**Open SafeStep**](https://safestep-tau.vercel.app) · [Interface Preview](#interface-preview) · [Try Demo Accounts](#try-it-locally-or-online) · [Architecture](#architecture) · [Priority Ranking](#priority-ranking) · [Local Setup](#quick-start-local-development) · [Supabase Setup](#connecting-real-supabase)

[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7_Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres_%2B_RLS_%2B_Realtime-0F5C5E?style=for-the-badge&logo=supabase&logoColor=3ECF8E)](https://supabase.com/)
[![Vitest](https://img.shields.io/badge/Tests-15_Passing-16A34A?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://safestep-tau.vercel.app)

</div>

---

# SafeStep

> **Simulated alert, not an official warning.** SafeStep is a competition prototype, not an emergency service. This notice appears on every alert screen.

**SafeStep** is a mobile-first web app that turns a simulated flood or landslide alert into a clear action for each household and shows duty officers who replied, who needs help, and who has not responded. It intentionally excludes hazard prediction, real SMS delivery, maps, and native apps.

## Interface Preview

**Officer dashboard** · [Open dashboard](https://safestep-tau.vercel.app/officer)

Select an alert, then choose **Need help**, **No response**, or **Safe** to filter the ranked household list. On phones, selecting a count also takes you straight to the matching households.

![Officer dashboard with response counts, progress bars and a ranked list of households](docs/assets/interface.png)

The signed-in screens below and the dashboard above use fictional households from local demo mode. Select any screenshot to see it at full size.

| Screen | Preview |
| :--- | :--- |
| **[Sign in](https://safestep-tau.vercel.app/auth)**<br/>Choose English, Sinhala, or Tamil. Sign in with an existing account or register as a resident. | [![SafeStep sign-in form beside an illustrated river valley](docs/assets/auth.png)](docs/assets/auth.png) |
| **[Resident alerts](https://safestep-tau.vercel.app/)**<br/>Check the designated safe location and recommended steps, then select **I am safe** or **I need help**. | [![Resident flood alert with the reply window, safe location and response buttons](docs/assets/resident.png)](docs/assets/resident.png) |
| **Neighbour Buddy Check**<br/>Residents can accept invitations and report a neighbour’s status after calling them. On mobile, a shortcut shows the number of pending tasks. | [![Silva Family alert page with a buddy invitation and a check request for Perera Family](docs/assets/buddy.png)](docs/assets/buddy.png) |
| **[Household profile](https://safestep-tau.vercel.app/household)**<br/>Update contact details, preferred language, support needs and buddy selection. On phones, the edit form comes first. | [![Household details, support needs and accepted buddy selection](docs/assets/household.png)](docs/assets/household.png) |
| **[Simulated SMS log](https://safestep-tau.vercel.app/sms-log)**<br/>Search by household or message, filter by language and load older entries. Select a message for a desktop handset preview or read the full text in the mobile list. | [![SMS language filters, message list and simulated handset preview](docs/assets/sms-log.png)](docs/assets/sms-log.png) |

### Mobile resident alerts

| English | Sinhala (සිංහල) | Tamil (தமிழ்) |
| :---: | :---: | :---: |
| [![Mobile flood alert in English](docs/assets/resident-mobile.png)](docs/assets/resident-mobile.png) | [![Mobile flood alert in Sinhala](docs/assets/resident-sinhala.png)](docs/assets/resident-sinhala.png) | [![Mobile flood alert in Tamil](docs/assets/resident-tamil.png)](docs/assets/resident-tamil.png) |

## Try It Locally or Online

SafeStep uses the same API in both modes. In local demo mode, select a demo account on the sign-in screen to explore the views shown above.

- **Live Supabase Mode** — Activated automatically when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured. Uses PostgreSQL, Auth, Row Level Security, restricted `SECURITY DEFINER` RPCs, and Realtime.
- **Local Demo Mode** — Activated when Supabase environment variables are absent. Runs an in-browser database (`localStorage` + `BroadcastChannel` cross-tab live sync) pre-seeded with **3 fictional areas**, **1 duty officer**, **200 fictional households**, an **open high flood alert**, and a **closed landslide alert** with summary statistics.

| Role | Email | Password | What to explore |
| :--- | :--- | :--- | :--- |
| Duty Officer (all 3 areas) | `officer@safestep.demo` | `SafeStep2026!` | Create/close alerts, live ranked list (200 households), phone/visit replies, assisted registration, response summary, SMS log |
| Resident (`Perera Family`) | `resident@safestep.demo` | `SafeStep2026!` | High flood action page, one-tap replies, optional help type, offline saved-reply queue, household edit & consent |
| Buddy Neighbour (`Silva Family`) | `buddy@safestep.demo` | `SafeStep2026!` | Active buddy check request (household name only) and pending buddy invitation |

## Core Screens & Workflows

| Screen | What you can do | Access |
| :--- | :--- | :--- |
| Sign in / Sign up (`/auth`) | Resident email/password sign-in and registration. Public sign-up can never create an officer. One-click demo access in Demo Mode. | Public |
| Resident Home (`/`) | View open alert, localized action message, safe location, reply window, large **I am safe** and **I need help** buttons, optional help type (`medical`, `transport`, `supplies`), offline saved reply banner, and Neighbour Buddy Check. | Resident |
| Household Profile (`/household`) | Manage area, language (`en` / `si` / `ta`), support needs, same-area buddy nomination, mandatory unticked consent checkbox, and cascade delete. | Resident |
| Officer Dashboard (`/officer`) | Issue and close alerts, monitor live counts (`Need help`, `No response`, `Safe`, `% Accounted`), inspect the ranked priority list, mark follow-ups, record phone/visit replies, register households without smartphones, and view closed alert summaries. | Officer |
| Simulated SMS Log (`/sms-log`) | Filter and inspect localized alert messages logged atomically when each alert is created. | Resident (own) / Officer (assigned areas) |

## Confirmations and feedback

SafeStep confirms sign-in and sign-out, and prompts new residents to check their email when verification is required. Users can cancel sign-out, demo resets, alert dispatch and buddy reports before they take effect.

Resident replies remain one tap. A saved offline reply stays marked **Not sent yet** until the server accepts it. If the browser cannot store the reply, SafeStep asks the resident to try again.

## Standout Features

- **Buddy Check:** A household nominates a neighbour in the same area who must accept. Once `reply_minutes` elapses with status `none`, the buddy sees a check request containing **only the household name**, plus the safety instruction *"Phone them first. Never enter floodwater or unstable ground."* Buddy reports are stored as `reported_by = 'buddy'` and labelled in the officer dashboard. A household's own reply always overrides it. Enforced through restricted `SECURITY DEFINER` database functions.
- **Offline Saved Reply:** If sending fails after page load (or when using the built-in **Simulate offline** toggle), the reply is stored in `localStorage` keyed by `alertId:householdId` with no duplicates, explicitly labelled *"Not sent yet — saved on this device"*, and retried automatically once online. Never shown as sent early.
- **Response Summary:** Closed alerts display percentage of households accounted for, median reply time, buddy reports count, and households never reached.

## Priority Ranking

Priority scoring lives in a pure, unit-tested function ([`src/lib/priority.ts`](src/lib/priority.ts)).

| Factor | Condition | Points |
| :--- | :--- | ---: |
| Response status | `need_help` | +100 |
| Response status | `none` (no response) | +50 |
| Alert level | `high` / `medium` / `low` | +30 / +20 / +10 |
| Mobility | `needs_mobility_help` | +20 |
| Elderly | `has_elderly` | +10 |
| Infant | `has_infant` | +10 |
| Help type | `status = 'need_help'` and `need_type = 'medical'` | +20 |

**Ordering rules:**
1. All `safe` households are listed after all non-`safe` households.
2. Higher total score appears first.
3. Ties break by oldest `updated_at`.
4. Every row shows its exact reasons in words (for example: `No response, High, Elderly`).

## Architecture

```mermaid
flowchart LR
  subgraph Users["Roles"]
    direction TB
    Resident["Resident (Mobile-first)"]
    Buddy["Accepted Buddy Neighbour"]
    Officer["Duty Officer (Assigned Areas)"]
  end

  subgraph App["SafeStep Web App (React + Vite + TS)"]
    direction TB
    UI["Resident, Household, Officer & SMS Views"]
    I18n["i18n (en / si / ta)"]
    Rank["Pure Priority Ranker & Summary"]
    Queue["Offline Saved Reply Queue"]
    Adapter["API Adapter (Supabase or Local Demo)"]
  end

  subgraph Backend["Supabase Backend (PostgreSQL)"]
    direction TB
    Auth["Supabase Auth + Resident Trigger"]
    RLS["Row Level Security Policies"]
    RPC["Atomic create_alert & Buddy RPCs"]
    RT["Realtime (alerts, responses, sms_log)"]
  end

  Resident --> UI
  Buddy --> UI
  Officer --> UI
  UI --> I18n
  UI --> Rank
  UI --> Queue
  UI --> Adapter
  Adapter --> Auth
  Adapter --> RLS
  Adapter --> RPC
  RT --> Adapter

  style Resident fill:#0284c7,color:#ffffff,stroke:#0ea5e9
  style Buddy fill:#4f46e5,color:#ffffff,stroke:#6366f1
  style Officer fill:#0f5c5e,color:#ffffff,stroke:#14b8a6
  style UI fill:#0f5c5e,color:#ffffff,stroke:#0d9488
  style Rank fill:#067647,color:#ffffff,stroke:#10b981
  style Queue fill:#b54708,color:#ffffff,stroke:#f59e0b
  style Auth fill:#1e293b,color:#f8fafc,stroke:#334155
  style RLS fill:#1e293b,color:#f8fafc,stroke:#334155
  style RPC fill:#b42318,color:#ffffff,stroke:#ef4444
  style RT fill:#312e81,color:#ffffff,stroke:#4f46e5
```

## Security & Privacy Rules (RLS)

| Table | Access rule |
| :--- | :--- |
| `profiles` | Users read and edit only their own profile; trigger blocks role changes from non-service-role sessions. |
| `areas` | Readable by signed-in users for household registration. |
| `officer_areas` | Officers read only their own assigned areas. |
| `households` | Residents read, update, and delete (cascade) only their own record. Officers access assigned areas; assisted registration requires `consent_at IS NOT NULL`. |
| `alerts` | Residents read alerts for their household's area. Officers create/update only for assigned areas. Creation uses the atomic `create_alert` RPC. |
| `responses` | Residents update only their own response while the alert is `open` (trigger forces `reported_by = 'self'`). Officers update assigned areas (`reported_by = 'officer'`). Buddy checks go strictly through `get_buddy_check_requests()` and `submit_buddy_report()`. |
| `sms_log` | Residents read only their own household's entries; officers read assigned areas. |

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| UI & Routing | React 19 + TypeScript (strict) + React Router 7 | Mobile-first responsive interface at 360px+ |
| Styling & Fonts | Tailwind CSS v4 + Lucide Icons | High-contrast civic palette, `Plus Jakarta Sans`, `JetBrains Mono`, `Noto Sans Sinhala`, `Noto Sans Tamil` |
| Backend | Supabase (PostgreSQL, Auth, RLS, Realtime) | Relational schema, atomic alert transactions, live updates |
| Testing | Vitest + jsdom | Priority ranking, offline queue deduplication, privacy/buddy override tests |
| Hosting | Vercel | Static Vite build with SPA rewrites and security headers |

## Quick Start (Local Development)

```bash
git clone https://github.com/AmjadAzward/SafeStep.git
cd SafeStep
npm install
npm test
npm run dev
```

Open `http://localhost:5173`. Without `.env.local`, SafeStep launches directly in **Local Demo Mode** with 200 seeded households.

### Quality Checks

```bash
npm test          # Vitest suite (15 tests across 4 files)
npm run typecheck # TypeScript strict check
npm run build     # Type-check + Vite production bundle
```

## Connecting Real Supabase

1. Create a Supabase project and open the SQL Editor (or use the Supabase CLI).
2. Run the migrations in order:
   - [`supabase/migrations/0001_schema.sql`](supabase/migrations/0001_schema.sql) — tables, enums, constraints, indexes
   - [`supabase/migrations/0002_functions.sql`](supabase/migrations/0002_functions.sql) — auth trigger, role guardrail, atomic `create_alert`, restricted buddy-check RPCs
   - [`supabase/migrations/0003_rls.sql`](supabase/migrations/0003_rls.sql) — strict Row Level Security policies
   - [`supabase/migrations/0004_realtime.sql`](supabase/migrations/0004_realtime.sql) — Realtime publication
3. Copy [`.env.example`](.env.example) to `.env.local` and fill in your browser-safe `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. **Never** expose `SUPABASE_SERVICE_ROLE_KEY` in the browser or prefix it with `VITE_`.
4. Seed **3 fictional areas**, **1 officer**, and **200 fictional households**:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key \
SEED_OFFICER_EMAIL=officer@safestep.demo \
SEED_OFFICER_PASSWORD=ChangeMeBeforeSeeding! \
npm run seed
```

5. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Vercel Project Settings -> Environment Variables** and redeploy.

## Key Files

| Path | Description |
| :--- | :--- |
| [`src/lib/priority.ts`](src/lib/priority.ts) | Pure priority scoring, ranking, and closed alert summary helpers |
| [`src/lib/pendingReplies.ts`](src/lib/pendingReplies.ts) | Local storage queue preventing duplicate unsent replies |
| [`src/lib/api/`](src/lib/api/) | Unified API adapter (`supabaseApi.ts` and `demoApi.ts`) |
| [`src/i18n/translations.ts`](src/i18n/translations.ts) | English, Sinhala, and Tamil strings (`NEEDS REVIEW` marked) |
| [`supabase/migrations/`](supabase/migrations/) | Ordered SQL migrations for schema, RPCs, RLS, and Realtime |
| [`scripts/seed.mjs`](scripts/seed.mjs) | Service-role seed script (3 areas, 1 officer, 200 households) |
| [`vercel.json`](vercel.json) | SPA rewrites and HTTP security headers |

## Deployment Status & Notes

- **Live URL:** [safestep-tau.vercel.app](https://safestep-tau.vercel.app) (connected to `AmjadAzward/SafeStep` on `main`, publicly accessible).
- **Current Mode:** Connected to live **Supabase** (`PostgreSQL`, Auth, Row Level Security, restricted RPCs, and Realtime) in production via Vercel environment variables. Running without `.env.local` launches **Local Demo Mode** automatically.
- **Language Review:** All Sinhala and Tamil strings in [`src/i18n/translations.ts`](src/i18n/translations.ts) and [`supabase/migrations/0002_functions.sql`](supabase/migrations/0002_functions.sql) are marked `NEEDS REVIEW` for checking by fluent speakers before any non-prototype use.
