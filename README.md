# Friendly Neighbour: Web App

The frontend for **Friendly Neighbour**, a community sports platform for local cricket and football. Players find pickup matches nearby, join open slots, manage teams and tournaments, and follow ball-by-ball scores live.

Backend: [Friendly-Neighbour-API](https://github.com/StanPrajwal/Friendly-Neighbour-API)

## Features

- **Live scoring:** a cricket scoreboard (strike rotation, extras, wickets, undo) and a football match clock with a goal and card timeline. Updates stream over WebSockets.
- **Gully rules:** box cricket, last man standing, rolling substitutions, and an offside toggle
- **Matches and RSVPs:** create matches, join open slots, a waitlist, guest join links, and WhatsApp invites
- **Teams and tournaments:** rosters, team registration, capacity planning, and claim links
- **Venue map:** discover grounds on Leaflet / OpenStreetMap and filter by sport and amenities
- **Players:** profiles, stats, performance ratings, and a find-players search
- **Admin:** monitoring dashboard, notifications, and beta feedback

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Leaflet · Lucide icons · Vitest + Testing Library

## Project structure

```
src/
├── app/            # routes: (auth), matches, teams, tournaments, venues, profile, admin, claim
├── components/     # cricket, football, map, matches, players, stats, tournaments, ui, ...
├── hooks/          # e.g. useCricketLiveScore (WebSocket live score)
├── context/        # auth / app state
├── lib/            # API client and helpers
└── types/
```

## Run locally

Start the [API](https://github.com/StanPrajwal/Friendly-Neighbour-API) first, then:

```bash
cp .env.example .env.local    # NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
npm install
npm run dev                   # http://localhost:5000
npm test                      # Vitest
```
