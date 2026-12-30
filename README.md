# Giggy

Clock in, get paid. An agent-powered search for physical, on-site jobs. Workers say what they want, apply, clock in and see their pay.
Employers post by sentence, get ranked applicants, hire and approve hours.

Next.js (App Router), JavaScript, Tailwind CSS 4, Motion, Lucide React. Needs Node 22.13 or later.

    npm install
    npm run dev      # http://localhost:3000
    npm run build && npm start

The database is a SQLite file made on first use at `data/app.db` (not in git). It starts empty: there are no sample jobs.

## Where things are

- `lib/agent.js`: the agent. Reads sentences, matches jobs, ranks people, drafts posts. Plain rules, no AI service
- `lib/agents.js`: the two agents people talk to. Giggy, the Get Paid Agent, ranks by pay and works out a week's money. Clokky, the Clock In Agent, ranks by the next shift and leads with days, hours and place. Same jobs, same rules, different order and different notes
- `lib/db.js`, `lib/data.js`: tables and every read
- `app/actions`: every write. Each one checks who is signed in and what they own
- `lib/auth.js`, `lib/validate.js`: accounts, sessions, form checks
- `lib/options.js`: categories, types, cities, statuses
- `components/motion`: the shared animations
- `components/sections`: the home page, one file per section
- `components/layout`: the navbar and footer, kept as first designed, plus the account bar on inner pages
- `components/jobs`, `components/account`: search, apply, dashboards
- `public/films`, `public/buddy`: the three films and the character

## Design direction

Three were considered: **Punch card** (all time-clock paper), **Studio set** (the pale 3D studio, the buddies as cast,
very large tight type) and **Night shift** (dark, neon). Studio set was chosen because it is friendly and recognisable
from the first frame. The punch card stays as its signature object: it holds pay, time and "Applied".

- Headlines are set in Archivo, condensed, heavy and upper case (`display` in `app/globals.css`). Body text stays in Geist.
- Orange is Clokky, yellow is Giggy. Each agent has its own cut-out character in `public/agents/`.
- Sapphire marks agent-written content inside the product demos. Actions are black.
- Amber only means a person needs to act.
- Spaced mono labels are reserved for the agent.
- Cards 16px, buttons and chips 12px, tap targets at least 44px.
- Visitors who ask for less motion get still pages, and films only run when they press play.

## Before launch

- Copy `.env.example` to `.env.local` and fill it in.
- Host it where `DATABASE_PATH` is on a lasting disk. Serverless hosts such as Vercel lose the file; use a hosted database there.
- There is no email yet, so no address verification, password reset or notifications.
- Marking hours as paid is a record. No money moves through the site.
- Add privacy and terms pages: the site stores resumes and contact details.
