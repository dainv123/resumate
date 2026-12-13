# VERIFY: interview-prep

## Status: PASS-WITH-WARNINGS

Branch target: `feat/ui-interview-prep` (TASKS). Current checkout: `feat/ui-analysis` with uncommitted multi-screen working tree. Spec: `docs/v2/design/SCREEN_SPECS/interview-prep.md`.  
No source edits in this Verifier pass.

## Forbidden Paths

Working-tree scan for classic forbidden patterns — **clean**: no hits under `services/`, `store/`, `api/`, `hooks/useQuery*`, `prisma/`, `data/`, or legacy `docs/` outside `docs/v2/`.

`frontend/src/lib/interview-prep.ts` — **unchanged** vs `main` (`git diff` empty) — **OK** (TASKS forbidden).

### interview-prep screen delta (allowed)

| Path | Allowed? |
|---|---|
| `frontend/src/app/dashboard/interview-prep/**` | yes |
| `frontend/src/components/interview-prep/**` | yes |
| `frontend/src/components/command/**` | yes (Cmd+K create prep + PRIMARY_NAV jump) |
| `frontend/src/components/layout/Topbar.tsx` | yes (breadcrumb) |
| `frontend/src/locales/en.json`, `vi.json` | yes (`interviewPrep.*`, shell breadcrumb keys) |
| `frontend/src/lib/interview-prep-utils.ts` | yes (pure tab/progress helpers) |
| `frontend/src/lib/interview-prep-onboarding.ts` | yes (no WT delta required) |

### Outside TASKS.allowed_paths (shell)

| Path | Note |
|---|---|
| `frontend/src/components/layout/nav-config.ts` | PRIMARY_NAV includes Interview Prep — required by DoD; not listed in this task’s `allowed_paths` (shell/foundation ownership). **WARN** only — present and correct. |

### Branch hygiene WARN

Same working tree still carries other UI-redesign + backend deltas (jobs, cvs, analytics, `lib/cv.ts`, etc.). Isolate interview-prep allowed_paths (+ shared Topbar/command/locales) onto `feat/ui-interview-prep` for Gate 2 merge. Not a screen DoD fail.

## Logic Invariant

Hooks / API call sites from spec Data sources — signatures and query keys unchanged from prior prep usage; `lib/interview-prep.ts` binary-identical to main.

| Source | Path | Call site | Result |
|---|---|---|---|
| `interviewPrepApi.listPlans` | `lib/interview-prep.ts` | `PrepListPage` `["interview-prep"]` | unchanged contract |
| `interviewPrepApi.getPlan` | same | `[id]/page` `["interview-prep", planId]` | unchanged |
| `createPlan` / `deletePlan` | same | `PrepListPage` mutations | unchanged |
| `updateTask` / `updateStarStory` / `regenerateStarStory` | same | detail page | unchanged |
| `submitMockAnswer` | same | detail → QuestionBankPanel | unchanged |
| `updateCompanyResearchSection` | same | detail | unchanged |
| `exportCheatSheetPdf` | same | detail hero | unchanged |
| `submitSurvey` | same | `PostInterviewSurveyModal` | unchanged |
| `resolveJd` | same | wizard / JdPasteBar | unchanged |
| `cvApi.getUserCvs` | `lib/cv.ts` | `PrepListPage` `["cvs"]` | consume only |
| `cvApi.listJobDescriptions` / `createJobDescription` | `lib/cv.ts` | `CreatePrepForm` | consume only (new UI surface; API not invented here) |
| `parsePrepTab` / progress helpers | `lib/interview-prep-utils.ts` | detail + hero | pure UI helpers |

**hooks checked: 12 · unchanged contracts: 12 · changed: none** (presentation move list page → `PrepListPage` only).

`lib/cv.ts` is modified elsewhere in the WT (Job Tailor / JD APIs) — **not** attributed to interview-prep; prep does not edit that file.

## Type + Lint

- **tsc:** pass (`npx tsc --noEmit` — exit 0)
- **eslint:** pass (`npx eslint` on interview-prep app/components + Topbar + utils/onboarding — `--max-warnings 0` — exit 0)

## DoD

- [x] List chrome at `/dashboard/interview-prep` + detail at `/dashboard/interview-prep/[id]` without nested `DashboardLayout`
- [x] Create plan **Drawer** (`PrepCreateDrawer`); delete **Dialog** (`PrepDeleteDialog`); primary **New plan** / **Start practice session** above fold
- [x] Sticky section tabs (`PrepSectionNav`) with `?tab=` sync; one active panel
- [x] Panels tokenized (hero, focus, readiness, gaps, process, research, questions, STAR, defense, timeline) — no remaining hex/gradient in `components/interview-prep`
- [x] PRIMARY_NAV Interview Prep + Cmd+K (`commandPalette.create.newPrep` + nav map) + Topbar breadcrumb
- [x] loading / empty / error states present
- [x] responsive cues (`sm:`/`md:`/`lg:`) — hero `lg:flex-row`; research `lg:grid-cols-2` (~24 breakpoint utilities in area)
- [x] dark mode via token classes (`bg-card`, `border-border`, `text-foreground`, …)
- [x] i18n en + vi via `t()` — `interviewPrep.*` key parity 187/187
- [x] `lib/interview-prep.ts` unchanged; screen source under allowed_paths (+ known shell nav WARN)
- [x] tsc + eslint pass

## States

| State | Finding |
|---|---|
| Loading (list) | **Present** — sticky toolbar + 3× card `Skeleton` (`aria-busy`) |
| Loading (detail) | **Present** — `PrepDetailSkeleton` (back + hero + tabs + panels) |
| Empty (list) | **Present** — `PrepListEmpty` + New plan CTA; no-CV banner → `/dashboard/cv` |
| Error (list/detail) | **Present** — destructive border banner + Retry (`refetch`) |
| Success | **Present** — plan cards / hero + single tab panel |

## Slop Warnings

- No `gradient` / `glow-` / colored glow shadows in `components/interview-prep` — **clean**.
- Locale leftovers still contain promotional punctuation (not all still mounted):
  - `interviewPrep.readiness.ready` — "You're ready for the interview!"
  - `interviewPrep.readinessGate.passed` — "…interview-ready!"
  - **Live:** `interviewPrep.today.noTasks` — "…great work!" (used in `TodayFocusPanel`) — **WARN**
- No "Welcome back" on this screen.

## Responsive

- Hero stacks → `lg:flex-row`; overview research grid `grid-cols-1 lg:grid-cols-2`; toolbar `sm:flex-row` — **OK** vs 640/1024/1280 intent (≥3 responsive rules in main sections).

## A11y

- Section nav: `role="tablist"` / `aria-selected` / `aria-controls`; icon-only ⋯ has `aria-label`; timeline toggle buttons labeled — **OK**.
- Token status badges + numeric readiness (not color-only) — **OK**.
- **WARN:** some mock-modal native `<button>`s in `QuestionBankPanel` lack explicit `focus-visible:` (rely on browser default).
- **WARN (process):** no authenticated before/after screenshots; no axe scan this pass (same as sibling VERIFY reports).

## Recommendation

**APPROVE** — HUMAN GATE 2: review branch, then merge.

Isolate `feat/ui-interview-prep` to allowed_paths (+ Topbar/command/locales; confirm PRIMARY_NAV entry lands via shell or a one-line nav-config include). Optional follow-ups: tone-edit `interviewPrep.today.noTasks`; axe + screenshots on list create + detail practice.
