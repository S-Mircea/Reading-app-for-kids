# Reading Adventure — Production-Ready Release Design

**Date:** 2026-07-04
**Status:** Approved (user approved the full suggestion list from the app review)
**Goal:** Turn the half-migrated prototype into a working, installable app for phones, tablets, and laptops.

## Context

The app is a gamified reading app for kids 6–12, mid-migration from a vanilla JS prototype to React + TypeScript + Vite. Foundation is solid (routing, Context state, typed JSON content via ContentService, localStorage persistence), but 5 of 7 screens are placeholders, there is almost no responsive CSS, no PWA support, no tests, and a few persistence bugs. The old `app.js` is demo-level (hardcoded answers), so screens are built fresh against the JSON content rather than ported.

## Decisions

- **Architecture stays a Vite SPA + PWA.** No Next.js — client-side, offline-capable app with no SEO needs. This is the standard modern choice for this app type.
- **Keep Context API + plain CSS with design tokens.** Tailwind/Zustand were optional suggestions; skipped to keep scope on user-facing outcomes. The existing CSS variable system is coherent; app is small enough that Context re-renders are negligible. Can revisit when a backend lands.
- **Upgrade to current majors:** React 19, React Router 7 (keep `react-router-dom` imports), Vite 7, @vitejs/plugin-react 6, @types/react 19. TypeScript stays on 5.9 and ESLint on 9 (v10/v6 are too fresh for the plugin ecosystem). Add the missing ESLint flat config (`eslint.config.js`) — the lint script currently has no config file at all.
- **No backend in this release.** localStorage persistence only; Firebase/parental-consent work is a later phase.

## Components

### State & persistence hardening
- `AppContext` gains a hydration flag: the persist effect does not run until the initial load completes (fixes the save-before-load race, incl. StrictMode double-mount).
- Stored dates become ISO strings (`BookProgress.lastRead`, `QuizResult.completedAt`, `Badge.unlockedAt`) — types updated to `string`, fixing silent Date corruption on rehydrate.
- `AppState` gains `purchasedItems: string[]` (shop) — storage version bumps to `2.0` with a migration from `1.0`.
- Level is computed from `config.json` level tiers (single source of truth) via `src/utils/levels.ts`, replacing the hardcoded `points/1000` formula.
- Achievement checking: `src/utils/progression.ts` derives newly-completed achievements from state after each action; unlocks show a toast + confetti.

### Shared UI (`src/components/ui/`)
`Modal`, `Toast` (+ `ToastProvider`/`useToast`), `ProgressBar`, `Confetti`, `EmptyState`. All keyboard-accessible, `prefers-reduced-motion` respected.

### Screens (all built mobile-first against ContentService data)
- **Library:** search box, genre filter chips, book grid with gradient covers; book detail modal with metadata and page-based progress tracking ("mark my page"); completing a book awards points. Continue-reading cards on Home link here and show real titles.
- **Quiz:** quiz picker cards (category, difficulty, points, best score); one question at a time; answer → instant right/wrong feedback with explanation → next; results view with score, points earned (config: per-correct + completion bonus), confetti; results saved to history.
- **Stories:** story cards with resume support; scene view with story text and big choice buttons; choices can award points; ending scene shows total + restart; progress persisted per story.
- **Rewards:** sections for Achievements (progress bars), Badges (locked/unlocked derived from stats), Shop (buy with points; purchases persist; insufficient-points state), Leaderboard (seed data + the user's own row).
- **Profile:** emoji avatar picker, editable name, stats summary, daily reading-goal setting, reset-app with confirmation modal.

### Navigation
- **Phones (<768px):** compact top bar (logo + points + avatar → Profile) plus a fixed bottom tab bar with 5 tabs (Home, Library, Stories, Quiz, Rewards), 44px+ touch targets, `env(safe-area-inset-bottom)` padding.
- **Desktop/tablet landscape:** current top bar pattern with all 6 destinations.

### PWA & platform
- `vite-plugin-pwa` (autoUpdate), web manifest, 192/512/maskable icons + apple-touch-icon, SVG favicon (`public/book-icon.svg` — currently 404s), theme color `#6366f1`, offline precache of the app shell (all content is bundled JSON, so the whole app works offline).
- `viewport-fit=cover` and safe-area insets; ErrorBoundary with a kid-friendly fallback ("Oops! Ollie tripped…" + reload button).

### Tests & CI
- Vitest + React Testing Library + jsdom. Coverage focus: StorageService (round-trip, corrupt data, migration), AppContext (hydration race, points/level), progression/levels utils, quiz flow, story navigation, library search/filter.
- GitHub Actions: npm ci → lint → typecheck → test → build on push/PR.

### Repo hygiene & docs
- Delete tracked root leftovers `app.js`, `styles.css` (originals preserved in `old-version/`).
- README updated to reflect actual status, PWA install instructions, deploy notes (Vercel/Netlify).

## Error handling
- ErrorBoundary at app root; toasts for recoverable issues; storage failures degrade gracefully (app runs in-memory if localStorage unavailable).

## Out of scope (later phases)
Backend/auth/cloud sync (needs COPPA-style parental consent design), text-to-speech, real book page content, app-store packaging via Capacitor, Tailwind/Zustand migration.
