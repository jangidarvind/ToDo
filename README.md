# Command Deck

A personal daily execution tracker. Command-deck UI with a **light default and a
dark toggle** (remembered per device, no flash on load), a live timeline with a
"right now" callout, auto-saving checkboxes/counters/notes, automatic midnight
day-rollover, a history view with a Sunday-aware streak, and a "notes for
tomorrow" field that carries forward to the top of the next day. Fully
**mobile-optimised** — big tap targets, no-zoom inputs, one-handed friendly.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS + Prisma**, backed
by **Postgres** (Vercel Postgres / Neon) so data survives across devices and
serverless invocations. The same `DATABASE_URL` works locally and in production —
your Mac and phone share one database.

---

## Run locally

1. Put your Postgres connection string in `.env`:
   ```
   DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"
   ```
2. Then:
   ```bash
   npm install
   npx prisma db push   # creates the tables
   npm run dev          # http://localhost:3000
   ```

> This machine's `npm` blocks package install-scripts, so if `npm install` didn't
> auto-generate the Prisma client, run `npx prisma generate` once.

---

## Deploy to Vercel

### 1. Create a Postgres database

From the Vercel dashboard: **Storage → Create Database → Postgres (Neon)**, or a
free project at [neon.tech](https://neon.tech). Copy the connection string.

### 2. Push to GitHub

```bash
gh auth login                       # one-time, interactive
gh repo create ToDo --private --source=. --remote=origin --push
```

### 3. Deploy

```bash
vercel login                        # one-time, interactive
vercel link                         # link this folder to a Vercel project
vercel env add DATABASE_URL production   # paste your Postgres string
vercel --prod
```

The build command (`prisma generate && prisma db push && next build`) creates the
tables on first deploy automatically. Every future `git push` auto-deploys if you
connect the repo under the project's Git settings.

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
