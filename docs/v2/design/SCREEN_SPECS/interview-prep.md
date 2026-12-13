# Screen Spec: interview-prep

## Goal
Within 30 seconds a signed-in user opens Interview Prep, creates or opens a prep plan, and starts a practice session (or completes today’s roadmap task) — without nested DashboardLayout, inventing prep APIs, or burying Start practice / New plan in a ⋯ menu.

> **Routes:** List `/dashboard/interview-prep` · Detail `/dashboard/interview-prep/[id]?tab=` (overview | practice | prepare | roadmap). Human sample: `/dashboard/interview-prep/a1f887ad-…`.

## shadcn components used
- button
- badge (readiness / status — semantic variants; not color-only)
- card (plan cards · hero — `shadow-none`)
- input / textarea / label / native select or existing form controls
- drawer (create plan — form ≫ 6 fields)
- dialog (delete confirm · ProUpgrade · PostInterviewSurvey · onboarding shell OK)
- skeleton (list card rows · detail hero + section blocks)
- separator (optional between overview blocks)
- sonner (create/delete/mutation toasts)
- **no** new npm packages
- **import-only** reuse: `components/jobs/JdSourcePicker.tsx` inside create form (do not edit jobs/)

## Layout tree (ASCII)
```
Blueprint: table-adjacent list (full width, no card wrapper around page);
detail = workspace-like: sticky header/hero + sticky tabs + one active panel.
NO nested DashboardLayout. AppShell only.
PRIMARY_NAV includes Interview Prep (after Projects) + Cmd+K + Topbar breadcrumb.

═══ LIST  /dashboard/interview-prep ═══

+------------------------------------------------------------------+
| [Error banner + Retry]  (plans and/or CVs query failed)          |
+------------------------------------------------------------------+
| Sticky toolbar                                                   |
|  "Interview Prep" · "{{count}} plans" · [New plan]  ← ONE primary|
+------------------------------------------------------------------+
| Optional: no-CV banner → [Upload CV] → /dashboard/cv             |
| Plan cards (1 col, gap 16):                                      |
|  readiness badge · job title/company · date · [Open] · ⋯ Delete  |
| Empty: centered icon + title/body + [New plan]                   |
+------------------------------------------------------------------+
| Create plan Drawer (right):                                      |
|  JD source (existing | new text/URL) · CV · date · capacity · pack|
|  Footer: [Cancel] [Build my prep plan]                           |
+------------------------------------------------------------------+
| Onboarding wizard Dialog (first visit / no plans) — skippable    |
| ProUpgradeModal on plan-limit paywall                            |

═══ DETAIL  /dashboard/interview-prep/[id] ═══

+------------------------------------------------------------------+
| [Error banner + Retry]                                           |
+------------------------------------------------------------------+
| Back link → /dashboard/interview-prep                            |
| Hero (Card):                                                     |
|  readiness ring · job title/company · D-n / Interview today      |
|  roadmap % · questions practiced · status Ready|In progress      |
|  [Start practice session] primary · [Download cheat sheet] outline|
+------------------------------------------------------------------+
| Sticky tabs: Overview | Practice | Stories & defense | Roadmap   |
|  (?tab=; overview = default / no param)                          |
+------------------------------------------------------------------+
| ONE active tab panel (not scroll-spy stack of all sections):     |
|                                                                  |
| Overview:                                                        |
|  Today's focus (tasks + Start practice)                          |
|  Job / CV context                                                |
|  Readiness ring + breakdown + next actions                       |
|  Skill gaps                                                      |
|  Process map | Company research  (1→2 cols at lg)                |
|                                                                  |
| Practice: Question bank + mock drill                             |
| Prepare:  STAR stories · Project defense                         |
| Roadmap:  Timeline day cards + task checkboxes                   |
+------------------------------------------------------------------+
| ProUpgradeModal (mock / export) · PostInterviewSurveyModal       |

Forbidden: 4-equal-KPI strip; gradient/glow hero; charts with empty
data; burying New plan / Start practice / Open in ⋯ only;
window.confirm for delete; inventing CRM stages as prep state;
editing lib/interview-prep.ts.
```

## Component tree
```
app/dashboard/interview-prep/page.tsx              ← thin: <PrepListPage />
app/dashboard/interview-prep/[id]/page.tsx         ← wire queries/mutations + compose panels
                                                   (keep gate + tab routing here or extract thin shell)

components/interview-prep/
├── PrepListPage.tsx                 ← list queries + create/delete + composition
├── PrepListToolbar.tsx              ← title · count · New plan
├── PrepListEmpty.tsx                ← empty + CTA
├── PrepPlanCard.tsx                 ← row/card · Open · ⋯ Delete
├── PrepCreateDrawer.tsx             ← Drawer host
├── CreatePrepForm.tsx               ← JD/CV/date/capacity/pack (embedded)
├── PrepDeleteDialog.tsx             ← confirm delete
├── PrepJdCvLinks.tsx                ← JD/CV deep links (hero + context)
├── InterviewPrepGate.tsx            ← feature gate / disabled copy
├── InterviewPrepOnboardingWizard.tsx
├── JdPasteBar.tsx                   ← optional paste/resolve helper
├── PrepPlanHero.tsx                 ← detail hero + primary Start
├── PrepSectionNav.tsx               ← tabs ↔ ?tab=
├── TodayFocusPanel.tsx
├── PrepJobContext.tsx
├── ReadinessRing.tsx
├── ReadinessGateBanner.tsx
├── GapAnalysisPanel.tsx
├── ProcessMapPanel.tsx
├── CompanyResearchPanel.tsx
├── QuestionBankPanel.tsx
├── StarStoriesPanel.tsx
├── ProjectDefensePanel.tsx
├── PrepTimeline.tsx
├── ProUpgradeModal.tsx
└── PostInterviewSurveyModal.tsx

Also allowed (TASKS):
├── components/command/**            ← Cmd+K jump to Interview Prep
├── components/layout/Topbar.tsx     ← breadcrumb when on prep routes
├── lib/interview-prep-utils.ts      ← tab parse, progress counts (pure)
└── lib/interview-prep-onboarding.ts ← wizard/prefill flags

Import-only (do not edit):
├── lib/interview-prep.ts            ← FORBIDDEN to change
├── lib/cv.ts                        ← FORBIDDEN to change
└── components/jobs/JdSourcePicker.tsx
```

**Path note (TASKS):**  
`allowed_paths: [app/dashboard/interview-prep/**, components/interview-prep/**, components/command/**, components/layout/Topbar.tsx, locales/en.json, locales/vi.json, lib/interview-prep-utils.ts, lib/interview-prep-onboarding.ts]`  
`forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**, lib/interview-prep.ts]`

## Data sources (READ-ONLY contract)
Builder must NOT change request/response shapes or invent new prep endpoints. Cite existing callers only.

| Source | Path | Used for |
|---|---|---|
| `interviewPrepApi.listPlans` | `lib/interview-prep.ts` | List query key `["interview-prep"]` |
| `interviewPrepApi.getPlan(planId)` | `lib/interview-prep.ts` | Detail query key `["interview-prep", planId]` |
| `interviewPrepApi.createPlan` / `deletePlan` | `lib/interview-prep.ts` | List create / delete |
| `interviewPrepApi.updateTask` / `updateStarStory` / `regenerateStarStory` | `lib/interview-prep.ts` | Roadmap + STAR |
| `interviewPrepApi.submitMockAnswer` | `lib/interview-prep.ts` | Practice mock drill |
| `interviewPrepApi.updateCompanyResearchSection` | `lib/interview-prep.ts` | Overview research checkboxes |
| `interviewPrepApi.exportCheatSheetPdf` | `lib/interview-prep.ts` | Hero export (Pro-gated) |
| `interviewPrepApi.submitSurvey` | `lib/interview-prep.ts` | Post-interview survey |
| `interviewPrepApi.resolveJd` | `lib/interview-prep.ts` | URL → JD text (create / paste bar / wizard) |
| `isInterviewPrepPaywallError` | `lib/interview-prep.ts` | Open ProUpgradeModal |
| `cvApi.getUserCvs` | `lib/cv.ts` | List + create CV select; no-CV banner |
| `cvApi.listJobDescriptions` / `createJobDescription` | `lib/cv.ts` | Create form JD source |
| `parsePrepTab` / `countRoadmapProgress` / `countQuestionProgress` / `findTodayPrepDay` / `daysUntilInterviewDate` | `lib/interview-prep-utils.ts` | Tabs + hero/progress derive |
| `shouldShowPrepWizard` / `markPrepOnboardingDone` / `consumeInterviewPrepPrefill` | `lib/interview-prep-onboarding.ts` | Wizard + prefill |
| `useLanguage().t()` + `language` | LanguageContext | Chrome + pass `language` into create/mock as today |
| URL `params.id` + `?tab=` | next navigation | Detail identity + active panel |

**Single-fetch rules:**  
- List: one `["interview-prep"]` + one `["cvs"]` at `PrepListPage` (create form may keep `["job-descriptions"]`).  
- Detail: one `["interview-prep", planId]`; mutations update cache via existing invalidate/setQueryData patterns.  
Do **not** add files under `hooks/useQuery*`.

**Out of scope:** Editing `lib/interview-prep.ts`; CRM application stages as prep UI; embedding Jobs history table; new chart packages; changing API payloads.

**i18n:** Copy below = `en` source under `interviewPrep.*`. Wire via `t()` + `en.json` / `vi.json`. Prefer direct tone (no emoji; avoid new exclamation-heavy strings).

## State matrix
| State | Component behavior |
|---|---|
| Loading (list) | Toolbar chrome visible; **card-row skeletons** (not plain “Loading plans…” text alone). No full-page blank shell. |
| Loading (detail) | Back chrome optional; **hero skeleton** + tab bar skeleton + 1–2 panel block skeletons. |
| Empty (list, plans.length === 0) | Centered empty: 48px lucide icon, h2 + body-sm, CTA **New plan**. Wizard may also open when onboarding rules say so. |
| Empty (no CVs) | Banner: upload CTA → `/dashboard/cv` (do not pretend create works without CV). |
| Empty (STAR / gaps / questions subsections) | Inline empty copy per panel (see Copy); no fake charts. |
| Error (list) | Banner "Couldn't load prep plans." + **Retry** (refetch plans and/or CVs). Do not show empty as success. |
| Error (detail) | Banner "Couldn't load prep plan." + **Retry**. |
| Paywall | `ProUpgradeModal` for plan limit / mock / export — keep existing reasons. |
| Mutation pending | Disable submit / show saving on row/task/story; Sonner on create/delete success/fail. |
| Success (list) | Plan cards; Open → detail. |
| Success (detail) | Hero + one tab panel; Start practice switches to Practice tab. |

## Copy text
Exact strings (en) → `interviewPrep.*` (and `shell.nav.interviewPrep` for nav):

**Nav / chrome**
- Interview Prep
- Back to plans

**List toolbar**
- Interview Prep
- {{count}} plans
- New plan

**List empty**
- No prep plans yet
- Create a plan from a CV and job description.
- New plan

**List error**
- Couldn't load prep plans.
- Retry

**List card**
- Open
- More actions
- Readiness: {{score}}/100

**Delete dialog**
- Delete prep plan?
- Delete this prep plan? This cannot be undone.
- (confirm destructive + Cancel — reuse dialog patterns)

**Toasts**
- Prep plan created
- Couldn't create prep plan
- Prep plan deleted
- Failed to delete prep plan

**Create drawer / form**
- New prep plan
- Pick a saved job or paste a new JD, then set your interview date
- CV to prepare with · Select a CV · Open CV · Tailored
- Job description
- Interview date
- Daily prep time · {{minutes}} min / day
- Paste text · Paste link · Fetch JD
- Question pack · Standard (role-matched) · FAANG pack (Pro)
- Build my prep plan
- Cancel

**No CV / onboarding**
- Upload a CV to start interview prep
- We need your experience on file to generate STAR stories and gap analysis.
- Upload CV
- Set up your interview prep
- Skip guided setup · Next · Back · Build my prep plan

**Detail hero**
- Preparing for
- Interview today · D-{{days}}
- Roadmap complete · Questions practiced
- Ready · In progress
- Start practice session ← **ONE primary above fold**
- Download cheat sheet ← secondary / outline

**Detail error**
- Couldn't load prep plan.
- Retry

**Tabs**
- Overview · Practice · Stories & defense · Roadmap
- Prep sections (nav aria-label)

**Overview panels**
- Today's focus
- {{days}} days until interview · Interview day — stay calm and review your cheat sheet
- Roadmap tasks for today
- All tasks for today are done — great work!
- Practice these next · Start practice session
- Interview readiness · CV fit · Questions practiced · STAR stories ready · Company research · Mock performance
- Skill gaps to close · CV fit score · Matched skills
- No major gaps detected — keep practicing questions.
- Interview process map
- Company research

**Practice**
- Question bank · Practice · Pro only
- Showing {{visible}} of {{total}} questions
- Mock drill · Type your answer here... · Submit for feedback
- Next question · Done

**Prepare**
- STAR stories · Situation · Task · Action · Result · Save · Regenerate · Mark ready · Ready
- No STAR stories generated yet.
- Project defense · Architecture decision · Hardest problem · Outcome

**Roadmap**
- Your roadmap · D-{{days}} · {{date}} · Interview day · Today · min

**Pro upgrade**
- Upgrade to Pro · View plans · Maybe later
- (reason bodies: plans / questions / mockDrills / export — keep existing)

**Survey**
- How did the interview go?
- Your feedback helps us improve prep recommendations.
- Outcome · Interview difficulty · Notes (optional)
- Submit feedback · Skip

## UX rules to enforce
- Only **ONE** primary action visible above the fold: list → **New plan**; detail → **Start practice session**. Export / Delete / Open secondary stay outline or row-level.
- Hero must answer **what next** (readiness + Start practice / today’s tasks) — not a 4-equal-KPI dashboard.
- Max **3** numeric summary signals in hero (readiness score, roadmap %, questions practiced) — no charts on list; no empty charts.
- Create = **Drawer**; delete = **Dialog** (never `window.confirm`).
- Detail shows **one** tab panel at a time; sync `?tab=`; Overview is default.
- Paywalls open existing Pro modal — do not invent billing UI.
- Preserve deep link `/dashboard/interview-prep/[id]` and `?tab=`.
- Dark mode tokens; focus-visible; readiness/status never color-only (badge text or score digits).
- Copy: direct, no emoji; do not add new “You’re doing great!” promo walls.
- PRIMARY_NAV + Cmd+K entry + Topbar breadcrumb on prep routes.
- Do not touch files outside `allowed_paths` (import-only for `lib/interview-prep.ts`, `lib/cv.ts`, JdSourcePicker).

## DoD
- [ ] List chrome at `/dashboard/interview-prep` + detail chrome at `/dashboard/interview-prep/[id]` without nested DashboardLayout
- [ ] Create plan **Drawer**; delete **Dialog**; primary **New plan** / **Start practice session** above fold
- [ ] Sticky section tabs with `?tab=` sync; one active panel
- [ ] Panels tokenized (hero, focus, readiness, gaps, process, research, questions, STAR, defense, timeline)
- [ ] PRIMARY_NAV Interview Prep + Cmd+K + Topbar breadcrumb
- [ ] loading / empty / error states present (shape-correct skeletons; banners + Retry)
- [ ] responsive at 640 / 1024 / 1280 (research grid 1→2 at lg; hero stacks → row)
- [ ] dark mode
- [ ] i18n en + vi via `t()` (`interviewPrep.*`)
- [ ] no file outside allowed_paths touched; `lib/interview-prep.ts` unchanged
- [ ] tsc + eslint pass
