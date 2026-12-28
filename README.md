# giggon.ai website

Landing page for the giggon.ai app. Next.js (App Router), JavaScript, Tailwind CSS 4, Lucide React.

    npm install
    npm run dev      # http://localhost:3000
    npm run build && npm start

## Where things are

- `app/globals.css`: design tokens (colour, type, radius, shadow) from the app's "Graphite · Sapphire" theme
- `lib/content.js`: navigation, sample shifts, agent situations, questions
- `components/sections`: one file per page section
- `components/product`: app interface pieces shared by the sections
- `components/brand`: wordmark, character, agent star

## Design rules carried over from the app

- Sapphire only ever means the agent. Actions are black.
- Amber only means a person needs to act.
- Spaced mono labels are reserved for the agent.
- Cards 16px, buttons and chips 12px, tap targets at least 44px.

## Before launch

Copy `.env.example` to `.env.local` and set both values. Until
`EARLY_ACCESS_WEBHOOK_URL` is set, the sign-up form saves nothing and tells visitors so.
