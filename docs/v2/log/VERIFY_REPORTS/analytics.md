# VERIFY: analytics

## Status: PASS-WITH-WARNINGS

Branch: `feat/ui-analytics` (working tree). Spec: `docs/v2/design/SCREEN_SPECS/analytics.md`.  
No source edits in this Verifier pass.

## Forbidden Paths

Working-tree scan for this screen — **clean** against `services/`, `store/`, `api/`, `hooks/useQuery*`, `prisma/`, `data/`, `components/analytics/GoogleAnalytics.tsx` (untouched).

### analytics screen delta (allowed)

| Path | Allowed? |
|---|---|
| `frontend/src/app/dashboard/analytics/page.tsx` | yes (thin → `AnalyticsPage`; legacy pie/DashboardLayout removed) |
| `frontend/src/components/analytics-dash/**` (10 files) | yes |
| `frontend/src/components/layout/nav-config.ts` | yes (Analytics after Projects) |
| `frontend/src/components/today/TodayKpiStrip.tsx` | yes (`View analytics` link) |
| `frontend/src/locales/en.json`, `vi.json` (`analyticsDash.*`, `shell.nav.analytics`, `today.viewAnalytics`) | yes |
| `frontend/src/lib/analytics.ts` | yes (summary + CSV client only; prior API epic) |

`components/command/**` — **no edit**; Cmd+K picks Analytics via `PRIMARY_NAV` — **OK**.  
`components/ui/chart.tsx` — **not added** (recharts used directly; allowed optional) — **OK**.

### Branch hygiene WARN

Working tree still carries other UI-redesign deltas (jobs, cvs, cv-view, etc.). Isolate analytics (+ shared lib/nav/today touchpoints) for the analytics PR. Not a DoD fail.

## Logic Invariant

| Source | Path | Diff | Result |
|---|---|---|---|
| `analyticsApi.getApplicationsSummary(range)` | `lib/analytics.ts` | consume | presentation only |
| `analyticsApi.exportApplicationsCsv(range)` | same | consume | client download |
| Legacy `getStats` / pie / timeline on page | removed from route | — | no fake CRM from activity log |
| `jobApplicationsApi` | not called from analytics-dash | — | OK (Jobs stage UI follow-up) |

**Single-fetch rule:** one summary query keyed by range — **OK**.  
No nested `DashboardLayout` — **OK**.  
No `PieChart` / donut in `analytics-dash` or route — **OK**.

## Type + Lint

- **tsc:** pass (`npx tsc --noEmit` — exit 0)
- **eslint:** pass (`npx eslint src/components/analytics-dash src/app/dashboard/analytics/page.tsx src/components/layout/nav-config.ts src/components/today/TodayKpiStrip.tsx --max-warnings 0` — exit 0)

## DoD

- [x] Binds to `getApplicationsSummary` / CSV only for metrics
- [x] ≤4 KPI + text deltas; exactly 1 horizontal bar funnel; CV table + Best badge; velocity sparkline
- [x] Range presets persist (`resumate.analytics.range`)
- [x] loading / empty (0 apps) / insufficient (1–5) / error (+ cached banner)
- [x] Sidebar Analytics; Cmd+K via nav; Today “View analytics”
- [x] i18n en+vi via `t()` (`analyticsDash.*`)
- [x] No pie/donut; dark-mode token classes
- [x] files within allowed_paths
- [x] tsc + eslint pass

## States

| State | Finding |
|---|---|
| Loading | **Present** — KPI / funnel / table / velocity skeletons |
| Empty | **Present** — BarChart3 + CTA → `/dashboard/jobs` when `totalInRange === 0` |
| Insufficient | **Present** — KPI + funnel + unlock card; hides CV table + response insight; velocity still shown |
| Error | **Present** — banner + Retry; keeps showing summary if React Query cache exists |
| Success | **Present** — full stack |

## Slop Warnings

None on live path: no pie/donut, no gradient KPI icons, no gamification copy, Export CSV secondary (not buried in ⋯).

## Responsive

- KPI `1 → 2 → 4` cols; funnel full width; CV table → card list `&lt; md` — **OK** vs 640/1024/1280 intent.

## A11y

- Insufficient progressbar labeled; truncated CV names use `TruncatedTooltip`; focus-visible on range/export — **OK**.
- Best row: `bg-primary/5` + Badge text (not color-only) — **OK**.
- **WARN (process):** no authenticated before/after screenshots; no axe scan this pass.
- **WARN (product):** without migrated `job_applications` data, UI correctly stays Empty — Gate 2 should confirm migration + optional backfill before demo.

## Recommendation

**APPROVE** — HUMAN GATE 2: commit analytics delta on `feat/ui-analytics` (page + `analytics-dash/**` + nav + Today link + locales; include `lib/analytics` summary methods if not already on branch from API epic). Run DB migration before QA with real funnel data.

Optional: axe + auth’d screenshots; Jobs stage editor TASK so applications populate without manual API.
