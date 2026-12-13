# VERIFY: projects-grid

## Status: PASS-WITH-WARNINGS

Branch: `feat/ui-projects` (working tree; screen source not yet committed). Spec: `docs/v2/design/SCREEN_SPECS/projects-grid.md`.  
No source edits in this Verifier pass.

## Forbidden Paths

Working-tree scan — **clean** for forbidden dirs (`services/`, `store/`, `api/`, `hooks/useQuery*`, `prisma/`, `data/`).  
`frontend/src/hooks/useCvs.ts` / `lib/projects.ts` — **unchanged** (consume only; `git diff` empty).

### projects-grid screen delta (allowed)

| Path | Allowed? |
|---|---|
| `frontend/src/app/dashboard/projects/page.tsx` | yes (thin wire → `ProjectsPage`) |
| `frontend/src/components/projects/**` (new grid/sheet/page + derive; minor lint cleanup on legacy `ProjectCard` / `CVMultiSelectionModal`) | yes |
| `frontend/src/locales/en.json`, `vi.json` (`projectsGrid.*`) | yes |

Imports of `projectsApi`, `useCvsPaginated`, `CVMultiSelectionModal` — **import only**, no hook/lib edits — **OK**.

### Branch hygiene WARN

Same working tree still carries prior-screen uncommitted deltas (today, jobs, cvs, shell i18n, Button Slot). Not a projects DoD fail — Gate 2 merge should isolate `projects` allowed_paths (or commit/split per screen).

## Logic Invariant

| Source | Path | Diff | Result |
|---|---|---|---|
| `useQuery({ queryKey: ["projects"], queryFn: projectsApi.getUserProjects })` | `lib/projects.ts` | none | unchanged |
| `useCvsPaginated({ limit: 100, … })` | `hooks/useCvs.ts` | none | unchanged |
| create / update / delete / add-to-cv / remove-from-cv | `lib/projects.ts` | none | unchanged |
| Cover / tech slice / search / linked CVs | `components/projects/projects-derive.ts` | new presentation-only | no API |

Hooks/contracts checked: **2**. Unchanged: **2**. Changed: **none**.

**Single-fetch rule:** one projects `useQuery` + one `useCvsPaginated` in `ProjectsPage`. Legacy `DashboardLayout` / stats strip / Modal create form not mounted — **OK**.  
Manage-CVs still reuses `CVMultiSelectionModal` (legacy Modal host) — **allowed by spec**.

## Type + Lint

- **tsc:** pass (`npm run type-check` — exit 0)
- **eslint:** pass (`npx eslint src/components/projects src/app/dashboard/projects/page.tsx --max-warnings 0` — exit 0)

## DoD

- [x] Card grid at `/dashboard/projects` — `grid-cols-1` / `lg:grid-cols-2` / `xl:grid-cols-3` gap-6
- [x] Cover — `imageUrl` http(s) `<img>` else initials via `projectCoverLetter`
- [x] Tech tags — max 4 + `+N` (`sliceTechTags` / `TECH_TAG_LIMIT`)
- [x] Linked CV badge — count / `Not linked`; optional filenames (limit 2 + overflow)
- [x] Empty state + Add project CTA (`ProjectsEmpty` + `FolderKanban` 48px)
- [x] loading (6 card skeletons with cover block) + error banner + Retry + filter-empty
- [x] Add/Edit via `ProjectFormSheet` (Sheet); delete via `ProjectDeleteDialog` (Dialog) — no `window.confirm`
- [x] Primary Add (toolbar) + card Edit visible; Manage CVs / Delete in ⋯
- [x] i18n `projectsGrid.*` en+vi via `t()`
- [x] responsive `sm` / `lg` / `xl` on grid
- [x] dark mode token classes (tech chips border-border, not pastel Badge)
- [x] projects screen files within allowed_paths
- [x] tsc + eslint pass

## States

| State | Finding |
|---|---|
| Loading | **Present** — 6 card skeletons (cover + lines); toolbar remains |
| Empty | **Present** — no projects, no search → `ProjectsEmpty` + Add |
| Filter empty | **Present** — "No projects match." + Clear search |
| Error | **Present** — "Couldn't load projects." + Retry; CVs failure does not blank grid |
| Success | **Present** — grid + Sheet/Dialog overlays |

## Slop Warnings

None on the live path (`ProjectsPage` tree): no equal KPI/stats strip, no gradient/glow, create/edit not Modal, Add/Edit not buried in ⋯ only.  
Legacy `ProjectForm.tsx` / `ProjectCard.tsx` remain on disk unused — **OK** per spec (optional cleanup).

## Responsive

- Grid: 1 → 2 → 3 at `lg` / `xl`; toolbar `sm:` flex — **OK** vs 640/1024/1280 intent.
- Sheet width overridden to `sm:w-[480px]` (base Sheet is 240px) — **OK**.

## A11y

- Add/Edit text buttons; Demo/GitHub/⋯ `aria-label`; skeletons `aria-busy`; linked state text badge (not color-only) — **OK**.
- **WARN:** tech remove control `aria-label={tech}` (name only) — usable but weak vs “Remove {tech}”.
- **WARN (process):** no authenticated before/after screenshots; no axe scan this pass.

## Recommendation

**APPROVE** — HUMAN GATE 2: commit **projects-grid** delta on `feat/ui-projects` (prefer without bundling today/jobs/cvs/shell leftovers), review, merge.

Optional: auth’d screenshot + axe; delete or quarantine unused `ProjectForm` / `ProjectCard`; tighten tech-chip remove aria-label.
