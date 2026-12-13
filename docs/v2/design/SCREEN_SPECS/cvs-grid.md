# Screen Spec: cvs-grid

## Goal
Within 30 seconds a signed-in user opens CVs, scans a 3-column card grid (preview · version · usage), opens a CV or uploads a new one — without wading through mode toggles and five equal header actions.

## shadcn components used
- card (token border/bg — interaction container only)
- button
- badge (version + Original/Tailored — token colors, not pastel light-only)
- input (search)
- dropdown-menu (card ⋯ + sort)
- dialog (upload host; rename confirm if needed)
- skeleton
- separator
- sonner (delete/export/upload toasts via existing action helpers)
- checkbox — native for optional multi-select (same rule as jobs-list)

## Layout tree (ASCII)
```
Blueprint: grid screen — 3-col cards, gap 24. NO page-level card wrapper.

+------------------------------------------------------------------+
| [Error banner + Retry]                                           |
+------------------------------------------------------------------+
| Sticky toolbar                                                   |
|  Title "CVs" · count                                             |
|  [All | Original | Tailored]     search     [Upload CV] ← primary|
+------------------------------------------------------------------+
| Card grid                                                        |
|  sm:1 · lg:2 · xl:3   gap-6                                      |
|  +----------------+  +----------------+  +----------------+      |
|  | [preview thumb]|  |                |  |                |      |
|  | filename       |  |                |  |                |      |
|  | v{n} · usage   |  |                |  |                |      |
|  | [Open]    [⋯]  |  |                |  |                |      |
|  +----------------+  +----------------+  +----------------+      |
+------------------------------------------------------------------+
| Pagination (prev/next) when hasNext/hasPrev                      |
+------------------------------------------------------------------+

Forbidden: 4-KPI strip above grid, gradient upload banners, burying
Upload in ⋯, dual pagination+infinite mode toggle above the fold,
list/grid chrome wars (grid is the v2 default — no list toggle in DoD).
```

## Component tree
```
app/dashboard/cv/page.tsx                 ← wire-in (live CVs route)
  thin: render <CvsPage /> only (drop legacy DashboardLayout header
  density / dead Quick Stats). Nested routes (create/[id]/edit) untouched.

components/cvs/CvsPage.tsx                ← queries + toolbar + grid
├── components/cvs/CvsToolbar.tsx         ← title, count, views, search, Upload
├── components/cvs/CvsViews.tsx           ← All | Original | Tailored
├── components/cvs/CvsGrid.tsx            ← responsive card grid
├── components/cvs/CvGridCard.tsx         ← thumb, version badge, usage, Open, ⋯
├── components/cvs/CvsEmpty.tsx           ← empty + Upload CTA
├── components/cvs/CvsUploadDialog.tsx    ← Dialog hosting existing upload UI
└── components/cvs/cvs-derive.ts          ← views filter, usage count, thumb initials

Reuse by **import only** (do not edit unless paths expand):
- `components/cv/CVUpload.tsx` inside CvsUploadDialog
- `hooks/useCvs.ts` → `useCvsPaginated`
- `hooks/useCVActions.ts` → delete / export / duplicate (optional secondary)
- `components/cv/RenameCvModal.tsx` for rename (optional; or Dialog in cvs/)

Do NOT mount legacy `CvManager` / `CVCard` as the screen body (duplicate
grids + yellow empty + density). Port needed behaviors into `components/cvs/**`.
```

**Path note for Gate 1b:** TASKS idealized `[app/(app)/cvs/**, components/cvs/**]`. Live route is `/dashboard/cv`. Before PROMPT 4, Orchestrator must set:

`allowed_paths: [app/dashboard/cv/page.tsx, components/cvs/**, locales/en.json, locales/vi.json]`

Nav already points CVs → `/dashboard/cv` — no `nav-config` change required.

## Data sources (READ-ONLY contract)
Builder must NOT change CV API shapes or invent thumbnail/usage endpoints.

| Source | Path | Used for |
|---|---|---|
| `useCvsPaginated({ page, limit: 12, search, sortBy, sortOrder })` | `frontend/src/hooks/useCvs.ts` | Card list, total count, pagination |
| `useCVActions()` / `cvApi.*` | existing hooks/lib | Secondary: delete, export, duplicate (same contracts as today) |
| `CVUpload` | `components/cv/CVUpload.tsx` | Upload dialog body (invalidate `cvs` queries on success — existing behavior) |
| `useRouter` / `Link` | `next/navigation` | Open → `/dashboard/cv/[id]`; Edit → `/dashboard/cv/[id]/edit`; Create fallback → `/dashboard/cv/create` |
| `useLanguage().t()` | `LanguageContext` | All chrome (`cvs.*` keys) |

**Single-fetch rule:** one `useCvsPaginated` at `CvsPage`. No second CV list query. Drop infinite-scroll mode from this screen (paginated only).

**Derive only:**
- **Preview thumb:** no PDF raster API. Render a square token face: initials from `parsedData.name` if present, else first two chars of `originalFileName`; lucide `FileText` as decorative fallback. Never invent `/thumb` URLs.
- **Version badge:** `cv.version` → label `v{version}`.
- **Usage count:** prefer `(cv.tailoredCvs ?? cv.tailoredVersions ?? []).length` when arrays exist on the list payload; else `cv.exportHistory?.length ?? 0`. Label: **Tailored** when using tailored-child count, **Exports** when falling back to exportHistory. Document which source was used in `cvs-derive` (single helper). Do not fake counts.
- **Views:** client filter on current page results is insufficient for server search — prefer: view `all` = no extra filter; `original` = `!isTailored`; `tailored` = `isTailored`. Apply **client-side on the current page’s `data`** (honest: pagination is per-page). Optional later: server filter if API gains query param — **out of scope** (no API change). Persist view in `localStorage` key `resumate.cvs.view`.
- **Search / sort:** pass through to `useCvsPaginated` (`search`, `sortBy`: `updatedAt` \| `createdAt` \| `originalFileName`, `sortOrder`: `ASC` \| `DESC`) — existing contract.

**Out of scope:** CV detail/edit/create page redesign; AI Wizard / Settings / Export-all header wall; compare mode; portfolio linking; inventing usage analytics.

**i18n:** Copy below = `en` source. Wire `cvs.*` in `en.json` + `vi.json` via `t()`.

## State matrix
| State | Component behavior |
|---|---|
| Loading | Toolbar visible (Upload disabled optional); **6** card-shaped skeletons in grid. No empty flash. |
| Empty | `data.length === 0` and not loading and not error (and search/view not the cause — if search active show filter-empty): centered `FileText` 48px, h2 + body-sm, one CTA **Upload CV**. |
| Filter empty | Page has total&gt;0 or search non-empty but current `data` after view filter is empty: "No CVs match." + Clear search/view. |
| Error | Query `isError`: banner "Couldn't load CVs." + **Retry**. No `alert()`. |
| Success | Grid + pagination when `totalPages > 1`. |

## Copy text
Exact strings (en) → `cvs.*`:

**Toolbar**
- Title: CVs
- Count: `{{count}} CVs`
- Upload CV (primary)

**Views**
- All
- Original
- Tailored

**Search**
- Placeholder: Search CVs…

**Sort (dropdown)**
- Sort
- Updated
- Created
- Name
- Ascending / Descending (or single toggle Asc/Desc)

**Card**
- Version badge: `v{{version}}`
- Usage: `{{count}} tailored` \| `{{count}} exports` (match derive source)
- Status: Original \| Tailored
- Open (primary on card)
- More actions (aria)

**Row/menu secondary**
- Edit
- Rename
- Duplicate
- Export
- Delete
- Tailor (→ `/dashboard/job-tailor?cvId=`)

**Empty**
- Title: No CVs yet
- Body: Upload a CV to get started.
- CTA: Upload CV

**Filter empty**
- No CVs match.
- Clear filters

**Error**
- Couldn't load CVs.
- Retry

**Upload dialog**
- Title: Upload CV
- (body from existing CVUpload; keep its i18n if already keyed — do not hardcode new EN in the upload child)

**Pagination**
- Previous
- Next
- Page {{page}} of {{totalPages}}

## UX rules to enforce
- Grid screen: 1 / 2 / 3 cols at `sm` / `lg` / `xl`, gap-6 (Blueprint).
- ONE toolbar primary: **Upload CV**. Card primary: **Open** (not only in ⋯).
- Preview thumb is abstract initials face — not a fake screenshot.
- Version + usage visible on every card (DoD); usage may be `0`.
- Dense legacy chrome (infinite toggle, Export All, Settings, AI Wizard) **off this screen’s first viewport**. Deep links still work if user navigates elsewhere.
- Dark mode via tokens; no light-only purple/blue status pills.
- Copy: direct, no exclamation, no emoji.
- a11y: focus-visible, contrast, checkbox labels if multi-select kept; don’t use color alone for Original vs Tailored (badge text required).

## DoD
- [ ] Card grid at `/dashboard/cv` (1/2/3 cols) with new `components/cvs/**` chrome
- [ ] Preview thumb (initials / file face — no new thumb API)
- [ ] Version badge (`v{n}`)
- [ ] Usage count (tailored children or exportHistory fallback)
- [ ] Empty state with Upload CTA
- [ ] loading + error (+ filter-empty) per matrix
- [ ] Primary Upload + card Open visible
- [ ] i18n en+vi via `t()` / `cvs.*`
- [ ] responsive 640 / 1024 / 1280 (`sm` / `lg` / `xl`)
- [ ] dark mode
- [ ] no file outside allowed_paths (after path extension)
- [ ] tsc + eslint pass
