# Venue booking web

Next.js web app for the venue booking demo: the public site (availability, space pages, booking request, status lookup) and the staff admin area. All business rules live in the API, [booking-platform-api](https://github.com/dtmolina/booking-platform-api).

## Requirements

- Node.js 26 (see `.nvmrc`)
- The API running locally on port 4000

## Local setup

```bash
cp .env.example .env.local
npm install
npm run dev                 # http://localhost:3000
```

The browser only talks to this app. Requests to `/api/*` are forwarded to `API_ORIGIN` by a rewrite in `next.config.ts`, so staff session cookies stay first-party.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build (standalone output) and run |
| `npm run lint` | ESLint with the Next.js rules |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Vitest component and unit tests |

## Design system

`src/styles/tokens.css` holds the design spec's `--vb-` custom properties and is the only place colours, type sizes, spacing and shape are defined. Components use CSS Modules on top of those tokens. Fonts follow the spec: SF Pro on Apple devices, Inter everywhere else.

Design documents: [requirements](https://claude.ai/artifact/7QZskpQT9K9aBg1Bq9kmYB) and [architecture](https://claude.ai/artifact/73hCdLS1tnbPDQYT2Qkr2a).
