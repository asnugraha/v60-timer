# CLAUDE.md

## Project Overview

V60 Timer ("Pour Master") is a frontend-only web app for guided pour-over coffee brewing. It provides recipe selection, a real-time phase-based timer with audio cues, and weight calculations based on coffee-to-water ratios. There is no backend.

## Tech Stack

- **Framework:** React 19 (JavaScript/JSX, no TypeScript)
- **Build tool:** Vite 7
- **Styling:** Tailwind CSS 4 with `tailwindcss-animate` plugin
- **Icons:** lucide-react
- **Audio:** Web Audio API (no audio files)
- **State management:** React hooks only (useState, useRef, useEffect)
- **Package manager:** npm

## Project Structure

```
src/
  App.jsx         # Entire application (single component, ~376 lines)
  main.jsx        # React entry point
  index.css       # Tailwind imports + custom scrollbar/base styles
  App.css         # Unused (Vite template leftover)
  assets/         # Static assets (unused)
public/           # Static files served as-is
```

The app is intentionally a single-component architecture. All logic, state, recipes, and views live in `src/App.jsx`.

## Commands

```bash
npm run dev       # Start dev server (Vite with HMR)
npm run build     # Production build to dist/
npm run lint      # ESLint (flat config, ESLint 9)
npm run preview   # Preview production build locally
```

There are no tests, no CI/CD, and no pre-commit hooks.

## Architecture

### Views (state machine in `view`)

`setup` -> `countdown` -> `brewing` -> `done` -> (back to `setup`)

- **setup:** Recipe picker, coffee weight adjustment, calculated water weight, start button
- **countdown:** 3-second countdown with pulse animation
- **brewing:** Live timer via `requestAnimationFrame`, current phase display, progress bar, next phase preview
- **done:** Summary with "Brew Another" button

### Recipes

Three hardcoded recipes in the `RECIPES` constant array, each with:
- `id`, `name`, `ratio`, `desc`
- `getPhases(coffee, total)` returning an array of `{ time, target, title, desc }` objects

Recipes: Tetsu Kasuya 4:6, James Hoffmann Ultimate, Scott Rao.

### Audio

Uses Web Audio API oscillators (no audio files). `initAudio()` creates/resumes an `AudioContext`; `playBeep(frequency, duration, type, volume)` generates tones. Key frequencies: 880 Hz (countdown/warning beeps), 1046.50 Hz (phase transitions), 440 Hz (brew complete).

### Timing

- `Date.now()` for elapsed time (not `setInterval`)
- `requestAnimationFrame` loop for smooth UI updates
- `lastBeepedSecRef` prevents duplicate beeps per second
- Phase transitions detected by comparing `currentSec` against phase `time` values

## Code Conventions

- **Naming:** camelCase for variables/functions, PascalCase for components, UPPERCASE for constants (`RECIPES`)
- **Event handlers:** `handle*` prefix (e.g., `handleStartCountdown`)
- **Refs:** `*Ref` suffix (e.g., `startTimeRef`, `animationFrameRef`)
- **Formatting:** 2-space indentation, semicolons, single quotes for imports
- **Styling:** Tailwind utility classes inline (no CSS modules or styled-components)
- **Color palette:** `stone` (backgrounds/text) and `amber` (accents/highlights)
- **Animations:** `animate-in`, `fade-in`, `zoom-in`, `slide-in-from-bottom-8` from tailwindcss-animate

## Linting

ESLint 9 flat config (`eslint.config.js`):
- Extends: `js.configs.recommended`, `react-hooks/recommended`, `react-refresh/vite`
- Custom: `no-unused-vars` ignores identifiers matching `^[A-Z_]`
- Target: ECMAScript 2020, browser globals, JSX enabled
- Ignores: `dist/`

No Prettier configured. No formatting tool beyond ESLint.

## Key Files

| File | Purpose |
|---|---|
| `src/App.jsx` | All application logic, state, UI, and recipes |
| `src/index.css` | Tailwind import, scrollbar styling, base layer, `.tabular-nums` |
| `vite.config.js` | Vite + React + Tailwind plugins |
| `eslint.config.js` | ESLint 9 flat config with React hooks/refresh rules |
| `tailwind.config.js` | Content paths, tailwindcss-animate plugin |
| `package.json` | Dependencies and npm scripts |
