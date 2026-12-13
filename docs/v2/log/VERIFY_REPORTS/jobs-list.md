# VERIFY: jobs-list

## Status: PASS-WITH-WARNINGS

Branch: `feat/ui-jobs-list` (working tree; screen source not yet committed). Spec: `docs/v2/design/SCREEN_SPECS/jobs-list.md`.  
No source edits in this Verifier pass.

## Forbidden Paths

Working-tree scan — **clean** for forbidden dirs (`services/`, `store/`, `api/`, `hooks/useQuery*`, `prisma/`, `data/`).  
`frontend/src/hooks/useCvs.ts` / `lib/cv.ts` / `lib/api*` — **unchanged**.

### Jobs screen delta (allowed)

| Path | Allowed? |
|---|---|
| `frontend/src/app/dashboard/jobs/page.tsx` | yes |
| `frontend/src/components/jobs/**` (11 files) | yes |
| `frontend/src/components/layout/nav-config.ts` (Jobs href → `/dashboard/jobs`) | yes |
| `frontend/src/locales/en.json`, `vi.json` (`jobs.*`) | yes |
| `components/ui/table.tsx` | unused (HTML table in `JobsTable`) — OK |

### Branch hygiene WARN

Same working tree also carries **out-of-scope** uncommitted deltas from prior screens (today-dashboard, shell i18n, `Button` Slot fix, command palette). Those are **not** jobs-list DoD failures, but Gate 2 merge should either (a) commit/split per screen branch, or (b) ensure only jobs allowed_paths land in the jobs PR.

## Logic Invariant

| Source | Path | Diff | Result |
|---|---|---|---|
| `useCvsPaginated({ limit: 100, … })` | `hooks/useCvs.ts` | none (consume) | unchanged |
| `useQuery(["job-tailor-analyses"], cvApi.getUserAnalyses)` | `lib/cv.ts` | none | unchanged |
| `useQuery(["job-tailor-cover-letters"], cvApi.getUserCoverLetters)` | `lib/cv.ts` | none | unchanged |
| Row merge / views / filters | `components/jobs/jobs-derive.ts` | new presentation-only | no API |

Hooks/contracts checked: **3**. Unchanged: **3**. Changed: **none**.

**Single-fetch rule:** three queries only in `JobsPage`. `JobTailorHistory` not mounted — **OK**.

## Type + Lint

- **tsc:** pass (`npm run type-check` — exit 0)
- **eslint:** pass (`npx eslint src/components/jobs src/app/dashboard/jobs/page.tsx src/components/layout/nav-config.ts` — exit 0)

## DoD

- [x] First-class route `/dashboard/jobs` + nav `href` retarget (`nav-config.ts`)
- [x] Data table of derived tailor / analyze / cover-letter rows (`mergeJobsRows` + `JobsTable`)
- [x] Saved views All / Tailored / Analyzed / Cover letters + `localStorage` `resumate.jobs.view`
- [x] Filter popover (search + action checkboxes + clear)
- [x] Quick-add dialog → `/dashboard/job-tailor` (`JobsAddDialog`)
- [x] Bulk select + Copy links + Clear (`JobsBulkBar`)
- [x] loading / empty / error / filter-empty present
- [x] Primary row action **Open in Job Tailor** visible; secondary in ⋯
- [x] i18n `jobs.*` en+vi via `t()`
- [x] dark mode token classes (`border-border`, `bg-background`, `text-muted-foreground`, …)
- [x] jobs screen files within allowed_paths
- [x] tsc + eslint pass
- [~] responsive 640 / 1024 / 1280 — see Responsive WARN

## States

| State | Finding |
|---|---|
| Loading | **Present** — toolbar + 7 row skeletons (`JobsTable` `aria-busy`) |
| Empty | **Present** — `JobsEmpty` when `rows.length === 0`; filter-empty copy + Clear when filters hide all |
| Error | **Present** — "Couldn't load jobs." + Retry (refetch failed queries) |
| Success | **Present** — table + views + filter + bulk bar when selection &gt; 0 |

## Slop Warnings

None in `components/jobs/**` (no gradient / glow / 4-KPI / cheer copy).

## Responsive

- `sm:` on toolbar row; table `min-w-[720px]` + `overflow-x-auto`; sticky toolbar/bulk.
- **WARN:** almost no `md:` / `lg:` / `xl:` utilities in jobs module (DoD cites 640/1024/1280). Behavior relies on horizontal scroll + stack — acceptable for table screens but thin vs checklist wording.

## A11y

- Native checkboxes with `aria-label`; view tabs `role="tablist"` / `aria-selected`; row ⋯ `aria-label`; `focus-visible:ring` on controls — **OK**.
- **WARN (process):** no authenticated before/after screenshots; no axe scan (`http://localhost:5000/dashboard/jobs` returns 200 but auth gate expected). Same process WARN as prior screens.

## Recommendation

**APPROVE** — HUMAN GATE 2: commit **jobs-list** delta on `feat/ui-jobs-list` (ideally without bundling today/shell leftovers), review, merge.

Optional follow-ups: auth’d screenshot + axe; add `lg:`/`xl:` column visibility tweaks; split carryover commits onto their own branches before merge.
