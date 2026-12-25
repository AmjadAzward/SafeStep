# SafeStep: complete build prompt

Paste everything below into your AI coding tool.

---

Build **SafeStep**, a mobile-first web app that turns a simulated flood or landslide alert into a clear action for each household and shows officers who replied, who needs help and who has not responded. It is a competition prototype, not an emergency service. Show "Simulated alert, not an official warning" on every alert screen.

## Stack
React, TypeScript (strict), Vite, Tailwind CSS, React Router, Supabase (PostgreSQL, Auth, Row Level Security, Realtime), Vitest, deployed on Vercel. Use SQL migrations. Keep secrets in environment variables; never put the service role key in the browser.

## Roles
- **Resident:** email and password sign-in; manages one household; sees alerts for their area; replies.
- **Officer:** created by the seed script only, never by public sign-up; assigned to areas; manages alerts and follow-ups for those areas.

## Database
- `profiles(id -> auth.users, role: resident|officer, phone)`
- `areas(id, name, district)`
- `officer_areas(officer_id, area_id)`
- `households(id, user_id unique nullable, registered_by, area_id, language: en|si|ta, has_elderly, has_infant, needs_mobility_help, buddy_household_id, buddy_accepted_at, consent_at)`
- `alerts(id, area_id, hazard: flood|landslide, level: high|medium|low, safe_location, status: open|closed, reply_minutes default 15, created_by, created_at)`
- `responses(id, alert_id, household_id, status: none|safe|need_help, reported_by: self|buddy|officer, need_type: medical|transport|supplies nullable, first_replied_at, followed_up, updated_at, unique(alert_id, household_id))`
- `sms_log(id, alert_id, household_id, message, created_at)`

Creating an alert must, in one database transaction, insert a `responses` row (status `none`) and an `sms_log` row for each household in the area.

## Access rules (enforce with RLS)
Residents can read and edit only their own household, responses and alerts for their area, and can delete their record (cascade). Residents may change only the status of their own response while the alert is open. Officers can access only their assigned areas. Users cannot change their own role.

## Standout features (build after the core journey)
- **Buddy check:** a household nominates a neighbour in the same area who must accept. When `reply_minutes` passes with status `none`, the buddy sees a check request with only the household name. The buddy may report safe or need help, stored as `reported_by = buddy` and labelled in the officer list. The household's own reply always overrides it. Tell buddies to phone first and never enter danger. Allow this one extra access path in RLS through a restricted database function.
- **Saved reply:** if sending fails after the page has loaded, keep the reply in local storage, show "Not sent yet", and retry when online. Never duplicate a reply or show it as sent early.
- **Response summary:** for a closed alert show the percentage of households accounted for, median reply time, buddy reports and households never reached.

## Practical features
- Officers can record a reply received by phone or visit (`reported_by = officer`).
- Officers can register a household without a smartphone in their assigned areas, only after ticking that consent was given.
- A need_help reply can optionally state medical, transport or supplies; the reply must send even if none is chosen.

## Priority of work
Must: sign-in, registration, alerts, action page, reply, ranked list. Should: phone replies, assisted registration, help type, buddy check. Could: saved reply, response summary, SMS log. Finish and test all Must items before starting Should items.

## Priority ranking (pure function, unit tested)
Points: need_help 100; none 50; level high 30, medium 20, low 10; mobility help 20; elderly 10; infant 10; need_type medical 20. Sum them. All `safe` households are listed after all others. Break ties by oldest `updated_at`. Show the reasons beside every row, for example "No response, High, Elderly".

## Screens
1. Sign up and sign in.
2. Household registration and edit, with an unticked consent checkbox that is required, and a delete option.
3. Resident home: open alert, action message, safe location, large "I am safe" and "I need help" buttons, ability to change reply.
4. Officer dashboard: create and close alerts, counts of safe / need help / no response, live ranked list, mark followed up.
5. Simulated SMS log.

## Languages
English, Sinhala and Tamil for resident screens and fixed action messages, held in translation files. Mark Sinhala and Tamil strings `NEEDS REVIEW` in the code so a fluent speaker can check them.

## Quality
Large touch targets, status shown in words as well as colour, loading, empty and error states, works at 360 px width. If a reply fails to send, say so clearly and offer retry; never show it as sent.

## Demo data
Seed 3 fictional areas, 1 officer and 200 fictional households with mixed needs.

## Build order
1. Schema, RLS and seed. 2. Auth and registration. 3. Alerts, resident action page and replies. 4. Ranked list with tests. 5. Phone replies, assisted registration and help type. 6. Buddy check. 7. Saved reply, response summary and SMS log. 8. Languages review, polish and deploy.
After each step, run the tests, tell me how to check it, and wait before continuing.

## Done when
An officer sends an alert, two households reply differently, the list updates within 5 seconds, non-responders stay visible, a buddy can report for a silent household, a saved reply arrives after reconnecting, and a resident cannot read another household's data beyond the buddy check request.

## Deliver
Source code, migrations, seed script, tests, `.env.example` and a README with setup and deployment steps. Do not add prediction, real SMS, maps or native apps.