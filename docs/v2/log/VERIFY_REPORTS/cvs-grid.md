# VERIFY: cvs-grid

## Status: PASS-WITH-WARNINGS

Branch: `feat/ui-cvs` (working tree; screen source not yet committed). Spec: `docs/v2/design/SCREEN_SPECS/cvs-grid.md`.  
No source edits in this Verifier pass.

## Forbidden Paths

Working-tree scan — **clean** for forbidden dirs (`services/`, `store/`, `api/`, `hooks/useQuery*`, `prisma/`, `data/`).  
`frontend/src/hooks/useCvs.ts` / `useCVActions.ts` / `lib/cv.ts` — **unchanged** (consume only).

### cvs-grid screen delta (allowed)

| Path | Allowed? |
|---|---|
| `frontend/src/app/dashboard/cv/page.tsx` | yes |
| `frontend/src/components/cvs/**` (8 files) | yes |
| `frontend/src/locales/en.json`, `vi.json` (`cvs.*`) | yes |

Imports of `CVUpload`, `RenameCvModal`, `useCvsPaginated`, `useCVActions`, `cvApi` — **import only**, no edits under `components/cv/**` or hooks — **OK**.

### Branch hygiene WARN

Same working tree still carries prior-screen uncommitted deltas (today, jobs, shell i18n, Button Slot). Not a cvs DoD fail — Gate 2 merge should isolate `cvs` allowed_paths (or commit/split per screen).

## Logic Invariant

| Source | Path | Diff | Result |
|---|---|---|---|
| `useCvsPaginated({ page, limit: 12, search, sortBy, sortOrder })` | `hooks/useCvs.ts` | none | unchanged |
| `useCVActions` delete/duplicate/export | `hooks/useCVActions.ts` | none | unchanged |
| `cvApi.updateCv` (rename) | `lib/cv.ts` | none | unchanged |
| Thumb / usage / views | `components/cvs/cvs-derive.ts` | new presentation-only | no API |

Hooks/contracts checked: **3**. Unchanged: **3**. Changed: **none**.

**Single-fetch rule:** one `useCvsPaginated` in `CvsPage`. Legacy `CvManager` / `CVCard` not mounted — **OK**. Infinite mode dropped from chrome — **OK**.

## Type + Lint

- **tsc:** pass (`npm run type-check` — exit 0)
- **eslint:** pass (`npx eslint src/components/cvs src/app/dashboard/cv/page.tsx` — exit 0)

## DoD

- [x] Card grid at `/dashboard/cv` — `grid-cols-1` / `lg:grid-cols-2` / `xl:grid-cols-3` gap-6
- [x] Preview thumb — initials via `cvThumbInitials` (no thumb API)
- [x] Version badge — `v{{version}}`
- [x] Usage count — `cvUsage` (tailored children else exportHistory)
- [x] Empty state + Upload CTA (`CvsEmpty`)
- [x] loading (6 card skeletons) + error banner + Retry + filter-empty
- [x] Primary Upload (toolbar) + card Open visible; secondary in ⋯
- [x] i18n `cvs.*` en+vi via `t()`
- [x] responsive `sm` / `lg` / `xl` on grid
- [x] dark mode token classes
- [x] cvs screen files within allowed_paths
- [x] tsc + eslint pass

## States

| State | Finding |
|---|---|
| Loading | **Present** — 6 card skeletons; toolbar remains |
| Empty | **Present** — no CVs (no search/view) → `CvsEmpty` + Upload |
| Filter empty | **Present** — "No CVs match." + Clear filters |
| Error | **Present** — "Couldn't load CVs." + Retry |
| Success | **Present** — grid + pagination when `totalPages > 1` |

## Slop Warnings

None in `components/cvs/**` (no gradient/glow/4-KPI; no `CvManager` yellow empty).

## Responsive

- Grid: 1 → 2 → 3 at `lg` / `xl`; toolbar `sm:` / `lg:` flex — **OK** vs 640/1024/1280 intent.
- Spec also lists `sm:1` explicitly; loading grid repeats `sm:grid-cols-1` (redundant, non-blocking).

## A11y

- Upload/Open text buttons; ⋯ `aria-label`; view tabs `role="tablist"`; skeletons `aria-busy` — **OK**.
- Status Original/Tailored is text badge (not color-only) — **OK**.
- **WARN (process):** no authenticated before/after screenshots; no axe scan this pass.

## Recommendation

**APPROVE** — HUMAN GATE 2: commit **cvs-grid** delta on `feat/ui-cvs` (prefer without bundling today/jobs/shell leftovers), review, merge.

Optional: confirm list payload includes `tailoredCvs`/`exportHistory` in real API responses so usage isn’t always `0 exports`; auth’d screenshot + axe.
