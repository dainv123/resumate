# VERIFY: today-dashboard

## Status: PASS-WITH-WARNINGS

Branch: `feat/ui-today-dashboard` (working tree; screen source not yet committed). Spec: `docs/v2/design/SCREEN_SPECS/today-dashboard.md`.  
No source edits in this Verifier pass.

## Forbidden Paths

Working-tree + untracked screen delta — **clean** for forbidden dirs (`services/`, `store/`, `api/`, `hooks/useQuery*`, `prisma/`, `data/`).

Screen source delta (vs HEAD):

| Path | Allowed? |
|---|---|
| `frontend/src/app/dashboard/page.tsx` | yes (`allowed_paths`) |
| `frontend/src/components/today/**` (7 files) | yes |
| `docs/v2/design/SCREEN_SPECS/today-dashboard.md` | docs/v2 (plan/design) |
| `docs/v2/plan/TASKS.md`, `docs/v2/log/DECISIONS.md` | docs/v2 |

No edits under `frontend/src/hooks/**`, `lib/api*`, `services/`, `store/`, `prisma/`.

## Logic Invariant

| Source | Path | Diff in screen delta | Result |
|---|---|---|---|
| `useCvsPaginated({ limit: 50, sortBy: "updatedAt", sortOrder: "DESC" })` | `frontend/src/hooks/useCvs.ts` | none (consumed only) | unchanged |
| `useQuery({ queryKey: ["projects"], queryFn: projectsApi.getUserProjects })` | `@tanstack/react-query` + `frontend/src/lib/projects.ts` | none | unchanged |
| CV / Project shapes | `lib/cv.ts` / `lib/projects.ts` | none | unchanged |
| Derive helpers | `components/today/today-derive.ts` | new (presentation-only) | no API |

Hooks/contracts checked: **3**. Unchanged: **3**. Changed: **none**.

**Single-fetch rule:** one CV paginated query + one projects query in `TodayPage` only. `RecentCvsSection` / `OnboardingTour` removed from `app/dashboard/page.tsx` — **OK**.

## Type + Lint

- **tsc:** pass (`npm run type-check` — exit 0)
- **eslint:** pass (`npx eslint src/components/today/ src/app/dashboard/page.tsx` — exit 0)

## DoD

- [x] Hero next-action card with one primary CTA driven by derive rules (`TodayHero` + `deriveNextAction` priority: no CVs → no projects → no tailored → continue)
- [x] Exactly 3-KPI strip (CVs, Projects, Tailored) — `TodayKpiStrip` / `ITEMS.length === 3`; no Success Rate card
- [x] Today timeline from CV+project activity (local today window, max 8) — `deriveTimeline` + `TodayTimeline`
- [x] Applied-this-week list (tailored + last 7d) with empty CTA — `deriveAppliedThisWeek` + `AppliedThisWeek`
- [x] Single CV + projects fetch at page level (no `RecentCvsSection`)
- [x] loading / empty / error states present (per matrix)
- [x] responsive: stack → `xl:grid-cols-[2fr_1fr]`; KPIs `sm:grid-cols-3`; hero `sm:flex-row` (see Responsive WARN for `lg:`)
- [x] dark mode via token classes (`bg-card`, `border-border`, `text-muted-foreground`, etc.)
- [x] no file outside allowed_paths in screen source delta
- [x] tsc + eslint pass

## States

| State | Finding |
|---|---|
| Loading | **Present** — `TodaySkeleton`: hero block, 3 KPI skeletons, 5 timeline + 3 applied-week row skeletons; `aria-busy` / `aria-label="Loading Today"` |
| Empty | **Present** — when `cvs.length === 0 && projects.length === 0`: `TodayEmpty` ("Get started" / "Upload a CV to begin." / Upload CV). Section empties: timeline "Nothing scheduled for today."; applied week empty + Job Tailor CTA |
| Error | **Present** — banner "Couldn't load Today." + **Retry** (`refetchCvs` / `refetchProjects` when respective `isError`) |
| Success | **Present** — Hero + KPI strip + Timeline (main) + Applied this week (rail at `xl`) |

## Slop Warnings

None in `components/today/**` / new `page.tsx` (`gradient`, `glow-`, 4-KPI grid, welcome cheer copy, charts, multi-CTA promo walls removed with old dashboard).

## Responsive

- `sm:` (hero row, KPI strip, skeleton) + `xl:` (2fr/1fr main/rail) — matches Blueprint stack → split at xl.
- **WARN:** no explicit `lg:` (1024) utilities; at 1024 layout stays stacked until 1280 — intentional per SCREEN_SPEC "stack → split at xl", but DoD enumerates 640/1024/1280.

## A11y

- Timeline / applied rows: `focus-visible:ring-2 focus-visible:ring-ring` — **OK**.
- Empty icon `aria-hidden`; loading `aria-busy` — **OK**.
- Hero / empty primary actions are text buttons (not icon-only) — **OK**.
- **WARN (process):** no authenticated before/after screenshots of Today UI; live hit `http://localhost:5000/dashboard` redirects to `/auth/login`. No axe scan this pass (`verifier.mdc` extras; same process WARN as foundation / command-palette).

## Minor notes (non-blocking)

- Spec text: Retry "calling both refetches"; implementation refetches only queries that are in error — sufficient for recovery.
- Uncommitted screen files on `feat/ui-today-dashboard` — Gate 2 human should review after commit.

## Recommendation

**APPROVE** — HUMAN GATE 2: commit screen delta on `feat/ui-today-dashboard`, review, then merge (onto / after foundation + command-palette lineage as needed).

Optional follow-ups: auth’d screenshot + axe on empty/success; optionally `Retry` always calls both `refetch`s.
