# Decision Log

## 2026-01-01 — Use shadcn/ui + Tailwind as UI foundation
Decision: All new UI uses shadcn/ui + Tailwind utilities.
Why: Consistency, a11y defaults, no custom design system to maintain.
Alternatives considered: MUI (heavier), Mantine (less composable), keep custom (rejected).

## 2026-01-01 — All agent docs live under docs/v2/
Decision: Every audit/design/plan/log artifact is under docs/v2/.
Why: Isolates this redesign from legacy docs/, enables clean comparison and eventual archival.
Alternatives considered: docs/ (pollutes legacy), .agents/ (non-standard, hidden from review).

## 2026-10-28 — shadcn peer packages allowed for foundation
Decision: Install shadcn/ui peer deps as needed for listed primitives: `class-variance-authority`, `@radix-ui/react-slot`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-separator`, `@radix-ui/react-tooltip`, `@radix-ui/react-avatar`, `@radix-ui/react-popover`, `@radix-ui/react-label`, `sonner`, `cmdk`.
Why: Prior decision chose shadcn/ui; peers are required to implement foundation DoD. No other UI libraries.
Alternatives considered: hand-roll without Radix (worse a11y), full redesign kit (rejected).

## 2026-10-28 — Foundation paths map to frontend/src + dashboard layout
Decision: TASKS paths are relative to `frontend/src/` (and `frontend/` for tailwind/components.json). Until `app/(app)` route group exists, AppShell mounts at `app/dashboard/layout.tsx`. Foundation allowed_paths also include `components/command/**` (placeholder CommandPalette per SCREEN_SPEC) and `app/dashboard/layout.tsx`.
Why: Spec requires CommandPalette + shell wire-in; idealized `(app)` paths are not live yet.
Alternatives considered: leave shell unmounted (fails DoD), migrate all routes to `(app)` in foundation (out of scope).

## 2026-10-28 — Today dashboard mounts at app/dashboard/page.tsx
Decision: `today-dashboard` allowed_paths include `app/dashboard/page.tsx` + `components/today/**`. Do not create `app/(app)/today` until a route-group migration task.
Why: Live Today route is `/dashboard`; Gate 1b path note on SCREEN_SPEC.
Alternatives considered: migrate to `(app)/today` now (out of scope for UI-only screen).

## 2026-10-28 — v2 UI copy must use existing i18n (en + vi)
Decision: Redesign screens use `useLanguage().t()` with keys in `frontend/src/locales/en.json` and `vi.json`. SCREEN_SPEC English strings are the **source wording for the `en` locale**, not an excuse to hardcode UI copy. Derive helpers / nav-config return kinds/ids/`labelKey` only — components translate. Applies to **foundation (shell)** and **command-palette** as well as feature screens (`shell.*`, `commandPalette.*`, `today.*`, `jobs.*`).
Why: App already ships bilingual UX; Gate 1b “prefer exact EN strings” broke language switch on Today and left shell/Cmd+K English-only.
Alternatives considered: EN-only v2 chrome then i18n pass (rejected — regresses live vi users); duplicate copy maps per screen (rejected — use locale files).

## 2026-10-28 — Jobs list = derived Job Tailor history (no Jobs API)
Decision: `jobs-list` is a first-class route at `/dashboard/jobs`. Rows are client-merged from existing `cvApi.getUserAnalyses`, `cvApi.getUserCoverLetters`, and tailored CVs via `useCvsPaginated` — same contract as `JobTailorHistory`. Saved views, filters, and bulk selection are **client-only** (localStorage + clipboard). Add job = Dialog → navigate `/dashboard/job-tailor`. No new Jobs CRUD, no application-stage pipeline, no bulk delete.
Why: Audit confirms no `/jobs` entity; UI redesign must not invent APIs; TASKS DoD (table / views / filter / quick-add / bulk) is still achievable as presentation over history data.
Alternatives considered: keep Jobs buried under Job Tailor (fails first-class screen), invent Jobs backend (out of scope), fake stage columns (misleading).

## 2026-10-28 — jobs-list paths + nav retarget
Decision: Before PROMPT 4, set `jobs-list` allowed_paths to `[app/dashboard/jobs/**, components/jobs/**, locales/en.json, locales/vi.json, components/layout/nav-config.ts]` (+ optional `components/ui/table.tsx`). Retarget shell Jobs nav `href` → `/dashboard/jobs`; workspace remains `/dashboard/job-tailor`. Prefer native checkbox + HTML/shadcn-style table without new Radix checkbox package unless a later DECISIONS peer entry is approved.
Why: Idealized `app/(app)/jobs/**` is not live; nav currently points at job-tailor.
Alternatives considered: only replace history section inside job-tailor (no deep-linkable Jobs list).

## 2026-10-28 — cvs-grid mounts at /dashboard/cv; thumb/usage are derived
Decision: `cvs-grid` redesigns the live `/dashboard/cv` page via `components/cvs/**` (not `app/(app)/cvs`). Preview thumb = initials face from `parsedData.name` / filename — **no** thumbnail API. Usage count = tailored child array length when present, else `exportHistory.length`. Paginated `useCvsPaginated` only (drop infinite-mode toggle from v2 chrome). Upload reuses existing `CVUpload` inside a Dialog (import only).
Why: Matches Blueprint grid screen + TASKS DoD without inventing assets/analytics endpoints; audit empty-state CTA + density issues are in scope.
Alternatives considered: keep `CvManager` skin-only (leaves yellow empty + dual grid markup), PDF raster thumbs (no service), server-side Original/Tailored filter (API change — rejected).

## 2026-10-28 — projects-grid Sheet form + cover/badge derive
Decision: `projects-grid` redesigns `/dashboard/projects` via `components/projects/**` (+ page wire-in). Create/edit uses **Sheet** (not Modal) because ProjectForm has &gt; 6 fields. Cover = `imageUrl` when present else initials placeholder. Linked CV badge from `cvIds` + optional filenames via existing `useCvsPaginated`. Drop equal stats/KPI strip; replace `window.confirm` with Dialog. No new project APIs.
Why: Audit + global UI rules (no modal for long forms; shape-correct loading; error retry); Blueprint grid screen.
Alternatives considered: keep Modal form (violates &gt;6 field rule), invent image upload (out of scope), keep 3-stat strip (anti-slop / density).

## 2026-10-28 — settings: sections + theme/density; kill plan KPI wall
Decision: `settings` redesigns `/dashboard/settings` via `components/settings/**`. Layout = 4 sections (Profile · Preferences · Plan & usage · Privacy) with side nav ≥ lg. Theme control must use existing shell preference (`THEME_PREFERENCE_KEY` + `applyThemePreference` Light/Dark/System) — not a light↔dark-only toggle. Density Comfortable/Compact via `localStorage` `resumate.density` + `document.documentElement.dataset.density`; minimal `[data-density=compact]` row-height rules in `globals.css`; AppShell reads density on mount. Plan/usage drops gradient hero and **4 equal usage cards** in favor of a single plan row + labeled usage list. Password + delete stay Dialogs. Extend `settings.*` i18n; no new billing APIs.
Why: Matches DESIGN_TOKENS density + shell theme; anti-slop forbids 4-KPI / gradient promo on Settings; audit route is profile/password/delete.
Alternatives considered: keep legacy tabs + gradient plan card (fails tokens/slop), invent System theme in ThemeContext (unnecessary — shell already resolves), defer density (tokens require Settings toggle).

## 2026-10-28 — job-workspace = Job Tailor chrome (not Jobs CRM)
Decision: `job-workspace` redesigns live `/dashboard/job-tailor` into Blueprint workspace layout via `components/workspace/**`. **Do not** create `app/(app)/jobs/[id]` or invent application stages / notes / contacts APIs. Map TASKS DoD as follows: **stage stepper** → derived **workflow** steps (Select CV → JD → Analyze → Tailor → Cover letter); **tabs** → Overview / CV / Results (drop Contacts; no server Notes/Timeline); **right rail** → next-action derive + Sheet below lg; **quick-log** → Dialog writing **localStorage** session notes only; keep existing `cvApi` tailor/analyze/cover-letter + `?cvId` / `?jobDescriptionId`. Remove embedded `JobTailorHistory` from this page (link to `/dashboard/jobs`). Import existing job-tailor modals / `CVDisplay` without editing those packages.
Why: Audit + prior jobs-list decision — no Jobs entity or stage field; CRM tabs would be fiction; Blueprint workspace chrome still fits tailor flow; history already first-class on Jobs list.
Alternatives considered: build fake Applied→Offer stepper (misleading; rejected), stub Contacts/Notes empty forever (slop; rejected), migrate to `/jobs/[id]` now (no id entity; rejected).

## 2026-10-28 — job-tailor breadcrumb + sequential stepper + results table
Decision: Topbar maps `/dashboard/job-tailor` → Jobs section + `shell.breadcrumb.jobTailor` item (nav Jobs href is `/dashboard/jobs`, so path match was missing). Workflow completion is **sequential** for display (later steps cannot show done if an earlier step is incomplete). Header omits generic JD titles like "Job Description". Results tab shows a summary **table** (CV, job, analysis, tailor, cover letter, note) before preview.
Why: User Gate-2 UX feedback — breadcrumb only Home; Results empty of structure; subtitle/step labels confusing when cover checked while Tailor current.
Alternatives considered: add Job Tailor to sidebar (rejected — Jobs list is first-class), keep independent step checks (misleading progress).

## 2026-10-28 — job-workspace: corner processing + vaul Drawer
Decision: Replace blocking `ProcessingModal` with a **non-modal corner chip** (fixed bottom-right, no overlay). Analysis/cover results use shadcn **Drawer** via peer **`vaul`** + `components/ui/drawer.tsx`.
Why: User wants real Drawer; loading must not lock UI.
Note: `docker-compose.dev.yml` mounts anonymous `/app/node_modules` — host `npm i vaul` does **not** reach the container. Install inside container: `docker exec resumate-frontend-dev npm install vaul@1.1.2` (then restart frontend).
Alternatives considered: Sheet-as-Drawer without vaul (fallback only).

## 2026-10-28 — cv-edit: on-page long form chrome; keep DynamicFormEditor contract
Decision: Add screen `cv-edit` for live `/dashboard/cv/[id]/edit` via `components/cv-edit/**` + thin page wire-in. Remove nested `DashboardLayout`; sticky toolbar/footer with primary **Save**; shape-correct loading + error Retry; i18n `cvEdit.*`. Keep **`cvApi.getCvById` / `updateCv`** payload (parsedData + existing passthrough fields). Restyle/i18n **`DynamicFormEditor`** in place (allowed) — preserve `onUpdate(path, value)`; replace hardcoded VI and `window.confirm`. After successful save, **remain in edit mode** (clear dirty baseline) instead of flipping to read-only. Not in original MIGRATION_PLAN order — inserted after job-workspace by product request.
Why: Audit route is edit-parsed-fields; form is already on-page (not Modal); chrome/states/i18n are the redesign debt; rewriting the dynamic schema editor would risk data regressions.
Alternatives considered: rewrite form from scratch (high risk), Sheet for whole form (wrong — form >> 6 fields belongs on-page), leave DynamicFormEditor untouched (leaves hardcoded VI / confirm).

## 2026-10-28 — Replace legacy ui Card/Badge/Label/Input with shadcn tokens
Decision: `components/ui/card.tsx`, `badge.tsx`, `label.tsx`, `Input.tsx` were pre-redesign custom (gray/blue hardcoded). Replace with **shadcn new-york** token classes (`border-border`, `bg-card`, `text-foreground`, `h-9` inputs). Keep export names + Input optional `label` / `helperText` / `error` wrappers so existing v2 call sites keep working. **cv-edit** / DynamicFormEditor must compose these primitives (Card, Badge, Label, Input, Textarea, Button, Dialog) — no `.input-base` / hand-rolled field chrome. Select / Checkbox / multi-select stay deferred until a screen needs them (requires new Radix peers + DECISIONS entry).
Why: Product ask — use stock shadcn bases, minimize custom; current files falsely look like shadcn.
Alternatives considered: parallel `ui/shadcn-*` files (dual systems; rejected), rewrite every legacy screen Input call site first (blocks cv-edit).

## 2026-10-28 — Neutralize legacy a/heading colors (shadcn contrast)
Decision: Remove unlayered portfolio rules `a { color: var(--blue-color) }` and `h1–h6 { color: var(--dark-color) }` from `globals.css` (replace with `color: inherit` under `@layer base`). Those rules beat Tailwind utilities and caused lavender links + dark/illegible text on `bg-primary` buttons.
Why: User Gate-2 screenshots — black CTA with unreadable text; sidebar purple from `--blue-color` (#a5a6ff).
Alternatives considered: per-component `!text-*` overrides (whack-a-mole; rejected).

## 2026-10-28 — Button fg via inline style (not Tailwind arbitrary hsl)
Decision: `Button` sets `style.color = hsl(var(--*-foreground))` per variant. Do **not** rely on `text-primary-foreground` alone or `text-[hsl(var(--x))]` — nested `)` in arbitrary values is dropped by Tailwind, so fg never applied → dark text on `bg-primary`.
Why: User still could not see “Tạo mới” / “Thêm” / “Lưu” after token-class attempt.
Alternatives considered: `text-white` only (breaks dark-mode primary invert).

## 2026-10-28 — cv-view: detail chrome; keep getCvWithRelatedData
Decision: Add screen `cv-view` for live `/dashboard/cv/[id]` via `components/cv-view/**` + thin page wire-in. Remove nested `DashboardLayout`; toolbar with primary **Edit**; right rail Cards for actions / relationships / metadata (rebuild chrome — do not ship legacy gray `CVActions` box). Keep **`cvApi.getCvWithRelatedData`** (not `getCvById`) so JD / analysis / cover / tailored links stay available. Import `CVDisplay` + existing modals without changing their API contracts; delete confirm → shadcn Dialog. i18n `cvView.*`. Inserted after `cv-edit` by product request.
Why: Audit route is CV detail; debt is nested layout, weak error/loading, Edit not visually primary, non-token action cards.
Alternatives considered: restyle `CVActions` in place only (leaves page shell debt), switch load to `getCvById` (loses related panels), invent CRM tabs (rejected — no Jobs entity).

## 2026-10-28 — cv-view: Dialog/Drawer + single preview Card
Decision: Rename → shadcn **Dialog** in `cv-view` (`CvViewRenameDialog`). Job description → **Drawer** (`CvViewJobDrawer`). Template custom PDF → convert `TemplateConfigModal` shell from legacy `Modal` to shadcn/vaul **Drawer** (same props/`onExport`). Preview = **one** Card wrapping `CVDisplay` (strip CVDisplay outer border via `cn` + className). No shadcn “CV preview” primitive — keep `CVDisplay` / later optional PDF iframe; no new npm viewer without DECISIONS.
Why: Product UX — Dialog for short rename; Drawer for long JD/template; double box from Card+CVDisplay border.
Alternatives considered: rewrite TemplateConfig form in cv-view (duplicate), react-pdf package (rejected for now).

## 2026-10-28 — Badge semantic variants + jobs detail Drawer
Decision: Extend `components/ui/badge.tsx` with token-mapped variants **`neutral` | `info` | `warning` | `success` | `muted`** (stage-applied / screening / interview / offer / closed). Style = **solid bg + matching border + contrasting text** (not soft `/15` tints). Optional `icon` prop (Lucide). Jobs: analyze→`info`+Gauge, cover-letter→`warning`+FileText, tailor→`success`+Wand2. CV Original=`neutral`+FileText, Tailored=`success`+Wand2. Jobs JD / analysis / cover letter → **Drawer**; Add-job stays Dialog.
Why: Product — readable contrast badges + icon (not color-only); long content in Drawer.
Alternatives considered: soft pastel fills (rejected — low contrast), Sheet instead of Drawer (rejected — vaul already in app).

## 2026-10-28 — Button `table` variant for row actions
Decision: Add Button variant **`table`** — compact bordered control (`h-7`, caption, `border-border` / `bg-background`, hover accent) for primary row actions in data tables (e.g. Jobs “Open in Job Tailor”). ⋯ overflow stays `ghost` `icon`. Not page-level `primary`.
Why: Ghost links disappear in dense tables; outline `sm` still feels toolbar-sized.
Alternatives considered: reuse `outline`/`ghost` (rejected — wrong density), invent per-screen CSS (rejected — put in Button).

## 2026-10-28 — Truncated titles use Tooltip (app-wide v2)
Decision: Add `components/ui/truncated-tooltip.tsx` (`TruncatedTooltip`) wrapping shadcn Tooltip. Use on **truncated titles/labels** in v2 screens (CV/project cards, jobs table, toolbars, workspace, today) instead of native `title=` only. Provider already on AppShell.
Why: Truncated filenames/job titles need readable hover without browser-native tooltip delay/style.
Alternatives considered: native `title` only (rejected — inconsistent UX), tooltip-only-when-overflow ResizeObserver (rejected — extra complexity for now).

## 2026-10-28 — Naming: `analysis` vs `analytics`
Decision: **`analysis`** = shared Matching analysis Drawer/panel (`SCREEN_SPECS/analysis.md`, `components/analysis/**`). **`analytics`** = `/dashboard/analytics` product metrics page (`SCREEN_SPECS/analytics.md`, `components/analytics-dash/**`). Do not conflate.
Why: Both appear in product language; separate ids prevent Builder path collisions with `GoogleAnalytics.tsx`.
Alternatives considered: single screen id (rejected — different surfaces).

## 2026-10-28 — Analytics page = product metrics (not hiring CRM)
Decision: **Superseded** by 2026-10-28 — Job applications CRM API epic (below). Remap Upload→Export was interim only.

## 2026-10-28 — Job applications CRM API (override UI-only)
Decision: Human approved building a real CRM Analytics API. **Scoped override** of AGENTS UI-only for this epic: Nest `backend/src/modules/job-applications/**`, analytics summary routes, TypeORM migration, frontend `lib/job-applications.ts` + `lib/analytics.ts` summary client only. Do **not** change unrelated services/store/hooks.

**Entity `job_applications`:** stages `applied | screening | interview | offer | closed`; optional FKs `jobDescriptionId`, `cvId`; `appliedAt`, `firstResponseAt`, `offerAt`, `closedAt`, `source`, `notes`.

**APIs:**
- CRUD ` /job-applications`
- `GET /analytics/applications/summary?range=30|90|180|365|all` — KPIs + deltas, funnel, CV performance, response time, velocity sparkline, `meta.insufficient` when 1–5 apps
- `GET /analytics/applications/export.csv?range=`

Stage side effects: first leave `applied` → set `firstResponseAt`; enter `offer` → `offerAt`; enter `closed` → `closedAt`.

Optional backfill script: tailored CVs with JD → `stage=applied`, `source=tailor` (no invented later stages).

Jobs UI stage editor = **follow-up** TASK (not this epic). Analytics UI binds to summary after API green.
Why: Honest response/interview/offer rates require stored outcomes; activity log cannot provide them.
Alternatives considered: remapped product metrics only (superseded), fake Offer % from tailor (rejected).

## 2026-10-28 — projects add/edit + manage CVs use Drawer
Decision: Project create/edit and Manage CVs both use vaul **Drawer** (`ProjectFormDrawer`, `ProjectCvsDrawer`) with the same linked-CV picker — not Sheet/Modal. Linked CVs stay selectable inside the add/edit form.
Why: Product ask for one overlay pattern; Drawer already approved for workspace/cv-view.
Alternatives considered: keep Sheet for long form (prior projects-grid decision) — superseded by this UX preference.

## 2026-10-28 — First-class JobDescription + dual Jobs views
Decision: `JobDescription` is first-class. Expose `GET/POST /cv/job-descriptions` (title, description, optional company/location/salary/experience). Tailor / analyze / cover accept `jobDescriptionId` (or text → find-or-create). Analyze/cover **reuse** by default for `(cvId, jobDescriptionId)`; `forceNew: true` inserts a new row. Jobs page has dual modes: **Jobs (JD list)** + **Activity** (prior merge table). Add job = Drawer create JD then open Tailor. Workspace Overview: select existing JD or create new; Generate-new actions for analyze/cover.
Why: Product needs named JD entities and multiple artifacts per JD×CV without dropping activity history. Supersedes “Jobs = derived activity only / no Jobs API” for this epic.
Alternatives considered: activity-only + paste JD (insufficient), always-new without reuse (wasteful), JD-only list without Activity (loses timeline).

## 2026-10-28 — Interview Prep full UI redesign (no sidebar)
Decision: Redesign `/dashboard/interview-prep` list + `/[id]` detail (all panels) to shadcn tokens. Create plan = **Drawer**; delete = Dialog. **Do not** add Interview Prep to `PRIMARY_NAV` — discover via deep-link, Topbar breadcrumb, and Cmd+K. Keep `interviewPrepApi` contracts unchanged. Inserted as migration item after analytics by product P3 request.
Why: Legacy gray/blue chrome and `window.confirm`; feature is secondary to Jobs/CVs so sidebar density stays low.
Alternatives considered: list-only skin (rejected — detail is the product), add sidebar item (rejected — product chose Cmd+K only).
**Superseded** by 2026-10-28 — Interview Prep in PRIMARY_NAV (below).

## 2026-10-28 — Interview Prep in PRIMARY_NAV
Decision: Add Interview Prep to `PRIMARY_NAV` (sidebar + Cmd+K via nav-config), after Projects / before Analytics. Icon `GraduationCap`. Remove Cmd+K `EXTRA_NAV` duplicate. Keep Create Drawer / delete Dialog / API contracts.
Why: Product asked to surface Prep in the sidebar.
Alternatives considered: keep Cmd+K-only (superseded).

## 2026-10-28 — CV edit: flatten form chrome (no Card-in-Card)
Decision: `DynamicFormEditor` sections use **divider accordion** (`SectionBlock`), not shadcn `Card`. Array items use `divide-y` rows; nested objects use a left border rail; add-field is an inline row. Toolbar drops the extra description line (filename + unsaved only). Keep `onUpdate` contract.
Why: Card wrapping section + Card wrapping each experience item read as box-in-box and cluttered the edit surface.
Alternatives considered: keep outer Card only (still noisy), Sheet for sections (rejected — long form stays on-page per spec).

## 2026-10-28 — Shared `JdSourcePicker` (Job Tailor + Prep)
Decision: Extract Job Tailor Overview JD UI into `components/jobs/JdSourcePicker.tsx` (Select existing list + New job title/company/description + Save via `cvApi.createJobDescription`). `WorkspaceOverview` and Prep `CreatePrepForm` both mount it. Prep create still submits `jobDescription` string from the selected JD (createPlan contract unchanged).
Why: Product asked Prep drawer to match Job Tailor exactly — one component, not a fork.
Alternatives considered: duplicate tabs in CreatePrepForm (rejected), add `jobDescriptionId` to createPlan (deferred — UI-only).

## 2026-10-28 — ProUpgradeModal → shadcn Dialog
Decision: Replace legacy `Modal` in `ProUpgradeModal` with shadcn `Dialog` (`open` / `onOpenChange`). CTA → Settings via `Button asChild` + Link. No amber glow; Crown uses muted token.
Why: Prep paywall still used v1 Modal; align with delete Dialog pattern.
Alternatives considered: keep isOpen/onClose wrapper (rejected — call sites few).

## 2026-10-28 — Settings deep-link `?section=`
Decision: Settings section is driven by `?section=profile|preferences|plan|privacy` (`parseSettingsSection`). Nav updates via `router.replace`. Pro upgrade CTA → `/dashboard/settings?section=plan`.
Why: “View plans” should open Plan & usage, not default Profile.
Alternatives considered: hash `#plan` (weaker with App Router), local-only state (no deep-link).

## 2026-10-28 — Prep detail = real tabs
Decision: Interview prep detail uses **true tabs** (`?tab=overview|practice|prepare|roadmap`) — only the active panel mounts. `PrepSectionNav` is controlled (no IntersectionObserver scroll-spy). Start session / practice CTAs switch to `practice`.
Why: Long stacked sections felt messy; tab content should match the selected tab.
Alternatives considered: keep scroll-spy stack (rejected).

## 2026-10-28 — Prep roadmap uses shadcn Accordion + Checkbox
Decision: Allow `@radix-ui/react-accordion` and `@radix-ui/react-checkbox` as shadcn peers for Interview Prep roadmap (`PrepTimeline`): Accordion for day expand/collapse, Checkbox for task done. Add `components/ui/accordion.tsx` + `checkbox.tsx`.
Why: Roadmap is a multi-day expand list + toggleable tasks; Accordion + Checkbox are the idiomatic shadcn pair (no Timeline primitive). Peers only — no new UI library.
Alternatives considered: keep custom bordered expanders (reinvents Accordion), Collapsible-only (worse for multi-item lists), invent timeline package (rejected).

## 2026-10-28 — Analysis panel score: 0–10 → percent for display
Decision: Keep API/store `CompatibilityAnalysis.score` as **0–10** (AI `analyzeCompatibility`). In `analysis-derive`, `toPercentScore` maps `score <= 10 → score * 10` (else passthrough); `clampScore` / `scoreBand` use that for `%` label, progress, and low/fair/strong bands. No API shape change.
Why: SCREEN_SPEC shows `{score}%` with 50/75 bands; live scores are 0–10 (e.g. 5.5 rendered as 5.5% + false `low`).
Alternatives considered: change AI prompt to 0–100 (breaks existing rows), show `/10` in panel (rejects signed-off `%` spec).

## 2026-10-28 — Analytics empty copy: apps ≠ jobs/prep/projects
Decision: Empty state copy states that Analytics needs **tracked `job_applications` outcomes**, and explicitly that Job Tailor / projects / interview prep do not feed this page. CTA label → “Open Jobs” (not “Add your first job”). Do **not** invent KPIs from tailor/prep activity.
Why: Users with JDs/projects/prep hit empty and read it as a bug; prior CTA implied adding a job unlocks analytics, but Jobs still has no stage logger (follow-up).
Alternatives considered: pull metrics from tailor history (rejected — dishonest rates), build stage editor in this fix (out of scope).

## 2026-10-28 — Jobs application stage on JD drawer (not Applications tab)
Decision: Track/create + stage change live on **Jobs JD detail drawer** + Stage column on JD table. Use existing `jobApplicationsApi`. **One application per JD** (newest by `jobDescriptionId`). Badge variants: applied→`neutral`, screening→`info`, interview→`warning`, offer→`success`, closed→`muted`. `source: "jobs"` on create. No third Jobs mode; no Nest changes.
Why: Unlocks Analytics funnel with minimal UI; Analytics empty already CTAs to Jobs; JD is the natural job entity.
Alternatives considered: third Applications mode (heavier), Activity-row stages (activity ≠ application), invent rates from tailor (rejected).

## 2026-10-28 — In-app bell via Nest WebSocket (not SignalR / not email module)
Decision: **Scoped override** of UI-only. New module `in-app-notifications` (DB + REST + Gateway). Transport = Nest `@nestjs/websockets` + `@nestjs/platform-socket.io` + FE `socket.io-client`. Namespace `/notifications`; JWT in `handshake.auth.token`; rooms `user:{id}`; event `notification`. MVP emits only on job-application create/stage change. Existing email `NotificationsModule` stays nodemailer-only — do not merge.
**New packages:** backend `@nestjs/websockets`, `@nestjs/platform-socket.io`, `socket.io`; frontend `socket.io-client`.
Why: Product asked for Topbar bell + realtime; email service has no inbox/WS; Microsoft SignalR is heavier on Nest.
Alternatives considered: SignalR (@microsoft/signalr), poll-only inbox, overload email notify* methods (rejected).

## 2026-10-28 — Notifications manage page (All / Unread / Read)
Decision: Full inbox at `/dashboard/notifications` with tabs `?tab=all|unread|read`. REST `GET ?status=` + `PATCH :id/unread`. Bell dropdown keeps preview + **View all**. Not added to PRIMARY_NAV (discover via bell / deep-link / breadcrumb).
Why: Product asked for a manage tab with read/unread; dropdown alone is not enough.
Alternatives considered: Settings section (wrong IA), sidebar nav item (density), unread-only page (rejected).


