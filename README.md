# Town cost

**Town cost** is a crowd-sourced cost-of-living check built for an Indian audience. Visitors pick an Indian city first, answer a randomised set of specific questions about everyday essentials (such as 2BHK rent, groceries, local commute, utilities, phone/internet, and household supplies) in Indian rupees (₹), and see how cities compare on public category leaderboards.

## How It Works

1. **Pick a city** — Search or choose from 24 Indian cities (8 popular cities shown upfront, expandable to all 24).
2. **Answer quick essential-price questions** — The app picks one random eligible question from each category stored in Supabase, substituting the selected city name into each prompt and offering multiple-choice INR price bands (plus an **I’m not sure** skip option).
3. **Review and share anonymously** — Submissions are validated through TanStack server functions and saved to Supabase without asking for any name, email, or phone number.
4. **Explore city leaderboards** — Each category ranks cities from lowest to highest average reported price band on a 0–100 scale (`0` = lowest band, `100` = highest band).

## Categories

- **Housing** (e.g., 2BHK rent)
- **Groceries**
- **Getting around**
- **Home utilities**
- **Phone & internet**
- **Household supplies**

## Features

- **Database-driven survey bank** — Active questions, details, options, and submission frequencies (`weekly` or `monthly`) are loaded from Supabase.
- **Anonymous participation limits** — An `HttpOnly` cookie (`town-cost-browser`) paired with atomic Supabase period claims prevents duplicate submissions per browser, category, and reset period (midnight IST).
- **Private individual submissions** — Row-Level Security blocks public reads of individual answers and participation records; only aggregated city/category scores are exposed via RPC.
- **Responsive comic-style UI** — Built with React 19, Tailwind CSS v4, Lucide icons, and TanStack Start SSR.

## Tech Stack

- **Framework:** [TanStack Start](https://tanstack.com/start) + TanStack Router + TanStack Query
- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Validation:** Zod
- **Backend / Database:** [Supabase](https://supabase.com) (PostgreSQL + RLS + RPCs)
- **Build & Runtime:** Vite 8, Nitro 3
- **Testing & Quality:** Vitest, Testing Library, ESLint, Prettier

## Database Schema (Supabase)

The Supabase database is already provisioned and connected. Migrations live in `supabase/migrations/` for reference:

| Object | Purpose |
| --- | --- |
| `public.survey_questions` | Active survey questions, category, `{{city}}` prompt template, optional detail, sort order, and `frequency` (`weekly` / `monthly`). |
| `public.survey_question_options` | Ordered multiple-choice INR price bands for each question. |
| `public.price_answers` | Private individual submitted price bands (blocked from public `SELECT` via RLS). |
| `public.browser_participation` | Private per-browser period claims used to enforce one submission per category per period. |
| `public.get_city_price_leaderboard()` | Computes public city/category aggregate scores (`0–100`), answer counts, and check counts (`service_role` only). |
| `public.save_browser_price_check(...)` | Atomically locks participation per browser, enforces period limits in `Asia/Kolkata` time, and inserts answers (`service_role` only). |

## Environment Variables

Configure these variables in `.env` (for local development) and in your hosting platform:

```env
SUPABASE_PROJECT_ID="<your-supabase-project-id>"
SUPABASE_URL="https://<your-project>.supabase.co"
SUPABASE_PUBLISHABLE_KEY="<your-supabase-publishable-key>"
SUPABASE_SERVICE_ROLE_KEY="<your-supabase-service-role-key>"

VITE_SUPABASE_PROJECT_ID="<your-supabase-project-id>"
VITE_SUPABASE_URL="https://<your-project>.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="<your-supabase-publishable-key>"
```

> **Note:** Keep `SUPABASE_SERVICE_ROLE_KEY` strictly on the server. Never prefix it with `VITE_` or commit it to source control.

## Local Development

Install dependencies using your preferred package manager (`bun` or `npm`) and start the dev server:

```sh
# Using Bun (recommended; matches bun.lock)
bun install
bun run dev

# Or using npm
npm install
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `dev` | Start the Vite development server |
| `build` | Build the production client and Nitro server bundle |
| `build:dev` | Build in development mode |
| `preview` | Preview the production build locally |
| `test` | Run the Vitest test suite once |
| `test:watch` | Run Vitest in watch mode |
| `lint` | Lint the project with ESLint |
| `format` | Format files with Prettier |

## Project Structure

```text
src/
├── components/              # UI components (CitySelector, QuizQuestion, SurveySummary, Leaderboards, BrandMark)
├── integrations/supabase/   # Browser & server Supabase clients and generated database types
├── lib/                     # Shared question/city types, quiz builder, participation rules, TanStack server functions
├── routes/                  # TanStack Router file-based routes (__root.tsx, index.tsx)
├── test/                    # Vitest unit and routing tests
├── router.tsx               # Per-request QueryClient + TanStack Router factory
├── server.ts                # Custom SSR entry with error normalization
├── start.ts                 # TanStack Start middleware (error handling & CSRF)
└── styles.css               # Tailwind CSS v4 theme and custom styles
supabase/
├── config.toml              # Linked Supabase project configuration
└── migrations/              # SQL schema migrations
```
