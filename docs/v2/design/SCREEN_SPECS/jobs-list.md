# Screen Spec: jobs-list

> **2026-10-28 update (jobs-jd):** Dual mode — **Jobs** = first-class `JobDescription` table (title/company/counts; Add job Drawer → `POST /cv/job-descriptions`); **Activity** = prior merge table. See DECISIONS “First-class JobDescription”.

## Goal
Within 30 seconds a signed-in user opens Jobs, switches Jobs vs Activity, scans JD rows or activity history, adds a real JD (title/description/company), and opens Job Tailor — without inventing application pipeline stages.

## shadcn components used
- table (HTML table + token classes; add `components/ui/table.tsx` **or** colocate `components/jobs/ui-table.tsx` — no new npm package)
- button
- badge
- checkbox — **native** `<input type="checkbox">` + token styles (avoid new `@radix-ui/react-checkbox` unless Orchestrator adds a DECISIONS peer entry)
- popover (filter)
- dialog (quick-add + read-only JD / analysis / cover-letter viewers)
- dropdown-menu (row ⋯ — secondary only; never hide primary)
- input (filter search)
- skeleton
- separator
- sonner (toast on copy-link success/fail)

## Layout tree (ASCII)
```
Blueprint: table screen — full width inside shell max-w-[1200], NO outer card wrap.

+------------------------------------------------------------------+
| [Error banner + Retry]  (if any list query failed)               |
+------------------------------------------------------------------+
| Sticky toolbar                                                   |
|  Title "Jobs" · count                                            |
|  [Saved views: All | Tailored | Analyzed | Cover letters]        |
|  [Filters]  [Add job]     ← Add job = ONE primary toolbar CTA    |
+------------------------------------------------------------------+
| Table (overflow-x-auto on small)                                 |
|  □ | Date | Action | Job | CV | Result | ⋯                      |
|  … rows …                                                        |
+------------------------------------------------------------------+
| Sticky bulk footer (only when selection.size > 0)                |
|  N selected · [Copy links] [Clear]                               |
+------------------------------------------------------------------+

Mobile (< lg): same stack; table scrolls horizontally; saved views
wrap as equal-weight text buttons (not pills-of-slop — underline/
border-b active). Filter opens Popover (or Sheet if popover overflows —
prefer Popover first).

Forbidden: 4-KPI strip, gradient banners, chart empty states,
"You're doing great", burying Add job in ⋯, inventing application
pipeline stages without data.
```

## Component tree
```
app/dashboard/jobs/page.tsx                 ← NEW live route (wire-in)
  OR app/(app)/jobs/page.tsx                ← only if Orchestrator migrates

components/jobs/JobsPage.tsx                ← composition + queries
├── components/jobs/JobsToolbar.tsx         ← title, count, views, filter, Add job
├── components/jobs/JobsSavedViews.tsx      ← All | Tailored | Analyzed | Cover letters
├── components/jobs/JobsFilterPopover.tsx   ← search + action checkboxes + clear
├── components/jobs/JobsTable.tsx           ← table + row checkbox + row menu
├── components/jobs/JobsBulkBar.tsx         ← sticky footer when selection ≠ ∅
├── components/jobs/JobsEmpty.tsx           ← page empty + CTA
├── components/jobs/JobsAddDialog.tsx       ← quick-add stub → navigate Job Tailor
├── components/jobs/JobsDetailDialog.tsx    ← read-only JD | analysis | cover letter
└── components/jobs/jobs-derive.ts          ← pure merge/filter/view helpers (no API)

Do NOT mount JobTailorHistory as-is (wrong chrome + parent callbacks +
buried on workspace). Port merge logic into jobs-derive.ts (mirror
JobTailorHistory row shape). May import `buildJobTailorLink` from
`components/job-tailor/JobTailorHistory.tsx` (import only — do not edit
that file unless allowed_paths expand).
```

**Path note for Gate 1b:** TASKS `allowed_paths` are idealized `[app/(app)/jobs/**, components/jobs/**]`. Live mount is `frontend/src/app/dashboard/jobs/**`. Before PROMPT 4, Orchestrator must set:

`allowed_paths: [app/dashboard/jobs/**, components/jobs/**, locales/en.json, locales/vi.json, components/layout/nav-config.ts]`

Optional: `components/ui/table.tsx` if not colocating under `components/jobs/`.

**Nav:** change Jobs `href` in `nav-config.ts` from `/dashboard/job-tailor` → `/dashboard/jobs`. Job Workspace stays at `/dashboard/job-tailor`.

## Data sources (READ-ONLY contract)
Builder must NOT invent a Jobs CRUD API or change response shapes. Consume only:

| Source | Path | Used for |
|---|---|---|
| `useCvsPaginated({ limit: 100, sortBy: "updatedAt", sortOrder: "DESC" })` | `frontend/src/hooks/useCvs.ts` | Tailored CV rows (`isTailored`); CV filename lookup map |
| `useQuery({ queryKey: ["job-tailor-analyses"], queryFn: () => cvApi.getUserAnalyses() })` | `@tanstack/react-query` + `frontend/src/lib/cv.ts` | Analyze history rows |
| `useQuery({ queryKey: ["job-tailor-cover-letters"], queryFn: () => cvApi.getUserCoverLetters() })` | same | Cover-letter history rows |
| `useRouter` / `Link` | `next/navigation` / `next/link` | Add job, Open in Job Tailor, open tailored CV |
| `useLanguage().t()` | `LanguageContext` | All chrome (DECISIONS i18n) |
| `sonner` toast | existing | Copy links feedback |

**Single-fetch rule:** the three queries above live only in `JobsPage`. Pass rows / loading / error / refetch down. Do not remount `JobTailorHistory` (duplicate queries).

**Derive only (no new endpoints):**
- **Row model** (same fields as `JobTailorHistoryRow`): `id`, `action` (`analyze` \| `cover-letter` \| `tailor`), `createdAt`, `jobTitle`, `company?`, `jobDescription`, `jobDescriptionId?`, `cvId?`, `cvLabel`, `score?`, `analysis?`, `coverLetter?`, `tailoredCvId?`. Merge + sort newest-first — mirror `JobTailorHistory` (analyses → cover letters → tailored CVs).
- **Saved views** (client filter on `action`): `all` | `tailor` | `analyze` | `cover-letter`. Persist active view id in `localStorage` key `resumate.jobs.view`.
- **Filter popover** (AND with view): free-text search over `jobTitle`, `company`, `cvLabel`; optional multi-select of actions (if empty = all actions within view). Persist nothing required; optional `resumate.jobs.filter` JSON.
- **Bulk:** selection Set of row ids. Actions that need **no** API: **Copy links** (each selected → `buildJobTailorLink` / tailored CV URL joined by newlines → clipboard), **Clear**. No bulk delete/archive (no endpoint).
- **Add job:** Dialog copy only → primary navigates to `/dashboard/job-tailor` (same stub pattern as shell Quick-add). Do not POST a job entity.
- **Primary row action (visible):** Open in Job Tailor (`buildJobTailorLink`). Secondary in ⋯: View JD / View analysis / View cover letter / Open tailored CV / Copy link — only when data exists for that row.

**Out of scope:** Editing Job Workspace UI; mutating analyses/cover letters; application stage pipeline (Applied → Interview → …) — no stage field in data; sidebar Jobs badge counts (defer until real due-dates exist); removing history table from Job Tailor page (workspace task later).

**i18n:** Copy below = `en` source of truth. Builder adds `jobs.*` keys to `locales/en.json` + `vi.json` and wires `t()`. No hardcoded UI strings.

## State matrix
| State | Component behavior |
|---|---|
| Loading | Shape-correct: toolbar visible (title + disabled Add); 6–8 table row skeletons (checkbox + 5 cells). No empty flash. Views/filter visible but non-interactive optional. |
| Empty | When derived rows length === 0 **and** no error (after load): centered `Briefcase` 48px, h2 + body-sm, one CTA **Add job** → opens Add dialog (or navigates Job Tailor). Hide table body; keep toolbar. If filters/view yield 0 but raw rows > 0: inline empty "No jobs match filters." + **Clear filters** (not page empty). |
| Error | If any of the three queries `isError`: top banner "Couldn't load jobs." + **Retry** (refetch all failed). Still render sections that succeeded when partial data exists. No `alert()`. |
| Success | Table + views + filter; selection enables bulk bar. |

## Copy text
Exact strings (en) → locale keys under `jobs.*`:

**Toolbar**
- Title: Jobs
- Count: `{count} jobs` / `{count} job` (use one plural form OK: `{count} jobs`)
- Add job (primary button)

**Saved views**
- All
- Tailored
- Analyzed
- Cover letters

**Filter popover**
- Trigger: Filters
- Search placeholder: Search job, company, or CV…
- Actions heading: Actions
- Analyze / Cover letter / Tailored (checkbox labels)
- Clear filters
- Apply (optional — live filter on change is OK; if Apply used, label Apply)

**Table headers**
- Date | Action | Job | CV | Result | (actions column visually unlabeled or Actions)

**Action badges**
- Analyze
- Cover letter
- Tailored

**Result cell**
- Score {score}% (analyze)
- Letter ready (cover letter)
- CV ready (tailor)

**Row menu / links**
- Open in Job Tailor (primary text button or link in row — not only in ⋯)
- View job description
- View analysis
- View cover letter
- Open tailored CV
- Copy link

**Bulk bar**
- {n} selected
- Copy links
- Clear

**Add job dialog**
- Title: Add job
- Body: Job Tailor opens next — paste a JD and tailor or analyze a CV.
- Primary: Open Job Tailor
- Secondary: Cancel

**Empty**
- Title: No jobs yet
- Body: Add your first application.
- CTA: Add job

**Filter empty**
- No jobs match filters.
- Clear filters

**Error**
- Couldn't load jobs.
- Retry

**Toasts**
- Link copied / Links copied
- Couldn't copy

**Detail dialogs**
- Job description (title)
- Compatibility analysis (title)
- Cover letter (title)
- Close

## UX rules to enforce
- Table screen: no wrapping Card around the whole page (Blueprint).
- ONE primary toolbar action: **Add job**. Row primary: **Open in Job Tailor**. Do not hide those in ⋯.
- Exactly the four saved views above — not custom-named views (no create-view API).
- Sticky toolbar + sticky bulk footer (`sticky` within main scroll).
- Responsive: full columns ≥ `xl`; allow horizontal scroll below; comfortable row density (tokens).
- Dark mode via CSS tokens only.
- Copy tone: direct, no exclamation, no emoji (Blueprint).
- a11y: checkbox labels / `aria-label` on icon-only controls; `focus-visible` rings; contrast ≥ 4.5; selection not color-only (use checkbox).

## DoD
- [ ] First-class Jobs route at `/dashboard/jobs` with nav pointing here
- [ ] Data table of derived tailor/analyze/cover-letter rows (existing APIs only)
- [ ] Saved views: All / Tailored / Analyzed / Cover letters (+ localStorage)
- [ ] Filter popover (search + action filters)
- [ ] Quick-add dialog → navigate Job Tailor (no invent API)
- [ ] Bulk select + Copy links + Clear (sticky footer)
- [ ] loading / empty / error (+ filter-empty) per matrix
- [ ] Primary row action visible; secondary in ⋯ only
- [ ] i18n en+vi via `t()` / `jobs.*`
- [ ] responsive at 640 / 1024 / 1280
- [ ] dark mode
- [ ] no file outside allowed_paths (after Orchestrator path extension)
- [ ] tsc + eslint pass
