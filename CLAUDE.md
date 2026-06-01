# ProtocolMatch AI — CLAUDE.md

## Project Overview

ProtocolMatch AI is an AI-powered clinical trial site selection platform. It parses uploaded protocol PDFs, scores a database of 250+ clinical research sites using a 6-factor weighted algorithm, and produces a ranked shortlist in under 48 hours. It also manages feasibility survey outreach to principal investigators.

Built for the Mind the Product / Novus.ai World Product Day 2026 hackathon.

## Tech Stack

- **Frontend:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS (custom slate-925, slate-950 colors; Inter font)
- **Icons:** Lucide React
- **Charts:** Recharts
- **Backend/DB:** Supabase (PostgreSQL + Auth + RLS)
- **Analytics:** Novus.ai by Pendo (loaded via Pendo CDN snippet)

## Project Structure

```
src/
  App.tsx                     # Root: auth state, page routing, Novus init
  main.tsx                    # React entry point
  index.css                   # Global styles + Tailwind directives
  vite-env.d.ts
  lib/
    supabase.ts               # Supabase singleton client
    types.ts                  # All TypeScript interfaces
    data.ts                   # Sample protocols, scoring algorithm, parsing steps
    analytics.ts              # Novus.ai/Pendo integration + event trackers
  pages/
    LandingPage.tsx           # Marketing page (hero, how-it-works, ROI, testimonials)
    AuthPage.tsx              # Login / signup (Supabase email+password)
    DashboardPage.tsx         # User dashboard, protocol list, stats
    NewAnalysisPage.tsx       # Protocol upload, AI parsing animation, DB insert
    AnalysisPage.tsx          # Results: ranked sites, charts, modal, surveys
  components/
    layout/
      Navbar.tsx              # Top nav with profile dropdown
supabase/
  migrations/
    20260601014447_create_protocol_match_schema.sql   # Schema: 6 tables
    20260601014554_seed_sites_part1.sql               # Sites 1-100
    20260601014758_seed_sites_part2.sql               # Sites 101-175
    20260601014959_seed_sites_part3.sql               # Sites 176-250
    20260601015017_seed_patient_populations.sql       # Patient population data
```

## Environment Variables

```env
VITE_SUPABASE_URL=           # Supabase project URL
VITE_SUPABASE_ANON_KEY=      # Supabase anon/public key
VITE_NOVUS_API_KEY=          # Novus.ai (Pendo) API key — get from novus.pendo.io
```

## Database Schema

Six tables, all with RLS enabled:

| Table | Purpose |
|---|---|
| `protocols` | User-uploaded trial protocols + parsed criteria |
| `sites` | 250 clinical research sites with performance metrics |
| `patient_populations` | De-identified patient counts per site/condition (ICD-10) |
| `site_scores` | Computed 6-factor scores per (protocol, site) pair |
| `feasibility_surveys` | PI outreach tracking (sent → response) |
| `audit_logs` | FDA 21 CFR Part 11 compliance log |

### RLS Policies
- `protocols`: users can only read/write their own rows (`auth.uid() = user_id`)
- `sites` + `patient_populations`: authenticated users can read all (public reference data)
- `site_scores`: users can read scores for their own protocols
- `feasibility_surveys`: users can read/write surveys for their own protocols
- `audit_logs`: insert-only for authenticated users

## Scoring Algorithm (`src/lib/data.ts` → `scoreSite()`)

Six weighted dimensions produce a 0–100 composite score:

| Dimension | Weight | Source |
|---|---|---|
| Patient Availability | 30% | `patient_populations` count vs target enrollment |
| Enrollment Velocity | 25% | `sites.avg_enrollment_velocity` (patients/month) |
| Site Activation Speed | 15% | `sites.avg_activation_days` (lower = better) |
| Retention Rate | 15% | `sites.avg_retention_rate` |
| Diversity Score | 10% | `sites.diversity_score` |
| Cost Efficiency | 5% | `sites.per_patient_fee` (lower = better, $7.5k–$22k range) |

Risk flags are generated when any dimension falls below a threshold (e.g., availability < 50% of target, activation > 60 days, diversity < 0.5, cost > $15k).

## Analytics Events (Novus.ai)

Tracked events in `src/lib/analytics.ts`:

- **Auth:** `Signup Started`, `Signup Completed`, `Login Completed`
- **Protocol:** `Protocol Upload Started`, `Sample Protocol Selected`, `Analysis Started`, `Analysis Completed`
- **Results:** `Analysis Results Viewed`, `Site Detail Viewed`, `Chart Tab Viewed`
- **Outreach:** `Feasibility Survey Sent`, `Bulk Surveys Sent`, `Report Exported`
- **Navigation:** `Dashboard Viewed`, `New Analysis Page Viewed`

User identity (ID, email, company) is bound on every login via `pendo.initialize()`. Anonymous visitors on the landing/auth pages use `visitor.id = 'anonymous'`.

## Page Navigation

App-level routing is state-based (no React Router):

```
'landing' → LandingPage
'login'   → AuthPage
'dashboard' → DashboardPage       (auth required)
'new-analysis' → NewAnalysisPage  (auth required)
'analysis' → AnalysisPage         (auth required, needs protocolId)
```

## Key Patterns

- **Supabase auth:** `supabase.auth.onAuthStateChange` drives session state in `App.tsx`. Never use `single()` on queries that might return 0 rows — use `maybeSingle()`.
- **RLS everywhere:** Every table has RLS enabled. Never create `USING (true)` policies.
- **No React Router:** Page state lives in `App.tsx` as a `Page` union type. Navigate via the `navigate(page, protocolId?)` callback prop.
- **Novus init order:** `loadNovusScript()` is idempotent (checks for existing `#novus-ai-script`). Call `initNovus(user)` after auth state change resolves, `initNovusAnonymous()` when no session.
- **No comments by default:** Only add comments for non-obvious WHY, not WHAT.

## Development

```bash
npm install
npm run dev        # Vite dev server (port 5173)
npm run build      # Production build
npm run typecheck  # TypeScript check only
```

## Hackathon Context

- **Event:** Mind the Product — World Product Day: Everyone Ships Now (2026)
- **Sponsor requirement:** Novus.ai must be installed and visible in the Novus dashboard
- **Submission deadline:** June 20, 2026 @ 5:00 PM BST
- **Required submission artifacts:** public URL, demo video, Novus dashboard screenshot, written description
