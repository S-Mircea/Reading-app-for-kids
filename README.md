# 📚 Reading Adventure

An interactive, gamified reading app for children aged 6–12. Kids track their reading, take quizzes, play choose-your-own-adventure stories, and earn points, badges, and rewards — on phones, tablets, and laptops.

## ✨ Features

- **📖 Book Library** — 20 books with search, genre filters, and page-by-page progress tracking
- **🎯 Quizzes** — 4 quizzes (23 questions) with instant feedback, explanations, and best-score history
- **✨ Interactive Stories** — 4 branching stories with choices, multiple endings, and resume support
- **🏆 Rewards** — live achievements, 12 stat-driven badges, a point shop, and a leaderboard
- **👤 Profile** — avatar picker, name editing, reading stats, daily goal, safe reset
- **📱 Installable PWA** — works offline, installs to the home screen on iOS/Android/desktop
- **🎉 Kid-friendly polish** — confetti celebrations, playful Baloo 2 typography, friendly error screen, `prefers-reduced-motion` support

## 🚀 Tech Stack

- **React 19** + **TypeScript 5** + **Vite 7**
- **React Router 7** with a layout route (top nav on desktop, bottom tab bar on phones)
- **Context API** state with hydration-safe localStorage persistence (versioned, with migrations)
- **vite-plugin-pwa** (Workbox) for offline support and installability
- **Vitest 4 + React Testing Library** — 42 tests
- **ESLint 9 (flat config) + Prettier**, GitHub Actions CI

## 🏁 Getting Started

```bash
npm install
npm run dev        # http://localhost:3000
```

### Scripts

| Script              | What it does                       |
| ------------------- | ---------------------------------- |
| `npm run dev`       | Start the dev server               |
| `npm run build`     | Typecheck + production build + PWA |
| `npm run preview`   | Serve the production build         |
| `npm run test`      | Run the test suite (Vitest)        |
| `npm run lint`      | ESLint (zero warnings allowed)     |
| `npm run typecheck` | TypeScript without emitting        |
| `npm run format`    | Prettier                           |

## 📁 Project Structure

```
src/
├── components/
│   ├── navigation/   # Top bar + mobile bottom tab bar
│   ├── screens/      # Welcome, Home, Library, Stories, Quiz, Rewards, Profile
│   └── ui/           # Toast, Modal, ProgressBar, ErrorBoundary
├── contexts/         # AppProvider (state + persistence + achievement engine)
├── data/             # Books, quizzes, stories, badges, shop, config (typed JSON)
├── hooks/            # useApp, useToast
├── services/         # ContentService (content), StorageService (versioned storage)
├── styles/           # Design tokens + app shell styles
├── test/             # Vitest setup
├── types/            # Shared TypeScript types
└── utils/            # levels, progression, badges, confetti
```

## 💾 Data & Persistence

All progress is stored locally in `localStorage` under a versioned envelope (`version: 2.0`) with automatic migration from older versions. No accounts, no servers, no data collection — appropriate for a kids' app. Dates are stored as ISO strings.

## 📲 Install as an App

1. Deploy `dist/` (Vercel, Netlify, or any static host) or run `npm run preview`
2. Open the site on a phone/tablet
3. Use the browser's **"Add to Home Screen"** — the app installs with its own icon and works offline

## 🚢 Deployment

```bash
npm run build      # outputs dist/
```

- **Vercel / Netlify**: connect the repo; build command `npm run build`, output `dist`
- Any static host works — the app is a fully client-side SPA + PWA

## 🗺️ Roadmap (future phases)

- Real book page content and text-to-speech read-aloud
- Backend sync (requires a parental-consent flow — COPPA) and real friend leaderboards
- App-store packaging via Capacitor
- Parent dashboard

## 🗂️ History

The original vanilla HTML/CSS/JS prototype is preserved in `old-version/`. Design docs live in `docs/superpowers/`.

## 📄 License

Private project for portfolio purposes.
