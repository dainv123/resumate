# VERIFY: job-workspace

## Status: PASS-WITH-WARNINGS

Branch: `feat/ui-job-workspace` (working tree; screen source not yet committed). Spec: `docs/v2/design/SCREEN_SPECS/job-workspace.md`.  
No source edits in this Verifier pass.

## Forbidden Paths

Working-tree scan — **clean** for forbidden dirs and contracts:  
`lib/cv.ts`, `hooks/**`, `components/job-tailor/**`, `components/cv/**` — **unchanged** (`git diff` empty).  
Imports of ProcessingModal / CompatibilityAnalysisModal / CoverLetterModal / CVDisplay — **import only** — **OK**.

### job-workspace screen delta (allowed)

| Path | Allowed? |
|---|---|
| `frontend/src/app/dashboard/job-tailor/page.tsx` | yes (thin wire → `WorkspacePage`) |
| `frontend/src/components/workspace/**` (10 files) | yes |
| `frontend/src/locales/en.json`, `vi.json` (`workspace.*`) | yes |

### Branch hygiene WARN

Same working tree still carries prior-screen uncommitted deltas (today/jobs/cvs/projects/settings/shell). Not a workspace DoD fail — Gate 2 merge should isolate workspace allowed_paths.

## Logic Invariant

| Source | Path | Diff | Result |
|---|---|---|---|
| `useCvsPaginated({ limit: 100, … })` | `hooks/useCvs.ts` | none | unchanged |
| `cvApi.tailorCv` / `analyzeCompatibility` / `generateCoverLetter` | `lib/cv.ts` | none | unchanged |
| `cvApi.getJobDescription` | `lib/cv.ts` | none | unchanged |
| URL `cvId` / `jobDescriptionId` sync | page → `WorkspacePage` | preserved | OK |
| Quick-log notes | `localStorage` `resumate.workspace.notes.*` | client-only | no API |
| Stepper / next-action | `workspace-derive.ts` | presentation | no CRM stages |

Hooks/contracts checked: **cvApi + useCvsPaginated**. Changed: **none**.

**Single-fetch rule:** one `useCvsPaginated` in `WorkspacePage` — **OK**.  
**No** `JobTailorHistory` embed; history link → `/dashboard/jobs` — **OK**.  
**No** nested `DashboardLayout` — **OK**.

## Type + Lint

- **tsc:** pass (`npm run type-check` — exit 0)
- **eslint:** pass (`npx eslint src/components/workspace src/app/dashboard/job-tailor/page.tsx --max-warnings 0` — exit 0)

## DoD

- [x] Workspace at `/dashboard/job-tailor` without nested DashboardLayout
- [x] Workflow stepper (Select CV → JD → Analyze → Tailor → Cover letter)
- [x] Tabs Overview · CV · Results (not notes/contacts CRM)
- [x] Right rail next-action ≥ `lg`; Sheet below `lg`
- [x] Quick-log Dialog (localStorage only)
- [x] tailor / analyze / cover-letter mutation contracts unchanged
- [x] CV list skeletons + list error Retry + no-CVs empty CTA (`Link` → `/dashboard/cv`)
- [x] No embedded JobTailorHistory
- [x] i18n `workspace.*` en+vi via `t()`
- [x] responsive `lg` 2fr/1fr split
- [x] dark mode token classes
- [x] files within allowed_paths
- [x] tsc + eslint pass

## States

| State | Finding |
|---|---|
| CV loading | **Present** — CV panel row skeletons; no full-page spinner |
| CV error | **Present** — banner + Retry |
| Empty (no CVs) | **Present** — Upload CV CTA via router `Link` |
| Filter empty | **Present** — No CVs match + Clear search |
| Mutation pending | **Present** — ProcessingModal |
| Success | **Present** — Results / analysis & cover modals; stepper derive |

## Slop Warnings

None on live path: no Applied→Offer CRM fiction, no Contacts tab, no 4-KPI, no gradient promo, Analyze/Tailor/Cover visible on Overview.

**WARN (scope by spec):** Interview Prep promo + multi-format export wall from legacy monolith **not** ported — intentional Out of scope / YAGNI for Gate 1b.

## Responsive

- `lg:grid-cols-[2fr_1fr]` + rail hidden below `lg` with header **Next** → Sheet — **OK**.

## A11y

- Tabs `role="tablist"` / `aria-selected`; stepper `aria-current="step"` + checkmark (not color-only); dialogs titled — **OK**.
- **WARN (process):** no authenticated before/after screenshots; no axe scan this pass.
- **WARN:** mutation toasts reuse legacy `jobTailor.*` keys (chrome is `workspace.*`) — acceptable; full toast copy migration optional.

## Recommendation

**APPROVE** — HUMAN GATE 2: commit **job-workspace** delta on `feat/ui-job-workspace` (prefer without bundling prior screens), review, merge.

Optional: auth’d screenshot + axe; port PDF/Word export into Results if product still needs it on this screen.
