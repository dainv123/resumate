# Screen Spec: analytics

## Goal
Answer 3 strategic questions in ≤30s (data from **JobApplication CRM API**):

1. Am I applying effectively? → response rate (+ delta)
2. Which CV version works best? → per-CV response rate table
3. Where do I get stuck? → funnel Applied → Screening → Interview → Offer

**Route:** `/dashboard/analytics` via `components/analytics-dash/**` + thin page wire-in. Drop nested `DashboardLayout`.

**Blocked until:** `job-applications-api` DoD green (`GET /analytics/applications/summary`).

## Entry points
- Sidebar: Analytics (after Projects, before Settings)
- Command palette: “Open analytics”
- Today: “View analytics” from KPI strip

## API contract (READ-ONLY for Builder UI)

| Call | Path | Used for |
|---|---|---|
| Summary | `analyticsApi.getApplicationsSummary(range)` → `GET /analytics/applications/summary?range=` | All sections |
| CSV | `analyticsApi.exportApplicationsCsv(range)` → `GET /analytics/applications/export.csv?range=` | Export button |
| CRUD (Jobs UI later) | `jobApplicationsApi.*` → `/job-applications` | Stage editor follow-up — **not** required for Analytics page v1 if empty/CTA only |

**Range ids:** `30` \| `90` \| `180` \| `365` \| `all`. Persist `resumate.analytics.range`.

**Summary fields:** `kpis` (applicationsSent, responseRate, interviewRate, offerRate + `deltaPct`), `funnel[]`, `cvPerformance[]` (+ `isBest`), `responseTime`, `velocity`, `meta.totalInRange`, `meta.insufficient` (true when 1–5 apps).

Do **not** invent Offer % from tailor activity. Do **not** change `lib/analytics` response shapes beyond consuming the new methods.

## shadcn / libs
- Popover (range), Card (KPI), Badge (Best), Table / card-list &lt; md
- Recharts (already installed): **one** horizontal funnel bar + **one** velocity sparkline
- Skeleton, Button, Separator, Sonner
- Optional `components/ui/chart.tsx` — no new npm packages
- No donut / pie; no Calendar custom range (presets only)

## Layout (top → bottom)
1. Header — range popover + Export CSV (secondary)
2. KPI strip — max 4: Applications sent · Response rate · Interview rate · Offer rate (each + text delta `↑ n% vs previous period`)
3. Funnel — full width horizontal bars: Applied → Screening → Interview → Offer (+ closed optional); count + conversion to next
4. CV Performance table — CV · Applications · Responses · Response rate; Best row `bg-primary/5` + Badge
5. Response time — avg days + insight only when `insightKey` / N≥5 (i18n; **no** fake company-size claim)
6. Velocity — avg applications/week + 8-week sparkline

## States
| State | Behavior |
|---|---|
| Loading | 4 KPI skeletons; funnel skeleton; 3 table rows |
| Empty (`totalInRange === 0`) | Chart-bar 48px; title/body clarifying apps ≠ Job Tailor/projects/prep; CTA Open Jobs → `/dashboard/jobs` |
| Insufficient (`meta.insufficient`) | Show KPI + funnel; hide CV table + response time; unlock card `n / 5` |
| Error | Banner + Retry; keep cached summary if React Query has data |
| Success | All sections |

## Copy (en → `analyticsDash.*`)
- Title: Analytics
- Export CSV
- Ranges: Last 30 days · Last 90 days · 6 months · 1 year · All time
- KPI labels: Applications sent · Response rate · Interview rate · Offer rate
- Delta: `↑ {n}% vs previous period` / `↓ …` / `—`
- Funnel heading: Application funnel
- Stages: Applied · Screening · Interview · Offer · Closed
- CV table: CV · Applications · Responses · Response rate · Best
- Response: `Average time to first response: {n} days`
- Velocity: `{n} applications/week on average`
- Empty: No tracked applications yet. / This page measures application outcomes (applied → offer), not Job Tailor activity, projects, or interview prep. / Open Jobs
- Insufficient: Apply to 5+ jobs to unlock CV performance and response insights. / `{n} / 5`
- Error: Couldn't load analytics. / Retry

No exclamation, emoji, “you're doing great”, “insights” marketing tone.

## Component tree
```
app/dashboard/analytics/page.tsx
components/analytics-dash/
├── AnalyticsPage.tsx
├── AnalyticsToolbar.tsx
├── AnalyticsKpiStrip.tsx
├── AnalyticsFunnel.tsx
├── AnalyticsCvTable.tsx
├── AnalyticsInsight.tsx
├── AnalyticsVelocity.tsx
├── AnalyticsEmpty.tsx
├── AnalyticsInsufficient.tsx
└── analytics-derive.ts   ← range persist, format delta; no fetch
```

## DoD
- [ ] Binds to `getApplicationsSummary` / CSV only for metrics
- [ ] ≤4 KPI + deltas; 1 funnel bar; CV table + Best; velocity sparkline
- [ ] Range persist; loading / empty / insufficient / error
- [ ] Nav + Cmd+K (+ Today link); i18n en+vi; dark mode; typecheck + lint
- [ ] No pie/donut; no fake CRM rates from activity log

## Follow-up (separate TASK)
Jobs list/workspace: create/update `JobApplication` + stage PATCH so funnel fills with real outcomes. Optional backfill script for tailored CVs as `applied`.
