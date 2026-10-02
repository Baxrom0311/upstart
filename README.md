# UpStart — School 21 Startup Ecosystem

A local-first startup discovery and growth platform for School 21. Every
participant registers both **themselves** and their **startup**, and the
platform tracks the startup's journey — roadmap, team, progress, and who it
still needs — not just a static profile.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Prisma + SQLite (`better-sqlite3` driver adapter) — fully local, no external
  services or internet dependency required
- Cookie-based session (demo auth: pick an existing seeded profile, or create
  your own through onboarding)

## Setup

```bash
npm install
echo 'DATABASE_URL="file:./dev.db"' > .env
npm run db:migrate   # creates dev.db and applies the schema
npm run db:seed      # loads 10 participants + 5 startups of demo data
npm run dev
```

Open http://localhost:3000 (or whichever port Next.js picks if 3000 is busy).

To wipe and reseed the database at any point:

```bash
npm run db:reset
```

## Demo flow

1. `/login` → sign in as any seeded participant (or hit "Build your startup
   journey" to go through onboarding as a brand new user).
2. `/dashboard` → overview stats, skill-matched "For you" recommendations,
   trending startups, people open to join.
3. `/startups` and `/people` → search + filter (stage, skill, category,
   availability, "looking for team").
4. Open any startup → roadmap timeline, milestones, team, "We are looking
   for" with **"You match N of M required skills"** when your own skills
   overlap.
5. `/my-startup` (founders only) → edit startup details, move milestones
   between upcoming/current/completed (progress recalculates automatically),
   toggle required skills.
6. Sign in as `@moderator` (School 21 Staff) → `/moderator` for platform-wide
   stats, users, and startups.

## Project structure

```
prisma/schema.prisma        Data model (User, Startup, Skill, Milestone, ...)
prisma/seed.ts               Demo data generator
src/lib/                     Prisma client, session helpers, matching logic
src/app/(app)/                Authenticated routes (sidebar layout)
src/app/login, /onboarding    Public routes
src/app/api/                  Auth + onboarding endpoints
```

## Notes

- Skill matching is a plain set intersection (`startup.requiredSkills ∩
  user.skills`) — no ML needed for this to feel smart.
- Startup progress is derived automatically from completed milestones, never
  entered by hand.
- "For you" notifications on the dashboard are computed live from real skill
  overlap, not fabricated content.
