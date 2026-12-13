# Screen Spec: analysis (shared matching panel)

> **Not** the `/dashboard/analytics` page — see `SCREEN_SPECS/analytics.md`.

## Goal
Within 10 seconds a signed-in user opens **Matching analysis** from Jobs, Job Tailor workspace, or CV detail and sees the **same** score + skills + gaps + suggestions layout — without three divergent UIs, legacy gradient modals, or inventing new analysis APIs.

This is a **shared surface** (Drawer + panel), not a new route.

## shadcn components used
- drawer (host — already via vaul)
- badge (score band + skill chips — semantic `success` / `warning` / `muted` / `info`)
- button
- separator
- progress — **native** `<div role="progressbar">` with token fill (no new chart package)
- skeleton (optional drawer loading — rare; analysis usually already in memory)
- **no** new npm packages

## Layout tree (ASCII)
```
Drawer (vaul) — shared chrome
+------------------------------------------------------------------+
| Header                                                           |
|  Title: Matching analysis                                        |
|  Description: optional "{jobTitle} · {company}" or omitted       |
+------------------------------------------------------------------+
| Body (scroll, max ~65vh)                                         |
|                                                                  |
|  Score block                                                     |
|    large "{score}%"                                              |
|    Badge band: Low | Fair | Strong  (see derive)                 |
|    thin progress track (token fill width = score%)               |
|                                                                  |
|  Strengths          (list, if any)                               |
|  Matched skills     (Badge success chips)                        |
|  Missing skills     (Badge warning chips)                        |
|  Relevant experience (list, if any)                              |
|  Missing requirements (list, if any)                             |
|  Suggestions        (list, if any)                               |
|                                                                  |
|  Empty body if analysis null: muted "No analysis yet."           |
+------------------------------------------------------------------+
| Footer                                                           |
|  [Close] outline                                                 |
|  [Primary CTA] optional — context-specific (see hosts)           |
+------------------------------------------------------------------+

Forbidden: gradient headers / purple score cards; pie/radar charts;
4-KPI strip; color-only score (Badge text required); Dialog for this
content (Drawer only); editing MatchingAnalysisModal gradients in place
as the v2 solution; new /analyses CRUD UI.
```

## Component tree
```
components/analysis/
├── AnalysisPanel.tsx           ← pure body: score + sections (no Drawer shell)
├── AnalysisDrawer.tsx          ← Drawer + header/footer + mounts AnalysisPanel
├── analysis-derive.ts          ← scoreBand(score), empty section guards
└── (optional) AnalysisScore.tsx if panel gets large — prefer keep in Panel

Hosts (wire only — reuse drawer):
├── components/jobs/JobsDetailDrawer.tsx
│     when kind === "analysis" → render AnalysisPanel (or open AnalysisDrawer)
├── components/workspace/WorkspaceAnalysisDrawer.tsx
│     replace local Section/ChipSection body with AnalysisPanel
├── components/cv-view/CvViewPage.tsx
│     drop lazy MatchingAnalysisModal → AnalysisDrawer
│     pass analysis from getCvWithRelatedData + optional job title/company
```

**Path note for Gate 1b / PROMPT 4:**

```
allowed_paths: [
  components/analysis/**,
  components/jobs/JobsDetailDrawer.tsx,
  components/workspace/WorkspaceAnalysisDrawer.tsx,
  components/cv-view/CvViewPage.tsx,
  locales/en.json,
  locales/vi.json
]
```

- Do **not** edit `lib/cv.ts`, `MatchingAnalysisModal.tsx`, or `CompatibilityAnalysisModal.tsx` (legacy can remain unused until a later delete pass).
- Prefer **one** `AnalysisDrawer` API: `{ open, onOpenChange, analysis, jobTitle?, company?, primaryAction? }`.
- Jobs may keep a single multi-kind `JobsDetailDrawer` but **must** render `AnalysisPanel` for analysis (not the current score + comma strings only).

## Data sources (READ-ONLY contract)
Builder must NOT change analysis request/response shapes.

| Source | Path | Used for |
|---|---|---|
| `CompatibilityAnalysis` | `lib/cv.ts` | Canonical panel props (`score`, `matchedSkills`, `missingSkills`, `matchedExperience`, `missingRequirements`, `suggestions`, `strengths`) |
| Hosts already hold analysis | jobs-derive / workspace state / `cv.matchingAnalysis` | Pass-through — no new fetch inside `analysis/**` |
| `useLanguage().t()` | LanguageContext | `analysis.*` keys (+ reuse `jobTailor.*` section titles if identical wording) |

**Derive only (pure):**
- **`scoreBand(score)`** → `"low" | "fair" | "strong"`  
  - `score < 50` → `low` → Badge `warning` (or `muted` if warning reserved for missing skills — prefer **`warning` for low**, **`info` for fair**, **`success` for strong**)  
  - `50 <= score < 75` → `fair`  
  - `score >= 75` → `strong`  
  Labels: Low match · Fair match · Strong match (i18n). Thresholds fixed in derive — no settings API.
- **Section visibility:** hide a section when array empty (do not show empty chips).
- **Progress width:** `Math.min(100, Math.max(0, score))` — clamp only for display.

**Out of scope:** Re-run analyze mutation from this panel; compare two CVs; PDF export of analysis; inventing `matchedExperience` when host only has partial snapshot — show what the object has; charts packages.

**i18n:** Copy below = `en` source → `analysis.*`. Section headings may alias existing `jobTailor.strengths` etc. if strings match exactly; otherwise add under `analysis.sections.*`. **No hardcoded EN/VI in new components.**

## State matrix
| State | Component behavior |
|---|---|
| `analysis` null | Title + empty body copy; Close only (no primary CTA). |
| Ready | Full panel; progress + band Badge; sections as present. |
| Host loading | Hosts typically don’t open drawer until data exists; if open early, skeleton score block OK. |
| Partial data | Show available fields only (e.g. Jobs history may lack `matchedExperience`). |

## Host CTAs (footer primary — optional)
| Host | Primary CTA | Behavior |
|---|---|---|
| Jobs | Open in Job Tailor | `Link` / `router.push(buildJobTailorLink(row))` — pass via `primaryAction` from Jobs |
| Workspace | Tailor CV | `onClick` that runs existing tailor flow **or** switches to Overview — host provides handler; if tailor already done, omit primary or use “Close” only |
| CV view | Tailor | Navigate `/dashboard/job-tailor?cvId=` — same as rail Tailor |

Secondary always: **Close**.

## Copy text
Exact strings (en) → `analysis.*`:

**Chrome**
- Title: Matching analysis
- Close
- Empty: No analysis yet.

**Score**
- Score: `{score}%` (or separate label “Compatibility” + value)
- Band: Low match · Fair match · Strong match

**Sections** (reuse `jobTailor.*` if identical)
- Strengths
- Matched skills
- Missing skills
- Relevant experience
- Missing requirements
- Suggestions

**Host CTAs**
- Open in Job Tailor
- Tailor CV
- Tailor

## UX rules to enforce
- **One panel** for all hosts — visual parity required (Gate 2).
- Drawer only (not Dialog/Modal) for analysis content.
- Score: number + Badge band + thin progress — **not** color alone; **not** gradient fills.
- Skill chips: semantic Badge (`success` matched, `warning` missing) + text.
- Lists for prose (strengths / suggestions / experience / requirements).
- Dark mode via tokens; focus-visible; contrast ≥ 4.5 on Badge text.
- Responsive: Drawer already; body scroll; no horizontal overflow on chips (`flex-wrap`).
- Copy: direct, no exclamation, no emoji, no “You’re doing great!”.
- Forbidden patterns: 4-equal-KPI, gradient icons, glow, burying Tailor CTA only in ⋯ when this drawer is the analysis context (footer primary OK).

## DoD
- [ ] `components/analysis/AnalysisPanel` + `AnalysisDrawer` (+ `analysis-derive` scoreBand)
- [ ] Jobs analysis view uses shared panel (full sections when data present)
- [ ] Workspace analysis drawer uses shared panel
- [ ] CV view opens `AnalysisDrawer` instead of `MatchingAnalysisModal`
- [ ] Score band Badge + progress; skill chips via Badge
- [ ] Optional host primary CTA wired where data allows
- [ ] i18n en+vi via `t()` (`analysis.*`)
- [ ] no new npm packages; no `lib/cv` / API shape changes
- [ ] typecheck + eslint pass
- [ ] dark mode + a11y (progressbar label / Badge text)

## Open questions
None blocking — thresholds 50/75 are product defaults; change only via DECISIONS if Gate 1 disagrees.
