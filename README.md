# 🏀 NBA StatZone

A scalable React + TypeScript mini-games app built with Vite.

## Quick Start

```bash
npm install
npm run dev
```

Visit `http://localhost:5173`

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 18 | UI |
| TypeScript | Type safety |
| Vite | Dev server & bundler |
| React Router v6 | Client-side routing |
| CSS Modules | Scoped styles per component |

---

## Project Structure

```
src/
├── components/       # Shared UI (Layout, Home)
├── games/            # One folder per game (TSX + CSS Module)
├── data/
│   ├── players.ts    # Player roster & team colors
│   └── games.ts      # Game registry (name, route, icon, etc.)
├── hooks/
│   └── useScores.ts  # localStorage score persistence
├── types/
│   └── index.ts      # Shared TypeScript types
├── utils/
│   └── stats.ts      # Stat formatting, sorting, helpers
└── styles/
    └── globals.css   # CSS custom properties & shared classes
```

---

## Adding a New Game

**1. Create your game component:**
```
src/games/MyGame.tsx
src/games/MyGame.module.css
```

**2. Register it in `src/data/games.ts`:**
```ts
{
  id: 'my-game',
  name: 'My Game',
  icon: '🎮',
  description: 'Short description here.',
  difficulty: 'Medium',
  route: '/games/my-game',
}
```

**3. Add the route in `src/App.tsx`:**
```tsx
<Route path="/games/my-game" element={<MyGame />} />
```

That's it — the home page will automatically show the new card.

---

## Adding Players

Edit `src/data/players.ts` and add entries to the `PLAYERS` array following the `Player` type. Add team colors to `TEAM_COLORS` using the team's abbreviation.

---

## Score Persistence

`useScores()` hook handles reading/writing to `localStorage`. Every game calls:
```ts
addResult({ gameId, score, maxScore, date })
```
Best scores appear on the home screen automatically.

---

## Design Tokens

All colors, spacing, and fonts live in `src/styles/globals.css` as CSS variables (`--accent`, `--bg-card`, etc.) so you can retheme the entire app from one file.
