# Screen Spec: job-workspace

## Goal
Within 30 seconds a signed-in user opens Job Tailor workspace, picks a CV, **selects an existing JobDescription or creates a new one**, runs analyze / tailor / cover letter (reuse by default; **Generate new** for analyze/cover), and sees the next suggested action in a right rail — without a monolith full-page spinner, nested `DashboardLayout`, or a fake Applied→Interview CRM that has no backend.

> **2026-10-28:** Overview JD source = Select existing | New job (`POST /cv/job-descriptions`). Runs send `jobDescriptionId` when known; analyze/cover accept `forceNew`.

## shadcn components used
- button
- input / textarea
- tabs (Overview · CV · Results)
- sheet (right-rail **Next action** below `lg`)
- dialog (processing overlay; quick-log note; optional reuse of existing result modals)
- skeleton
- badge (workflow step / score)
- separator
- scroll-area optional (native overflow OK)
- sonner (mutations)
- **no** new npm packages

## Layout tree (ASCII)
```
Blueprint: Workspace — header full width, tabs below, 2fr / 1fr at >= lg.
Right rail → Sheet below lg. NO nested DashboardLayout.
NO embedded Jobs history table (lives at /dashboard/jobs).

+------------------------------------------------------------------+
| [Error banner + Retry]  (CV list query failed)                   |
+------------------------------------------------------------------+
| Header                                                           |
|  Title "Job Tailor" · optional company/title from tracked JD     |
|  Workflow stepper (derived):                                     |
|   Select CV → Job description → Analyze → Tailor → Cover letter  |
+------------------------------------------------------------------+
| Tabs: Overview | CV | Results                                    |
+----------------------------------------+-------------------------+
| Main (2fr)                             | Rail (1fr) >= lg        |
|  tab panel                             | Next action card        |
|                                        |  title · body · CTA     |
| Overview:                              |  secondary: Quick log   |
|  JD textarea (primary)                 |                         |
|  [Analyze] [Tailor CV] [Cover letter]  |                         |
|                                        |                         |
| CV:                                    |                         |
|  search · list · selected preview      |                         |
|                                        |                         |
| Results:                               |                         |
|  tailored CVDisplay and/or             |                         |
|  open analysis / cover letter          |                         |
+----------------------------------------+-------------------------+

Below lg: Main full width; rail opens via [Next] Sheet trigger
in header (or sticky footer button).

Forbidden: inventing application stages (Applied/Interview/Offer)
as editable CRM state; Notes/Contacts tabs with no API pretending
to be product features; 4-equal KPI strip; gradient promo;
full-page spinner that blanks the whole workspace; burying
primary Analyze/Tailor/Cover in ⋯ only; window.confirm.
```

## Component tree
```
app/dashboard/job-tailor/page.tsx         ← wire-in (live route)
  thin: <WorkspacePage /> only — remove nested DashboardLayout

components/workspace/WorkspacePage.tsx    ← queries + mutations + composition
├── components/workspace/WorkspaceHeader.tsx      ← title + workflow stepper
├── components/workspace/WorkspaceTabs.tsx
├── components/workspace/WorkspaceOverview.tsx    ← JD + primary actions
├── components/workspace/WorkspaceCvPanel.tsx     ← CV search/list/select
├── components/workspace/WorkspaceResults.tsx     ← tailored preview + open modals
├── components/workspace/WorkspaceRail.tsx        ← next-action + Quick log
├── components/workspace/WorkspaceRailSheet.tsx   ← mobile Sheet host for rail
├── components/workspace/QuickLogDialog.tsx       ← client-only session note
├── components/workspace/workspace-derive.ts      ← stepper step, next-action, note key
└── (reuse import-only)
    ProcessingModal / CompatibilityAnalysisModal / CoverLetterModal
      from components/job-tailor/**
    CVDisplay from components/cv/CVDisplay
    JobDescriptionModal from components/cv/** (if still needed for tracked JD)

Do NOT remount JobTailorHistory on this page — Jobs list owns history.
Optional slim link: "View jobs history" → /dashboard/jobs.
```

**Path note for Gate 1b:** TASKS idealized `[app/(app)/jobs/[id]/**, components/workspace/**]`. Live workspace is `/dashboard/job-tailor` (query `?cvId=&jobDescriptionId=`). There is **no** `/jobs/[id]` entity route. Before PROMPT 4, Orchestrator must set:

`allowed_paths: [app/dashboard/job-tailor/page.tsx, components/workspace/**, locales/en.json, locales/vi.json]`

Do **not** create `app/(app)/jobs/[id]` unless a later routing migration task is approved.  
Do **not** edit `components/job-tailor/**` or `components/cv/**` (import only).  
Do **not** change `lib/cv.ts` / hooks.

## Data sources (READ-ONLY contract)
Builder must NOT invent Jobs CRM, notes, contacts, or stage APIs.

| Source | Path | Used for |
|---|---|---|
| `useCvsPaginated({ limit: 100, sortBy: "updatedAt", sortOrder: "DESC" })` | `hooks/useCvs.ts` | CV picker list; empty gate |
| `cvApi.tailorCv` / `analyzeCompatibility` / `generateCoverLetter` | `lib/cv.ts` | Existing mutations (same args/shapes) |
| `cvApi.getJobDescription` | `lib/cv.ts` | Deep-link `?jobDescriptionId=` |
| URL `cvId` / `jobDescriptionId` | `useSearchParams` | Auto-select CV / load tracked JD (preserve behavior) |
| `useLanguage().t()` + `language` | LanguageContext | Chrome + pass language into mutations as today |
| `localStorage` quick-log | key `resumate.workspace.notes.<cvId>.<jdHash>` | Client-only notes for Quick log / Results timeline strip |
| `useRouter` | next | Empty CTA → `/dashboard/cv`; history link → `/dashboard/jobs` |

**Single-fetch rule:** one `useCvsPaginated` at `WorkspacePage`. Mutations stay on the page (or colocated hooks **inside** `components/workspace/**` that only wrap existing `cvApi` — no new `hooks/useQuery*` files under forbidden paths).

**Derive only:**
- **Workflow stepper steps** (labels below):  
  1. Select CV — complete when `selectedCv`  
  2. Job description — complete when JD text trimmed length ≥ threshold (reuse current min length if any; else &gt; 0)  
  3. Analyze — complete when `compatibilityAnalysis` present this session  
  4. Tailor — complete when `tailoredCv` present  
  5. Cover letter — complete when `coverLetter` present  
  Current step = first incomplete; completed steps use token success/muted styling — **not** DESIGN_TOKENS `stage-applied`…`stage-closed` CRM labels (those remain reserved; optional color accents OK if documented as workflow, not application stage).
- **Next action** (rail priority): no CVs → Upload CV; else no selected CV → Select a CV; else empty JD → Paste job description; else no analysis & no tailor → prefer Analyze or Tailor (primary = Tailor if JD ready); else no cover letter → Generate cover letter; else → Open results / View jobs history.
- **Quick log:** Dialog ≤ 2 fields (note text; optional). Saves to localStorage only. Show latest note under Results as a single “Session notes” list (not a fake Contacts CRM).
- **URL sync:** keep writing `cvId` / `jobDescriptionId` query params as today’s page does.

**Out of scope:** Application pipeline stages (Applied → Screening → Interview → Offer → Closed) as editable state; Contacts tab; server-persisted notes/timeline; merging duplicate CoverLetter/Compatibility modals (import existing); re-embedding `JobTailorHistory`; Interview Prep promo walls; inventing `/dashboard/jobs/[id]`.

**i18n:** Copy below = `en` source. Wire `workspace.*` (recommended) via `t()` + en/vi. Do not hardcode chrome (including “Auto-selected”).

## State matrix
| State | Component behavior |
|---|---|
| CV list loading | Header + tabs chrome visible; CV panel skeletons (list rows); Overview JD usable? Prefer disable primary actions until CVs loaded. **No** full-page spinner blanking shell. |
| CV list error | Banner "Couldn't load CVs." + **Retry**. Do not pretend empty. |
| Empty (no CVs) | Centered empty: icon 48px, h2 + body, CTA **Upload CV** → `/dashboard/cv`. |
| Filter empty (CV search) | Inline "No CVs match." + Clear search (CV tab). |
| Mutation pending | Existing `ProcessingModal` (or Dialog equivalent) — do not block entire AppShell. |
| Mutation error | Toast + keep form; inline error on Overview actions OK. |
| Success | Results tab / modals / tailored preview; stepper advances via derive. |

## Copy text
Exact strings (en) → `workspace.*`:

**Header**
- Title: Job Tailor
- Next (mobile rail trigger)
- View jobs history (text link → `/dashboard/jobs`)

**Stepper**
- Select CV · Job description · Analyze · Tailor · Cover letter

**Tabs**
- Overview · CV · Results

**Overview**
- Job description (label)
- Placeholder: Paste the job description…
- Analyze · Tailor CV · Cover letter (primaries — Tailor is the strongest when JD+CV ready; others outline/secondary as today)
- Auto-selected (badge when URL selected CV)

**CV panel**
- Search CVs…
- Tailored only (filter)
- No CVs match. · Clear search

**Results**
- No results yet. Run Tailor, Analyze, or Cover letter from Overview.
- Open analysis · Open cover letter · Session notes

**Rail / next-action titles (by kind)**
- Upload CV — Add a CV to tailor. · CTA: Upload CV
- Select CV — Choose a CV for this job. · CTA: Open CV tab
- Paste JD — Paste a job description to continue. · CTA: Focus editor (or “Go to Overview”)
- Tailor CV — Match your CV to this job. · CTA: Tailor CV
- Analyze — Check compatibility with this job. · CTA: Analyze
- Cover letter — Generate a cover letter. · CTA: Cover letter
- Done — Results are ready. · CTA: Open Results · secondary: View jobs history

**Quick log**
- Title: Quick log
- Body hint: Saved on this device for this CV and job text.
- Note placeholder · Save · Cancel

**Empty / error**
- No CVs yet. Upload a CV to use Job Tailor. · Upload CV
- Couldn't load CVs. · Retry

## UX rules to enforce
- Primary actions **Analyze / Tailor CV / Cover letter** visible on Overview (not ⋯-only).
- CV list chrome must not permanently bury the JD: Overview tab = JD-first; CV tab = list.
- Right rail always shows one next action; Sheet below `lg`.
- Stepper is **workflow progress**, not application CRM stages — do not label steps Applied/Interview/Offer.
- Drop full-page loading spinner; regional skeletons.
- Replace `window.location.href` empty CTA with router/`Link`.
- Preserve deep links `?cvId` / `?jobDescriptionId`.
- Dark mode tokens; focus-visible; no color-only step state (use checkmark or “Done” text).
- Copy: direct, no exclamation, no emoji.

## DoD
- [ ] Workspace chrome at `/dashboard/job-tailor` without nested DashboardLayout
- [ ] Workflow stepper header (5 derived steps)
- [ ] Tabs: Overview · CV · Results
- [ ] Right rail next-action ≥ lg; Sheet below lg
- [ ] Quick-log Dialog (localStorage notes only)
- [ ] Existing tailor / analyze / cover-letter mutations unchanged in contract
- [ ] CV list loading skeletons + list error Retry + no-CVs empty CTA
- [ ] No embedded JobTailorHistory (link to `/dashboard/jobs` OK)
- [ ] i18n en+vi via `t()` (`workspace.*`)
- [ ] responsive `sm` / `lg` / `xl`
- [ ] dark mode
- [ ] no file outside allowed_paths
- [ ] tsc + eslint pass
