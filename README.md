# Command Deck

A personal daily execution tracker. Dark command-deck UI, live timeline with a
"right now" callout, auto-saving checkboxes/counters/notes, automatic midnight
day-rollover, a history view with a Sunday-aware streak, and a "notes for
tomorrow" field that carries forward to the top of the next day.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS + Prisma**.

- Local dev uses **SQLite** (zero setup).
- Production (Vercel) uses **Postgres** (Vercel Postgres / Neon) so data survives
  across devices and serverless invocations.

---

## Run locally

```bash
npm install
npx prisma db push   # creates prisma/dev.db from the schema
npm run dev          # http://localhost:3000
```

> This repo's `npm` blocks package install-scripts, so if `npm install` didn't
> auto-generate the Prisma client, run `npx prisma generate` once.

---

## Deploy to Vercel

### 1. Switch the database to Postgres

In `prisma/schema.prisma`, change the datasource provider:

```prisma
datasource db {
  provider = "postgresql"   // was "sqlite"
  url      = env("DATABASE_URL")
}
```

Nothing else in the code changes.

### 2. Create a Postgres database

Easiest — from the Vercel dashboard: **Storage → Create Database → Postgres
(Neon)**. Or create a free project at [neon.tech](https://neon.tech). Copy the
connection string (looks like `postgres://user:pass@host/db?sslmode=require`).

### 3. Deploy (Vercel CLI — fastest)

```bash
npm i -g vercel
vercel            # link/create the project, accept defaults
```

Then add the database URL and deploy to production:

```bash
vercel env add DATABASE_URL production   # paste your Postgres connection string
vercel --prod
```

The build command (`prisma generate && prisma db push && next build`) creates the
tables on first deploy automatically.

### Alternative: connect a Git repo

Push this folder to GitHub, then in Vercel **Add New → Project → Import** the
repo. Add a `DATABASE_URL` environment variable (your Postgres string) under
Settings → Environment Variables, and deploy. Every future `git push` auto-deploys.

---

## How the pieces work

- **`src/lib/logic.ts`** — shared completion & streak rules (Sundays skipped),
  used by both API and UI so they can't drift.
- **`src/lib/blocks.ts`** — the timeline block plan (times, colors, "right now" text).
- **`src/app/api/day`** — GET ensures a day exists (seeding `carriedOver` from the
  previous day's `notesForTomorrow`); PATCH is the debounced auto-save.
- **`src/app/api/history`** — all days + the current streak.
- **`src/hooks/useDay.ts`** — optimistic updates, debounced saves (with
  `keepalive` so a last-second edit survives navigation), and midnight rollover.
