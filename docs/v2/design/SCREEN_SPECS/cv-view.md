# Screen Spec: cv-view

## Goal
Within 30 seconds a signed-in user opens `/dashboard/cv/[id]`, sees the CV preview + primary **Edit**, can export / tailor / rename / delete — without a nested `DashboardLayout` header, full-page gray error wall, or burying Edit in a weak sidebar stack.

## shadcn components used
- button
- card
- badge
- skeleton
- separator
- dialog (delete confirm; rename if rebuilt)
- dropdown-menu (optional: export formats)
- sonner (toasts)
- **no** new npm packages

## Layout tree (ASCII)
```
Blueprint: detail + right rail (like workspace, without CRM fiction).
NO nested DashboardLayout / double page header (shell breadcrumb already).

+------------------------------------------------------------------+
| [Error banner + Retry]  (load failed)                            |
+------------------------------------------------------------------+
| Toolbar                                                          |
|  Title "CV" · filename · Badge Original|Tailored                 |
|  [Edit] ← primary          [Tailor] [Export ▾] [⋯ Rename/Delete] |
+------------------------------------------------------------------+
| Main (lg: 2/3)              |  Rail (lg: 1/3)                    |
|  CV preview (Card)          |  Actions Card (secondary list)     |
|  shape-correct skeleton     |  Relationships Card                |
|                             |  Metadata Card                     |
+------------------------------------------------------------------+
| < lg: Actions sheet/stack above preview or sticky bottom Edit    |
+------------------------------------------------------------------+

Forbidden: emoji tips, gradient icons, 4-KPI strip, burying Edit in ⋯,
full-page spinner blanking shell, inventing Jobs stage UI,
rewriting getCvWithRelatedData / export payload shapes.
```

## Component tree
```
app/dashboard/cv/[id]/page.tsx          ← thin wire → <CvViewPage />

components/cv-view/CvViewPage.tsx       ← useQuery + mutations + composition
├── CvViewToolbar.tsx                   ← title, badges, primary Edit, export
├── CvViewPreview.tsx                   ← wraps existing CVDisplay (import)
├── CvViewRail.tsx                      ← actions + relationships + metadata Cards
├── CvViewEmpty.tsx                     ← rare empty / no parse
├── CvViewDeleteDialog.tsx              ← Dialog replace DeleteConfirmationModal chrome
├── cv-view-derive.ts                   ← type badge, related counts, action visibility
└── (reuse import, prefer no edit)
      CVDisplay — preview only (showActions=false)
      TemplateConfigModal, JobDescriptionModal, MatchingAnalysisModal,
      CoverLetterModal, RenameCvModal — open via state; do not rewrite APIs
```

**Path note for Gate 1b:** Live route is `/dashboard/cv/[id]` (not `app/(app)/cvs/[id]`). Before PROMPT 4:

`allowed_paths: [app/dashboard/cv/[id]/page.tsx, components/cv-view/**, locales/en.json, locales/vi.json, components/layout/Topbar.tsx]`

- Import `@/components/cv/CVDisplay` and existing modals **without** editing those packages unless a later DECISION expands paths for a token-only pass on `CVDisplay.tsx`.
- Rebuild Actions / Relationships / Metadata chrome inside `cv-view/**` (do not keep gray `CVActions` box as the v2 rail).
- `Topbar.tsx` — optional: breadcrumb for `/dashboard/cv/[uuid]` shows truncated id or `shell.breadcrumb.cvView` (“Detail”); filename stays page subtitle.

## Data sources (READ-ONLY contract)
Builder must NOT change `cvApi` shapes.

| Source | Path | Used for |
|---|---|---|
| `useParams().id` | next | CV id |
| `useQuery({ queryKey: ["cv", id], queryFn: () => cvApi.getCvWithRelatedData(id) })` | `@tanstack/react-query` + `lib/cv.ts` | Load detail + related (JD, analysis, cover, tailored links) |
| `cvApi.deleteCv` / `duplicateCv` / `updateCv` (rename) / export helpers | same | Mutations — same call sites as today |
| `useLanguage().t()` | LanguageContext | Chrome via `cvView.*` (extend; reuse `cv.*` / `common.*` where exact match) |
| `useRouter` / `Link` | next | Edit → `/dashboard/cv/[id]/edit`; Tailor → `/dashboard/job-tailor?cvId=`; Back → `/dashboard/cv` |

**Single-fetch rule:** one `useQuery(["cv", id])` with **`getCvWithRelatedData`** (not `getCvById` — detail needs related fields).

**Derive only:**
- **Type badge:** `isTailored` → Tailored / Original.
- **Action visibility:** Job Description / Matching / Cover Letter buttons only when related data present (same conditions as today’s `CVActions`).
- **Relationship counts:** `tailoredCvs` / `originalCv` presence for rail summary — no new API.
- **Filename:** `cv.originalFileName`.

**Out of scope:** Rewrite `CVDisplay` layout engine; template gallery redesign; compare page; create wizard; Portfolio; changing export request/response shapes.

**i18n:** Copy below = `en` source. Wire `cvView.*`. **No hardcoded EN/VI in new components.** Prefer `sonner` for toasts (align with other v2 screens).

## State matrix
| State | Component behavior |
|---|---|
| Loading | Toolbar visible (title skeleton OK); preview + rail **shape-correct skeletons** (not full-page only). |
| Error | Banner "Couldn't load CV." + **Retry** + secondary Back to CVs. |
| Empty / missing parse | Preview empty Card + CTA Edit or Back; rail still shows Delete/Edit if CV entity exists. |
| Ready | Preview + rail; primary **Edit**. |
| Deleting | Delete Dialog confirm; button loading; on success navigate `/dashboard/cv`. |
| Exporting | Disable export controls or show loading on clicked format; toast on failure (reuse existing messages). |
| Mutation error | Toast; stay on page. |

## Copy text
Exact strings (en) → `cvView.*`:

**Toolbar**
- Title: CV
- Edit · Tailor · Export · Rename · Delete
- Badges: Original · Tailored

**Rail**
- Actions · Relationships · Details
- Export PDF · Word · ATS · Custom PDF
- View job description · Matching analysis · Cover letter
- Duplicate

**Empty / error**
- Couldn't load CV. · Retry · Back to CVs
- No preview available. · Edit CV

**Delete dialog**
- Delete this CV? · Body: This cannot be undone. · Delete · Cancel

**Toasts** — reuse `dashboard.deleteCvSuccess` / `cv.renameSuccess` / export failure keys when identical; else `cvView.toast.*`.

## UX rules to enforce
- ONE primary: **Edit** (toolbar). Export / Tailor secondary outline. Delete destructive (Dialog, not `window.confirm`).
- Remove nested `DashboardLayout`.
- Do not hide Edit in ⋯.
- Dark mode tokens; focus-visible; no color-only Original/Tailored (Badge + text).
- Responsive: stack rail above or below preview below `lg`; sticky Edit on small screens OK.
- Copy: direct, no exclamation, no emoji.

## DoD
- [ ] `/dashboard/cv/[id]` without nested DashboardLayout
- [ ] Load via existing `getCvWithRelatedData`; mutations/exports unchanged
- [ ] Primary Edit visible; delete via Dialog
- [ ] Loading skeletons + error Retry
- [ ] Rail Cards (actions / relationships / metadata) — shadcn Card/Badge/Button
- [ ] i18n en+vi via `t()` (`cvView.*`)
- [ ] responsive `sm` / `lg` / `xl`
- [ ] dark mode
- [ ] no file outside allowed_paths
- [ ] tsc + eslint pass
