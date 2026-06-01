# ProtocolMatch AI

**AI-powered clinical trial site selection. 48 hours instead of 6 months.**

ProtocolMatch AI parses clinical trial protocols and instantly scores 250+ research sites using a 6-factor weighted algorithm — surfacing the highest-probability sites for enrollment success before your competitors even start shortlisting.

Built for the [Mind the Product / Novus.ai World Product Day 2026 Hackathon](https://mindtheproduct.devpost.com).

---

## What It Does

1. **Upload a protocol PDF** (or choose a sample — HFrEF or NSCLC)
2. **AI parses** inclusion/exclusion criteria, biomarkers, ICD-10 codes, and demographics
3. **250+ sites are scored** across 6 dimensions in seconds
4. **Ranked shortlist** — see top sites with composite scores, risk flags, and enrollment projections
5. **Send feasibility surveys** to PIs directly from the results view

---

## Scoring Model

| Dimension | Weight |
|---|---|
| Patient Availability | 30% |
| Enrollment Velocity | 25% |
| Site Activation Speed | 15% |
| Retention Rate | 15% |
| Diversity Score | 10% |
| Cost Efficiency | 5% |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Auth + DB | Supabase (PostgreSQL + RLS) |
| Analytics | Novus.ai by Pendo |
| Icons | Lucide React |

---

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/cloudnewbie/PROTOCOLMATCH_AI.git
cd PROTOCOLMATCH_AI
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in your values:

```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_NOVUS_API_KEY=your-novus-api-key   # from novus.pendo.io
```

### 3. Run locally

```bash
npm run dev
```

### 4. Apply database migrations

Migrations are in `supabase/migrations/`. Apply them via the Supabase dashboard SQL editor or CLI:

```bash
supabase db push
```

---

## Database

Six tables with Row Level Security on every table:

- **`protocols`** — uploaded trial protocols + parsed criteria
- **`sites`** — 250 US clinical research sites with performance metrics
- **`patient_populations`** — de-identified patient counts per site/ICD-10
- **`site_scores`** — computed scores per (protocol, site) pair
- **`feasibility_surveys`** — PI outreach tracking
- **`audit_logs`** — FDA 21 CFR Part 11 compliance log

---

## Analytics

Novus.ai tracks key user behaviors across the entire workflow:

- Protocol uploads and analysis completions
- Site detail views and chart interactions
- Feasibility survey sends (individual and bulk)
- Auth events (signup, login)

Set `VITE_NOVUS_API_KEY` in your `.env` to activate tracking.

---

## Project Structure

```
src/
  App.tsx                 # Auth state, routing, Novus init
  lib/
    supabase.ts           # Supabase client
    types.ts              # TypeScript interfaces
    data.ts               # Sample protocols + scoring algorithm
    analytics.ts          # Novus.ai event tracking
  pages/
    LandingPage.tsx
    AuthPage.tsx
    DashboardPage.tsx
    NewAnalysisPage.tsx
    AnalysisPage.tsx
  components/layout/
    Navbar.tsx
supabase/migrations/      # Schema + 250-site seed data
```

---

## Hackathon Submission

- **Event:** Mind the Product — Everyone Ships Now (World Product Day 2026)
- **Sponsor:** Novus.ai by Pendo
- **Deadline:** June 20, 2026 @ 5:00 PM BST

---

## License

MIT
