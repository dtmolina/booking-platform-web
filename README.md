# Venue booking web

Next.js web app for the venue booking demo: the public site (availability, space pages, booking request, status lookup, viewings) and the staff admin area.

## Demo mode (current)

This build runs **without a backend**. All data lives in `src/lib/demo/`: sample spaces, rates and about 20 bookings are seeded into the browser's `localStorage` on first visit, and every action (new booking, hold, cancel, confirm, deposit, rate change, staff invite) updates that copy. Nothing is sent anywhere and no email goes out. Each browser has its own data; "Reset demo data" in the admin sidebar restores the seed.

- Staff admin: `/admin`, demo account `admin@example.com` / `demo1234` (shown on the sign-in page). This is a demo gate, not security.
- Demo bookings to look up at `/booking-status`: `EV-7K4M2Q` with `alex.morgan@example.com`.
- The availability rules match the API: a booking holds its own space and session (full day overlaps both halves); only a confirmed booking blocks the other spaces that day (exclusive use); confirming declines other open requests on that date.

When the API is ready, the functions in `src/lib/demo/store.ts` are the seam to replace with calls to `/api/v1`.

## Requirements

- Node.js 26 (see `.nvmrc`)

## Local setup

```bash
cp .env.example .env.local
npm install
npm run dev                 # http://localhost:3000
```

The browser only talks to this app. Requests to `/api/*` are forwarded to `API_ORIGIN` by a rewrite in `next.config.ts`, so staff session cookies stay first-party.

## Scripts

| Script                        | Purpose                                      |
| ----------------------------- | -------------------------------------------- |
| `npm run dev`                 | Development server                           |
| `npm run build` / `npm start` | Production build (standalone output) and run |
| `npm run lint`                | ESLint with the Next.js rules                |
| `npm run typecheck`           | TypeScript, no emit                          |
| `npm test`                    | Vitest component and unit tests              |

## Design system

`src/styles/tokens.css` holds the design spec's `--vb-` custom properties and is the only place colours, type sizes, spacing and shape are defined. Components use CSS Modules on top of those tokens. Fonts follow the spec: SF Pro on Apple devices, Inter everywhere else.

Design documents: [requirements](https://claude.ai/artifact/7QZskpQT9K9aBg1Bq9kmYB) and [architecture](https://claude.ai/artifact/73hCdLS1tnbPDQYT2Qkr2a).
