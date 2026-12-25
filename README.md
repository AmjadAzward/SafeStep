# SafeStep

> **Simulated alert, not an official warning.** SafeStep is a competition prototype that turns a simulated flood or landslide alert into a clear action for each household and shows officers who replied, who needs help, and who has not responded.

## Features

- **Role-based Auth & Privacy (RLS):**
  - Residents sign up/in with email & password, manage one household, see alerts for their area, and reply. Public sign-up can **never** create an officer.
  - Officers are provisioned by the seed script only and can only access their assigned areas.
  - Users cannot change their own role (enforced by database trigger + RLS).
- **Atomic Alert Dispatch:** Creating an alert executes in a single PostgreSQL transaction (`create_alert` RPC), inserting a `responses` row (`status = 'none'`) and a localized `sms_log` row for every household in the area.
- **Priority Ranking (pure, unit-tested):**
  - Points: `need_help` 100 · `none` 50 · `high` 30 · `medium` 20 · `low` 10 · `needs_mobility_help` 20 · `has_elderly` 10 · `has_infant` 10 · `need_type = 'medical'` 20.
  - All `safe` households are always listed after non-`safe` households.
  - Ties break by oldest `updated_at`.
  - Exact reasons displayed beside every row (e.g., `No response, High, Elderly`).
- **Buddy Check (standout feature):** Households nominate a neighbour in the same area who must accept. Once `reply_minutes` elapses with status `none`, the buddy sees a check request containing **only the household name**, safety reminder (*"Phone them first. Never enter danger"*), and can report `safe` or `need_help` (`reported_by = 'buddy'`). A household's own reply always overrides it. Implemented via restricted `SECURITY DEFINER` RPCs.
- **Offline Saved Reply (standout feature):** Failed replies are stored in `localStorage` keyed by `alertId:householdId` (no duplicates), clearly flagged *"Not sent yet — saved on this device"*, and retried automatically when online. Never shown as sent early.
- **Closed Alert Response Summary (standout feature):** Shows `% accounted for`, `median reply time`, `buddy reports`, and `never reached`.
- **Practical Tools:** Officer phone/visit reply entry (`reported_by = 'officer'`), assisted registration (requiring an unticked consent checkbox), optional help type (`medical`, `transport`, `supplies`), and simulated SMS log.
- **Multilingual UI:** English, Sinhala (`සිංහල`), and Tamil (`தமிழ்`) with `NEEDS REVIEW` markers on Sinhala & Tamil strings in code for fluent speaker verification.
- **Scope:** Intentionally omits hazard prediction, real SMS delivery, maps, and native apps.

## Stack

React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · React Router · Supabase (PostgreSQL, Auth, RLS, Realtime) · Vitest · Vercel.

## Modes: Live Supabase vs Local Demo Mode

- **Live Supabase Mode** (recommended for multi-user production): activated automatically when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured.
- **Local Demo Mode**: if Supabase environment variables are not set, SafeStep runs with a seeded in-browser database (`localStorage` + `BroadcastChannel` cross-tab live sync) containing **3 fictional areas**, **1 officer**, and **200 fictional households** with mixed needs and languages.

### Demo Mode Accounts

| Role | Email | Password |
|---|---|---|
| Duty Officer (all 3 areas) | `officer@safestep.demo` | `SafeStep2026!` |
| Resident (`Perera Family`) | `resident@safestep.demo` | `SafeStep2026!` |
| Buddy Neighbour (`Silva Family`) | `buddy@safestep.demo` | `SafeStep2026!` |

## Local Development

```bash
npm install
npm test
npm run dev
```

## Connecting Real Supabase

1. Create a Supabase project.
2. Run the SQL migrations in order in the Supabase SQL Editor (or via Supabase CLI):
   - [`supabase/migrations/0001_schema.sql`](supabase/migrations/0001_schema.sql)
   - [`supabase/migrations/0002_functions.sql`](supabase/migrations/0002_functions.sql)
   - [`supabase/migrations/0003_rls.sql`](supabase/migrations/0003_rls.sql)
   - [`supabase/migrations/0004_realtime.sql`](supabase/migrations/0004_realtime.sql)
3. Copy `.env.example` to `.env.local` and fill in your values. **Never** put `SUPABASE_SERVICE_ROLE_KEY` in a `VITE_` variable or expose it in the browser.
4. Seed the 3 areas, 1 officer, and 200 fictional households:
   ```bash
   VITE_SUPABASE_URL=https://your-ref.supabase.co \
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key \
   SEED_OFFICER_EMAIL=officer@safestep.demo \
   SEED_OFFICER_PASSWORD=YourStrongPassword! \
   npm run seed
   ```

## Deploying to Vercel

1. Import the GitHub repository into Vercel (Vite preset auto-detected; `vercel.json` handles SPA rewrites).
2. Add optional environment variables in Vercel Project Settings → Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Deploy. Without those variables, Vercel deploys SafeStep in Local Demo Mode so judges can immediately explore the full workflow.

## Translation Review

All Sinhala and Tamil strings in [`src/i18n/translations.ts`](src/i18n/translations.ts) and [`supabase/migrations/0002_functions.sql`](supabase/migrations/0002_functions.sql) are marked `NEEDS REVIEW` and should be checked by fluent speakers before any non-prototype use.
