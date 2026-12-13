# Screen Spec: today-dashboard

## Goal
Within 30 seconds a signed-in user sees one clear next action, three status KPIs, what happened today, and what they “applied” this week — then taps the hero CTA to continue work.

## shadcn components used
- card
- button
- skeleton
- badge
- separator
- (optional) alert pattern via bordered div + button — no new deps

## Layout tree (ASCII)
```
Desktop (>= xl) — Blueprint: 2fr / 1fr
+------------------------------------------------------------------+
| [Error banner + Retry]  (if any query failed)                    |
+------------------------------------------------------------------+
| Hero next-action (full width)                                    |
|  title · body · [Primary CTA]                    optional meta   |
+----------------------------------------+-------------------------+
| Main (2fr)                             | Rail (1fr)              |
|  KPI strip — exactly 3 metrics         | Applied this week       |
|  +----------------------------------+  |  list of tailored CVs   |
|  | Today timeline                   |  |  created/updated in     |
|  |  chronological activity rows     |  |  last 7 days            |
|  |  (CV / project / tailor events)  |  |  empty → CTA            |
|  +----------------------------------+  |                         |
+----------------------------------------+-------------------------+

Below xl: stack Hero → KPIs → Timeline → Applied this week.

Forbidden on this screen: 4-equal-KPI grid, gradient promo banners,
multi-CTA quick-action card walls, charts, "You're doing great" copy.
```

## Component tree
```
app/dashboard/page.tsx                    ← wire-in (live route Today = /dashboard)
  OR app/(app)/today/page.tsx             ← only if Orchestrator migrates route

components/today/TodayPage.tsx            ← page composition
├── components/today/TodayHero.tsx        ← next-action card (ONE primary CTA)
├── components/today/TodayKpiStrip.tsx    ← exactly 3 KPIs
├── components/today/TodayTimeline.tsx    ← today activity list
├── components/today/AppliedThisWeek.tsx  ← tailored-CV list (7-day window)
├── components/today/TodayEmpty.tsx       ← global empty (no CVs & no projects)
└── components/today/today-derive.ts      ← pure helpers: nextAction, kpis, timeline, weekList

Do NOT reuse RecentCvsSection as-is (duplicate fetch + card grid). Derive lists
from the single page-level query result passed as props.
```

**Path note for Gate 1b:** TASKS `allowed_paths` are `[app/(app)/today/**, components/today/**]`, but Today lives at `frontend/src/app/dashboard/page.tsx` today. Before PROMPT 4, Orchestrator must extend allowed_paths to include `app/dashboard/page.tsx` (and keep `components/today/**`). Do not invent `app/(app)/today` unless routing migration is explicitly approved.

## Data sources (READ-ONLY contract)
Builder must NOT change these APIs/shapes — consume only:

| Source | Path | Used for |
|---|---|---|
| `useAuth()` → `user` | `frontend/src/contexts/AuthContext.tsx` | Hero greeting name (optional); no new profile fields |
| `useCvsPaginated({ limit: 50, sortBy: "updatedAt", sortOrder: "DESC" })` | `frontend/src/hooks/useCvs.ts` | KPIs (CV count, tailored count), timeline CV events, applied-this-week (tailored + date in last 7d), next-action inputs |
| `useQuery({ queryKey: ["projects"], queryFn: projectsApi.getUserProjects })` | `@tanstack/react-query` + `frontend/src/lib/projects.ts` | KPI (project count), timeline project events, next-action / empty gates |
| `useRouter` / `Link` | `next/navigation` / `next/link` | Hero + list CTAs |

**Single fetch rule:** one `useCvsPaginated` + one projects `useQuery` at `TodayPage` level. Pass `cvs` / `projects` / loading / error / refetch down as props. Do not mount `RecentCvsSection` (second CV query).

**Derive only (no new endpoints):**
- **Next action** (priority order): no CVs → Upload CV (`/dashboard/cv`); else no projects → Add project (`/dashboard/projects`); else no tailored CVs → Tailor a CV (`/dashboard/job-tailor`); else → Continue job tailor (`/dashboard/job-tailor`) or open most recent tailored CV.
- **3 KPIs:** Total CVs · Projects · Tailored CVs (drop legacy “Success Rate” fourth card).
- **Today timeline:** merge CV + project items with `updatedAt`/`createdAt` on calendar today (local TZ); sort newest first; max 8 rows. If none today, show empty timeline copy (not page-level empty).
- **Applied this week:** `cv.isTailored &&` `createdAt` or `updatedAt` within last 7 days; link to `/dashboard/job-tailor?cvId=` or `/dashboard/cv/[id]`. Label as application stand-in (no Jobs API yet).

**Out of scope:** OnboardingTour, Interview Prep / Portfolio / Templates promo cards, AI Wizard banner, tips/performance bars.

**i18n:** Copy below is the `en` source of truth. Builder must wire `useLanguage().t()` + keys in `locales/en.json` and `locales/vi.json` (see DECISIONS 2026-10-28). Do not hardcode UI strings in components.

## State matrix
| State | Component behavior |
|---|---|
| Loading | Shape-correct skeletons: hero card block, 3 KPI pills/cards, 4–6 timeline row skeletons, 3 applied-week row skeletons. No KPI zeros flash. |
| Empty | When `cvs.length === 0 && projects.length === 0`: centered empty (48px lucide `Sparkles` or `LayoutDashboard`), h2 + body-sm, one CTA "Upload CV" → `/dashboard/cv`. Hide KPI/timeline/week or show zeros only inside empty? Prefer replace main with empty; keep error banner if needed. |
| Error | If CV or projects query `isError`: top banner "Couldn't load Today." + "Retry" calling both refetches. No `alert()`. Partial data: still render sections that succeeded when possible. |
| Success | Hero + 3 KPIs + timeline + applied week per layout. |

## Copy text
Exact strings (en):

**Hero (dynamic title/body/CTA — pick by next-action kind)**
- Upload CV — title: Add your first CV · body: Upload a CV to unlock tailoring and projects. · CTA: Upload CV
- Add project — title: Add a project · body: Projects keep your experience ready to drop into CVs. · CTA: Add project
- Tailor — title: Tailor a CV · body: Match a CV to a job description. · CTA: Open Job Tailor
- Continue — title: Continue job tailor · body: Pick up where you left off on a tailored version. · CTA: Open Job Tailor

**KPI labels**
- CVs
- Projects
- Tailored

**Timeline**
- Heading: Today
- Empty: Nothing scheduled for today.
- Row patterns: Updated CV · {originalFileName} | Added project · {name} | Tailored CV · {originalFileName}

**Applied this week**
- Heading: Applied this week
- Empty title: No applications this week
- Empty body: Tailor a CV to track it here.
- Empty CTA: Open Job Tailor
- Row: {originalFileName} · Tailored

**Page empty**
- Title: Get started
- Body: Upload a CV to begin.
- CTA: Upload CV

**Error**
- Couldn't load Today.
- Retry

## UX rules to enforce
- Only ONE primary action above the fold: Hero CTA. KPI strip is secondary (not clickable primary buttons; links optional muted).
- Exactly **3** KPIs — never 4 equal KPI cards (audit + global anti-slop).
- Hero must answer "what next" from real data (rules above) — no generic welcome-only block.
- No gradient promo banners, no glow, no multi-CTA quick-action grid, no charts.
- Timeline and Applied week: list rows, not card grids; row height comfortable (token density).
- Responsive: stacked &lt; xl; 2fr/1fr at ≥ xl (`xl:` grid). Padding follows shell (already). Breakpoints 640 / 1024 / 1280 via `sm`/`lg`/`xl` as needed.
- Dark mode via CSS tokens only.
- Copy tone: direct, no exclamation, no emoji.

## DoD
- [ ] Hero next-action card with one primary CTA driven by derive rules
- [ ] Exactly 3-KPI strip (CVs, Projects, Tailored)
- [ ] Today timeline from CV+project activity (today window)
- [ ] Applied-this-week list (tailored CVs, last 7 days) with empty CTA
- [ ] Single CV + projects fetch at page level (no RecentCvsSection duplicate query)
- [ ] loading / empty / error states present (per matrix)
- [ ] responsive at 640 / 1024 / 1280 (stack → split at xl)
- [ ] dark mode
- [ ] no file outside allowed_paths (after Gate 1b path extension)
- [ ] tsc + eslint pass
