# PokeFUT (app)

A FIFA 16–20 Ultimate Team–style squad game built from the original 151 Pokémon. Static web app (Vite + React + TypeScript), no server; progress saves in the browser.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

Sprites are served from `public/sprites`, a symlink to `../assets/sprites` (11 sets × 151, downloaded by `design/prototype/sprites.py`).

## Regenerate card data

The ratings come from the prototype engine in `design/prototype/ratings.py`. After changing formulas, the club list or the goalkeeper list:

```bash
npm run data       # rewrites src/data/cards.json and src/data/routes.json
```

## Layout

| Path | What |
|---|---|
| `src/data/` | Cards, routes, type colors, habitats, coaches, type chart |
| `src/engine/chem.ts` | FIFA 16–20 chemistry: links, position fit, player chem 0–10, team chem 0–100, squad rating |
| `src/engine/formations.ts` | 8 formations with FUT-style link graphs |
| `src/engine/match.ts` | Seeded match engine (chances, type-effective shots, ratings, penalties) |
| `src/engine/teams.ts` | CPU sides: Gym Leaders → Elite Four → Blue → hidden Mewtwo XI, 19 Kanto clubs, draft opponents |
| `src/engine/challenges.ts` | Draft offers, Route Draft / 151 rolls, Daily SBC generator + requirement checks |
| `src/components/Stage.tsx` | The stadium squad screen (link lines, hex badges, panels; compact mode on phones) |
| `src/components/MatchView.tsx` | 2D animated match + post-match report |
| `src/components/Walkout.tsx`, `Reveal.tsx` | Silhouette walkouts and face-down pick reveals |
| `src/screens/` | Home, Squad Builder, Draft, Daily SBC, 151 Challenge / Route Draft, Gym Ladder, Invincibles, Card Dex, Scouting Guide |

## Before a public launch
- Convert artwork/HOME sprites to WebP (dist is ~120 MB with every sprite set; pixel sprites alone are tiny).
- Pick the public name (D8) and add Content Removal / Privacy pages.
- Online leaderboards (D18: local-first for now).
