# Screen Spec: cv-edit

## Goal
Within 30 seconds a signed-in user opens `/dashboard/cv/[id]/edit`, sees the CV filename + sectioned parsed-data form, edits fields, and saves — without a nested `DashboardLayout` header, full-page spinner, emoji tip strip, or hardcoded Vietnamese chrome.

## shadcn components used
- button
- input / textarea (via form editor)
- skeleton
- separator
- sonner (save toasts)
- dialog (optional unsaved-discard confirm — replace any `window.confirm` in editor path)
- (optional) sheet — only if a secondary panel is needed; **not** for the main multi-section form (form stays on-page)
- **no** new npm packages

## Layout tree (ASCII)
```
Blueprint: long-form editor — sticky footer actions (like Jobs bulk bar).
NO nested DashboardLayout / double page header (shell breadcrumb already).

+------------------------------------------------------------------+
| [Error banner + Retry]  (load failed)                            |
+------------------------------------------------------------------+
| Sticky toolbar                                                   |
|  Title "Edit CV" · filename                                      |
|  [Preview]                         [Cancel] [Save] ← primary Save|
+------------------------------------------------------------------+
| Optional section nav (>= lg)  |  Form body                       |
|  Contact                      |  Dynamic sections (collapse)     |
|  Experience                   |                                  |
|  Education …                  |                                  |
+------------------------------------------------------------------+
| Sticky footer (editing only): dirty hint · [Cancel] [Save]       |
+------------------------------------------------------------------+

Forbidden: emoji tip copy, gradient icons, burying Save in ⋯,
full-page spinner blanking shell, inventing new CV schema fields,
rewriting update payload shape.
```

## Component tree
```
app/dashboard/cv/[id]/edit/page.tsx     ← thin wire → <CvEditPage />

components/cv-edit/CvEditPage.tsx       ← useQuery + updateMutation + composition
├── components/cv-edit/CvEditToolbar.tsx
├── components/cv-edit/CvEditFooter.tsx  ← sticky save/cancel
├── components/cv-edit/CvEditEmpty.tsx   ← rare: no parsedData
├── components/cv-edit/cv-edit-derive.ts ← section ids from formData keys; dirty compare
└── (reuse) DynamicFormEditor
      Prefer: restyle/i18n **in place** under components/cv/DynamicFormEditor.tsx
      (allowed for this task) — keep onUpdate(path, value) contract.
      Do NOT remount EditCVModal.
```

**Path note for Gate 1b:** Live route is `/dashboard/cv/[id]/edit`. Before PROMPT 4:

`allowed_paths: [app/dashboard/cv/[id]/edit/page.tsx, components/cv-edit/**, components/cv/DynamicFormEditor.tsx, locales/en.json, locales/vi.json, components/layout/Topbar.tsx]`

- `DynamicFormEditor.tsx` — token + i18n pass only (remove hardcoded VI strings / `confirm()`); no API.
- `Topbar.tsx` — optional: breadcrumb item shows CV filename when path is `/dashboard/cv/[id]/edit` (query/cache not required; filename can stay page subtitle if Topbar skip).

## Data sources (READ-ONLY contract)
Builder must NOT change `cvApi` shapes.

| Source | Path | Used for |
|---|---|---|
| `useParams().id` | next | CV id |
| `useQuery({ queryKey: ["cv", id], queryFn: () => cvApi.getCvById(id) })` | `@tanstack/react-query` + `lib/cv.ts` | Load |
| `useMutation` → `cvApi.updateCv(id, data)` | same | Save `parsedData` (+ existing version/isTailored/tailoredForJob/improvementNotes passthrough as today) |
| `useLanguage().t()` | LanguageContext | Chrome via `cvEdit.*` (extend; reuse `common.save` / `cv.*` where exact match) |
| `useRouter` / `Link` | next | Back to detail `/dashboard/cv/[id]`; Preview → same or `/dashboard/cv/[id]` |

**Single-fetch rule:** one `useQuery(["cv", id])` in `CvEditPage`. Local `formData` state cloned from `cv.parsedData` on load (same as today).

**Derive only:**
- **Sections list:** top-level keys of `formData` (contact first if present) for optional side nav / jump links — no new schema.
- **Dirty:** shallow/JSON compare `formData` vs last-loaded `parsedData` to enable Cancel discard Dialog and disable Save when clean (optional but preferred).
- **Filename subtitle:** `cv.originalFileName`.

**Out of scope:** Template picker; export from this page; AI rewrite; compare mode; create-CV wizard; changing `parsedData` TypeScript contract; Portfolio.

**i18n:** Copy below = `en` source. Wire `cvEdit.*` (+ DynamicFormEditor strings). **No hardcoded VI/EN in components.** Drop the footer tip emoji line or replace with neutral `cvEdit.footer.hint`.

## State matrix
| State | Component behavior |
|---|---|
| Loading | Toolbar visible (title skeleton OK); **form-shaped skeletons** (3–5 collapse blocks). No centered full-page spinner. |
| Error | Banner "Couldn't load CV." + **Retry** + secondary Back to CVs. No blank shell. |
| Not found / empty parsedData | Empty: icon 48px, h2 + body, CTA Back to CV detail. |
| Editing | Form editable; sticky Save primary; Cancel exits edit or discards dirty. |
| Saving | Save button loading; disable double-submit. |
| Success | Toast; keep edit mode **or** stay editing (prefer **stay editing** + toast — less confusion than flipping to read-only). Spec: after save, remain editable; clear dirty baseline. |
| Mutation error | Toast; keep form open with values. |

## Copy text
Exact strings (en) → `cvEdit.*`:

**Toolbar**
- Title: Edit CV
- Preview
- Save · Cancel

**Footer**
- Hint (optional, no emoji): Changes save to this CV version.
- Save · Cancel

**Empty / error**
- Couldn't load CV. · Retry · Back to CVs
- No editable data on this CV. · Open CV

**Toasts** (reuse `dashboard.updateCvSuccess` if identical; else `cvEdit.toast.saved` / `cvEdit.toast.saveFailed`)

**Discard dialog** (if dirty Cancel)
- Discard changes? · Body: Unsaved edits will be lost. · Discard · Keep editing

**DynamicFormEditor** (replace hardcoded VI)
- Add · Remove · Add field · Contact · section titles from keys (title-case) OK if derived; action labels via `t()`.

## UX rules to enforce
- ONE primary: **Save** (toolbar and/or sticky footer — same action). Preview secondary outline.
- Remove nested `DashboardLayout`.
- Preview: prefer `Link`/`router.push` to `/dashboard/cv/[id]` (same tab); `target=_blank` optional with `rel` — no `window.open` required.
- Replace `window.confirm` in DynamicFormEditor with Dialog.
- Dark mode tokens; focus-visible; no color-only dirty state (use text “Unsaved” if shown).
- Copy: direct, no exclamation, no emoji.
- Responsive: stack section nav above form below `lg`.

## DoD
- [ ] `/dashboard/cv/[id]/edit` without nested DashboardLayout
- [ ] Load via existing `getCvById`; save via existing `updateCv` payload fields
- [ ] Sticky Save/Cancel; Preview visible
- [ ] Loading skeletons + error Retry + empty parsedData state
- [ ] DynamicFormEditor token/i18n pass (no hardcoded VI; no `confirm()`)
- [ ] i18n en+vi via `t()` (`cvEdit.*`)
- [ ] responsive `sm` / `lg` / `xl`
- [ ] dark mode
- [ ] no file outside allowed_paths
- [ ] tsc + eslint pass
