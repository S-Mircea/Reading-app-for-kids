# Reading Adventure Production-Ready Release Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the half-migrated prototype into a working, installable PWA for phones, tablets, and laptops: 5 real screens, responsive navigation, hardened persistence, current dependency majors, tests, and CI.

**Architecture:** Vite SPA + PWA (no backend). React Context for state with a hydration-gated localStorage persistence layer. All content ships as bundled typed JSON accessed via the existing `ContentService` singleton. Screens are mobile-first CSS-module-free plain CSS using the existing design-token system in `src/styles/index.css`.

**Tech Stack:** React 19, React Router 7 (`react-router-dom` imports), Vite 7, @vitejs/plugin-react 6, TypeScript 5.9, ESLint 9 flat config, vite-plugin-pwa, Vitest + React Testing Library + jsdom, GitHub Actions.

## Global Constraints

- Node engine on this machine: v22.22.3 (satisfies Vite 7's 20.19+/22.12+ floor).
- TypeScript stays 5.9.x; ESLint stays 9.x (v6/v10 too fresh for plugin ecosystem).
- Storage key prefix `reading-adventure-app`; storage version bumps `1.0` → `2.0` with migration.
- All stored dates are ISO strings, never `Date` objects.
- Touch targets ≥ 44px; bottom tab bar gets `env(safe-area-inset-bottom)`; animations respect `prefers-reduced-motion`.
- Theme color `#6366f1`; app name "Reading Adventure".
- Every task ends with: `npm run build` green, then commit.

---

### Task 1: Dependency upgrades, ESLint flat config, repo hygiene

**Files:**
- Modify: `package.json` (deps + `lint` script → `eslint .`, add `test`/`typecheck` scripts)
- Create: `eslint.config.js`
- Delete: `app.js`, `styles.css` (root leftovers; originals live in `old-version/`)
- Create: `public/book-icon.svg` (referenced by `index.html`, currently 404)

**Interfaces:**
- Produces: working `npm run lint`, `npm run build` on React 19 / Router 7 / Vite 7. Later tasks assume `react-router-dom` v7 imports work unchanged (`BrowserRouter`, `Routes`, `Route`, `useNavigate`, `useLocation`, `Navigate`).

- [ ] Step 1: `npm install react@19 react-dom@19 react-router-dom@7 && npm install -D vite@7 @vitejs/plugin-react@6 @types/react@19 @types/react-dom@19`
- [ ] Step 2: Write `eslint.config.js` using `typescript-eslint` v8 flat presets + `eslint-plugin-react-hooks` + `eslint-plugin-react-refresh`; ignore `dist`, `old-version`, `docs`.
- [ ] Step 3: `git rm app.js styles.css`; add `public/book-icon.svg` (open-book glyph on `#6366f1` rounded square).
- [ ] Step 4: Fix any React 19 type fallout (e.g. `ReactNode` imports). Run: `npm run lint && npm run build` — expect green.
- [ ] Step 5: Commit `chore: upgrade to React 19 / Router 7 / Vite 7, add ESLint config, remove legacy root files`

### Task 2: Types + StorageService v2 migration (TDD) + Vitest setup

**Files:**
- Modify: `src/types/index.ts`, `src/services/StorageService.ts`, `vite.config.ts` (vitest `test` block), `package.json` (scripts)
- Create: `src/test/setup.ts`
- Test: `src/services/StorageService.test.ts`

**Interfaces (produces — later tasks rely on these exact shapes):**

```ts
// types/index.ts changes
export interface BookProgress { bookId: string; progress: number; lastRead: string; completed: boolean }
export interface QuizResult { quizId: string; score: number; totalQuestions: number; completedAt: string; pointsEarned: number }
export interface Badge { id: string; name: string; description: string; icon: string; unlocked: boolean; unlockedAt?: string }
export interface StoryProgress { storyId: string; currentSceneId: string; choices: string[]; pointsEarned: number; completedAt?: string }
export interface AppState { user: User; bookProgress: BookProgress[]; quizResults: QuizResult[]; storyProgress: StoryProgress[]; achievements: Achievement[]; purchasedItems: string[] }
```

StorageService: `STORAGE_VERSION = '2.0'`; `loadAppState()` migrates v1 payloads (adds `purchasedItems: []`, coerces `lastRead`/`completedAt`/`unlockedAt` to ISO strings) and returns `AppState | null`; corrupt JSON returns `null` (never throws).

- [ ] Step 1: `npm install -D vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom`
- [ ] Step 2: Add to `vite.config.ts`: `test: { environment: 'jsdom', globals: true, setupFiles: './src/test/setup.ts' }`; scripts: `"test": "vitest run"`, `"test:watch": "vitest"`, `"typecheck": "tsc --noEmit"`.
- [ ] Step 3: Write failing tests: round-trip save/load; corrupt JSON → null; v1 payload (Date-serialized strings, no purchasedItems) → migrated v2; `isAvailable()`.
- [ ] Step 4: Run `npm run test` — expect FAIL (migration not implemented).
- [ ] Step 5: Update types + implement migration. Run `npm run test` — PASS. `npm run build` — green (fix all `new Date()` producers to `new Date().toISOString()` in AppContext).
- [ ] Step 6: Commit `feat: storage v2 with migration, ISO date serialization, vitest setup`

### Task 3: Utils — levels + progression (TDD)

**Files:**
- Create: `src/utils/levels.ts`, `src/utils/progression.ts`, `src/utils/confetti.ts`
- Test: `src/utils/levels.test.ts`, `src/utils/progression.test.ts`

**Interfaces (produces):**

```ts
// levels.ts — tiers from config.json levels: Record<string,{title,pointsRequired}>
export function getLevelForPoints(points: number): { level: number; title: string; nextLevelPoints: number | null }

// progression.ts — pure function; maps achievement ids in seed-data to live stats
export interface ProgressStats { completedBooks: number; quizCount: number; perfectQuizzes: number; completedStories: number; points: number; streak: number; minutesRead: number }
export function computeAchievements(achievements: Achievement[], stats: ProgressStats): { updated: Achievement[]; newlyCompleted: Achievement[] }

// confetti.ts — DOM confetti burst; no-op under prefers-reduced-motion
export function fireConfetti(): void
```

- [ ] Step 1: Read `src/data/seed-data.json` achievements + `config.json` levels; write failing tests (level boundaries incl. top tier → `nextLevelPoints: null`; achievement progress updates + newly-completed detection is idempotent for already-completed items).
- [ ] Step 2: Run tests — FAIL. Implement. Run — PASS.
- [ ] Step 3: Commit `feat: level + achievement progression utils`

### Task 4: AppContext hardening + shared UI kit

**Files:**
- Modify: `src/contexts/AppContext.tsx`
- Create: `src/components/ui/Toast.tsx` (+`Toast.css`), `src/components/ui/Modal.tsx` (+`Modal.css`), `src/components/ui/ProgressBar.tsx` (+`ProgressBar.css`), `src/components/ui/ErrorBoundary.tsx` (+css)
- Modify: `src/App.tsx` (wrap in ErrorBoundary + ToastProvider)
- Test: `src/contexts/AppContext.test.tsx`

**Interfaces (produces):**

```ts
// AppContext adds to existing surface:
isReady: boolean                       // hydration complete
purchasedItems: string[]
purchaseItem(itemId: string, price: number): boolean
completeStory(storyId: string, points: number): void
addMinutesRead(minutes: number): void
// addPoints now derives level via getLevelForPoints
// persist effect gated: if (!isReady) return

// Toast.tsx
export function ToastProvider({ children }: { children: ReactNode }): JSX.Element
export function useToast(): { showToast: (message: string, type?: 'success' | 'error' | 'info' | 'achievement') => void }

// Modal.tsx — backdrop click + Escape close, scroll lock
export default function Modal(props: { isOpen: boolean; onClose: () => void; title?: string; children: ReactNode }): JSX.Element | null

// ProgressBar.tsx
export default function ProgressBar(props: { value: number; max: number; color?: string; label?: string }): JSX.Element
```

- [ ] Step 1: Failing test: render provider with pre-seeded localStorage; assert stored value is NOT overwritten with defaults before hydration (StrictMode double-mount simulation) and `isReady` flips true; `addPoints` crosses a level boundary per config tiers; `purchaseItem` fails without funds and persists on success.
- [ ] Step 2: Run — FAIL. Implement context changes. Run — PASS.
- [ ] Step 3: Build UI kit components + ErrorBoundary (kid-friendly fallback: Ollie 🦉, "Oops! Something went wrong", Reload button). Wire into `App.tsx`.
- [ ] Step 4: `npm run test && npm run build` — green. Commit `feat: hydration-safe context, shop/story actions, UI kit, error boundary`

### Task 5: Responsive navigation

**Files:**
- Modify: `src/components/navigation/Navigation.tsx`, `Navigation.css`, `src/App.tsx` (render nav via layout route), `index.html` (`viewport-fit=cover`), `src/styles/App.css` (bottom padding for tab bar)
- Create: `src/components/navigation/BottomNav.tsx` (+ css can live in Navigation.css)

**Interfaces:** Layout route component `AppLayout` renders `<Navigation />` + `<Outlet />` + `<BottomNav />`; routes nest under it (replaces the repeated `<><Navigation /><Screen /></>` pattern).

- [ ] Step 1: Convert `App.tsx` to nested routes with `AppLayout`.
- [ ] Step 2: Desktop (≥768px): top bar with all 6 destinations + points. Mobile: top bar = logo + points + avatar button → `/profile`; `BottomNav` = 5 tabs (Home, Library, Stories, Quiz, Rewards), fixed bottom, 56px + safe-area, active state, ≥44px targets, `aria-label`s.
- [ ] Step 3: Verify at 375px and 1280px in browser. Commit `feat: responsive navigation with mobile bottom tab bar`

### Task 6: Library screen

**Files:**
- Rewrite: `src/components/screens/LibraryScreen.tsx`, `LibraryScreen.css`
- Modify: `src/components/screens/HomeScreen.tsx` (Continue Reading shows real titles via `contentService.getBookById`)
- Test: `src/components/screens/LibraryScreen.test.tsx`

**Interfaces (consumes):** `contentService.getAllBooks/getGenres/searchBooks`, `useApp().bookProgress/updateBookProgress`, `Modal`, `ProgressBar`, `useToast`.

- [ ] Step 1: Failing tests: renders 20 books; search narrows; genre chip filters; opening a book and updating pages calls progress update.
- [ ] Step 2: Implement: search input + genre chips (All + `getGenres()`), responsive grid (auto-fill minmax 150px), gradient cover cards with title/author/rating/difficulty, progress ring/bar on started books. Detail modal: metadata + "My page" number input + slider (0..pages) → `updateBookProgress(bookId, pct)`; completion toast + confetti at 100%.
- [ ] Step 3: Tests PASS, build green, commit `feat: library screen with search, filters, progress tracking`

### Task 7: Quiz screen

**Files:**
- Rewrite: `src/components/screens/QuizScreen.tsx`, `QuizScreen.css`
- Test: `src/components/screens/QuizScreen.test.tsx`

**Interfaces (consumes):** `contentService.getAllQuizzes/getQuizById`, `useApp().quizResults/addQuizResult`, config points (`quizCorrectAnswer`, `quizCompletion`), `fireConfetti`, `useToast`.

**Flow state machine:** `list → active(questionIdx, selected, revealed) → results`. Points = correct × `quizCorrectAnswer` + (all answered ? `quizCompletion` : 0)… completion bonus awarded when quiz finished regardless of score. Best score per quiz shown on cards from history.

- [ ] Step 1: Failing tests: full happy path (select → submit reveals feedback + explanation → next → results show score and points; `addQuizResult` called once); wrong answer reveals correct option.
- [ ] Step 2: Implement with progress bar, big option buttons (letters A–D), correct/incorrect styling, explanation panel, results card with confetti + "Try another quiz".
- [ ] Step 3: Tests PASS, build green, commit `feat: quiz system with scoring, explanations, history`

### Task 8: Stories screen

**Files:**
- Rewrite: `src/components/screens/StoriesScreen.tssx → .tsx`, `StoriesScreen.css`
- Test: `src/components/screens/StoriesScreen.test.tsx`

**Interfaces (consumes):** `contentService.getAllStories/getStoryById`, `useApp().storyProgress/updateStoryProgress/completeStory/addPoints`, config `storyCompletion`.

**Flow:** list (resume badge if progress) → scene view: text, choice buttons (choice points → `addPoints` + toast) → `isEnding` scene: completion card (`completeStory(storyId, storyCompletion)` once — guard on existing `completedAt`), confetti, Read Again (resets via `updateStoryProgress(storyId, firstSceneId)` and clears local scene state).

- [ ] Step 1: Failing tests: navigate scenes via choices; ending triggers completion exactly once; resume starts at saved scene.
- [ ] Step 2: Implement. Tests PASS, build green, commit `feat: branching interactive stories with resume and completion rewards`

### Task 9: Rewards screen

**Files:**
- Rewrite: `src/components/screens/RewardsScreen.tsx`, `RewardsScreen.css`
- Test: `src/components/screens/RewardsScreen.test.tsx`

**Interfaces (consumes):** `useApp().achievements/purchasedItems/purchaseItem/user`, `computeAchievements` output already reflected in context achievements, `contentService.getAllBadges/getAllShopItems/getLeaderboard`.

**Sections (tab strip on mobile):** Achievements (ProgressBar each, reward points labeled), Badges (unlocked = achievements completed mapping + seed unlocks; locked grayscale), Shop (cards with price; buy button disabled when unaffordable or owned; purchase → toast + confetti), Leaderboard (seed entries + user row inserted by points, highlighted).

- [ ] Step 1: Failing tests: purchase deducts points and marks owned; insufficient points shows error toast and no deduction; leaderboard contains user row.
- [ ] Step 2: Implement. Tests PASS, build green, commit `feat: rewards hub with achievements, badges, shop, leaderboard`

### Task 10: Profile screen + achievement wiring

**Files:**
- Rewrite: `src/components/screens/ProfileScreen.tsx`, `ProfileScreen.css`
- Modify: `src/contexts/AppContext.tsx` (run `computeAchievements` after book/quiz/story completions; toast + confetti on newly completed)
- Test: `src/components/screens/ProfileScreen.test.tsx`

**Details:** avatar emoji grid (12 options incl. purchased-avatar gating NOT included — YAGNI), name edit (input + save, 20-char max), stats (level title from `getLevelForPoints`, points to next level ProgressBar, books/quizzes/stories/minutes), daily goal stepper (5–120 min), Reset via confirmation `Modal` → `resetApp()`.

- [ ] Step 1: Failing tests: name save updates greeting data; goal stepper bounds; reset requires confirm.
- [ ] Step 2: Implement + wire progression checks into context actions.
- [ ] Step 3: Tests PASS, build green, commit `feat: profile management and live achievement unlocks`

### Task 11: PWA

**Files:**
- Modify: `vite.config.ts` (VitePWA plugin), `index.html` (theme-color, apple meta, manifest handled by plugin)
- Create: `public/pwa-192.png`, `public/pwa-512.png`, `public/pwa-maskable-512.png`, `public/apple-touch-icon.png` (generated by script), `scripts/generate-icons.mjs` or `.py`

**Config:** `VitePWA({ registerType: 'autoUpdate', includeAssets: ['book-icon.svg', 'apple-touch-icon.png'], manifest: { name: 'Reading Adventure', short_name: 'Reading', description: 'A gamified reading adventure for kids 6-12', theme_color: '#6366f1', background_color: '#f8fafc', display: 'standalone', icons: [192, 512, maskable 512] } })`

- [ ] Step 1: `npm install -D vite-plugin-pwa`; generate icons; configure.
- [ ] Step 2: `npm run build` → verify `dist/manifest.webmanifest` + `sw.js` emitted; `npm run preview` → verify installability basics (manifest + SW registered).
- [ ] Step 3: Commit `feat: installable offline-capable PWA`

### Task 12: CI, README, final verification

**Files:**
- Create: `.github/workflows/ci.yml` (push/PR: `npm ci`, lint, typecheck, test, build; Node 22)
- Modify: `README.md` (status, features, PWA install, deploy notes)

- [ ] Step 1: Write workflow + README updates.
- [ ] Step 2: Full gate locally: `npm run lint && npm run typecheck && npm run test && npm run build`.
- [ ] Step 3: End-to-end browser verification at 375px and 1280px: welcome → home → read a book to 100% → take a quiz → play a story to an ending → buy a shop item → change avatar/name → reload (persistence) → offline reload (PWA).
- [ ] Step 4: Commit `chore: CI workflow and README refresh`; final commit of any fixes.

## Self-Review Notes

- Spec coverage: all spec sections map to tasks 1–12 (hardening→2/4, screens→6–10, nav→5, PWA→11, tests/CI→2+per-task+12, hygiene/docs→1/12). EmptyState component folded into screens that need it rather than built speculatively (YAGNI).
- Type/name consistency verified: `purchaseItem`, `completeStory`, `isReady`, `getLevelForPoints`, `computeAchievements`, ISO-string date fields used consistently across tasks.
- Placeholder scan: UI-internal steps are intentionally compact since author == executor in-session; all cross-task contracts carry exact signatures.
