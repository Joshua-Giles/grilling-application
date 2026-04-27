# Grill Master Companion

A local-first Next.js PWA that guides you through grilling any cut of meat — multi-step cook plans, parallel timers, USDA-safe doneness temps, and a personal cook journal. Everything is stored in your browser; no account, no backend.

## Features

- **Cut library** — ~30 curated cuts across beef, pork, poultry, seafood, and veggies, each with thickness options, doneness levels, grill-type notes, and tips.
- **Cook plan generator** — pick a cut + thickness + doneness + grill type and get a phased plan (preheat → sear → finish → rest), or a low-and-slow plan for smoking.
- **Multi-timer dashboard** — run several cooks in parallel; timers survive page reloads via timestamp math, and the screen wake-locks while a cook is active.
- **Audio + haptic alerts** at each phase boundary.
- **Doneness reference** — searchable USDA-safe internal temps and doneness ranges, °F/°C toggle.
- **Cook journal** — log each cook with photo (compressed client-side), rating, pulled temp, notes. Browse history and view stats (cooks/month, top cuts, avg rating).
- **Outdoor-friendly UI** — dark mode default, plus a high-contrast "Sun mode" for direct-sunlight readability.
- **PWA** — installable on phone home screen, works offline after first load.

## Tech stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Zustand (timer + settings stores)
- Recharts (journal stats)
- Lucide icons
- Vitest + @testing-library/react (unit tests for utilities)

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### Build & run production (required to test offline/PWA)

```bash
npm run build
npm start
```

### Tests

```bash
npm test
```

## Project structure

```
app/                   Next.js App Router pages
  page.tsx             Home (active timers + recent journal)
  cuts/                Cut library + detail
  cook/[sessionId]/    Active cook view
  temps/               Doneness reference
  journal/             Journal list, new, detail
  settings/            App settings
components/            Shared React components
lib/                   Pure logic: cuts, cookPlan, temps, storage, journal, alerts
store/                 Zustand stores (timers, settings)
data/cuts.json         Curated cut database
public/                Manifest, icons, service worker
```

## Install as a phone app

- **iOS Safari:** tap the Share icon → *Add to Home Screen*.
- **Android Chrome:** look for the install prompt in the address bar, or use the menu → *Install app*.

After install, the app opens fullscreen and works offline.

## Notes & limits

- Storage is browser `localStorage` (~5 MB cap). Photos are auto-resized to JPEG ≤1200px before save.
- Wake Lock API is used to keep the screen on during cooks; falls back gracefully on unsupported browsers.
- Bluetooth thermometer integration is intentionally out of scope for v1.

## License

Personal project — use freely.