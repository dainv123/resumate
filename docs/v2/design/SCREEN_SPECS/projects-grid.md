# Screen Spec: projects-grid

## Goal
Within 30 seconds a signed-in user opens Projects, scans a 3-column card grid (cover · tech tags · linked-CV badge), adds or edits a project, and links CVs — without a second nested page header or an 8-field modal blocking the viewport.

## shadcn components used
- card (token border/bg — interaction container)
- button
- badge (tech tags + linked-CV count — token colors, dark-mode safe)
- input (search)
- sheet (**required** for create/edit — form has &gt; 6 fields; global rule forbids Modal)
- dialog (delete confirm; optional manage-CVs host if not Sheet)
- dropdown-menu (card ⋯)
- skeleton
- separator
- sonner (create/update/delete toasts)

## Layout tree (ASCII)
```
Blueprint: grid screen — 3-col cards, gap 24. NO page-level card wrapper.
NO nested DashboardLayout header (shell already provides chrome).

+------------------------------------------------------------------+
| [Error banner + Retry]                                           |
+------------------------------------------------------------------+
| Sticky toolbar                                                   |
|  Title "Projects" · count                                        |
|  search                          [Add project] ← ONE primary CTA |
+------------------------------------------------------------------+
| Card grid                                                        |
|  sm:1 · lg:2 · xl:3   gap-6                                      |
|  +----------------+  +----------------+  +----------------+      |
|  | [cover image]  |  |                |  |                |      |
|  | name · role    |  |                |  |                |      |
|  | tech tags…     |  |                |  |                |      |
|  | [N CVs] badge  |  |                |  |                |      |
|  | [Edit]    [⋯]  |  |                |  |                |      |
|  +----------------+  +----------------+  +----------------+      |
+------------------------------------------------------------------+

Sheet (create/edit) from right:
+---------------------------+
| Add project / Edit project|
| name, role, techStack,    |
| description, results,     |
| demo, github, imageUrl    |
| [Cancel] [Save]           |
+---------------------------+

Forbidden: 3–4 equal KPI/stats strip above the grid, gradient promo,
burying Add project in ⋯, `window.confirm` for delete, create/edit in
a centered Modal (field count &gt; 6).
```

## Component tree
```
app/dashboard/projects/page.tsx           ← wire-in (live route)
  thin: <ProjectsPage /> only — remove nested layout/DashboardLayout

components/projects/ProjectsPage.tsx      ← queries + mutations + composition
├── components/projects/ProjectsToolbar.tsx
├── components/projects/ProjectsGrid.tsx
├── components/projects/ProjectGridCard.tsx  ← cover, tech tags, linked badge, Edit, ⋯
├── components/projects/ProjectsEmpty.tsx
├── components/projects/ProjectFormSheet.tsx ← Sheet wrapping form fields
├── components/projects/ProjectDeleteDialog.tsx
├── components/projects/projects-derive.ts  ← search filter, cover fallback, tech chip limit
└── (reuse) CVMultiSelectionModal.tsx       ← manage linked CVs (import; restyle optional)

May refactor existing `ProjectForm.tsx` / `ProjectCard.tsx` **in place**
under `components/projects/**` (allowed) OR replace with GridCard + FormSheet
and leave old files unused — prefer replace/wire new names; delete unused
only if Orchestrator agrees (optional; not required for DoD).

Do NOT keep the legacy stats strip (total / linked / tech counts as equal cards).
```

**Path note for Gate 1b:** TASKS idealized `[app/(app)/projects/**, components/projects/**]`. Live route is `/dashboard/projects`. Before PROMPT 4, Orchestrator must set:

`allowed_paths: [app/dashboard/projects/page.tsx, components/projects/**, locales/en.json, locales/vi.json]`

Nav already → `/dashboard/projects` — no `nav-config` change.

## Data sources (READ-ONLY contract)
Builder must NOT invent project endpoints or change shapes.

| Source | Path | Used for |
|---|---|---|
| `useQuery({ queryKey: ["projects"], queryFn: projectsApi.getUserProjects })` | `@tanstack/react-query` + `lib/projects.ts` | Card list |
| `useCvsPaginated({ limit: 100, … })` | `hooks/useCvs.ts` | Resolve `cvIds` → filenames for linked badge / manage-CVs modal |
| `projectsApi.createProject` / `updateProject` / `deleteProject` | `lib/projects.ts` | Sheet save + delete (existing mutations) |
| `CVMultiSelectionModal` + existing add/remove CV project APIs | `components/projects/CVMultiSelectionModal.tsx` + `projectsApi` | Manage linked CVs |
| `useRouter` / `Link` | next | External demo/github links (`target=_blank` + rel) |
| `useLanguage().t()` | LanguageContext | Chrome via `projectsGrid.*` (or extend existing `projects.*` keys — prefer new `projectsGrid.*` for v2 strings to avoid fighting legacy page copy) |

**Single-fetch rule:** one projects `useQuery` + one `useCvsPaginated` at `ProjectsPage`. Pass lists down as props.

**Derive only:**
- **Cover image:** if `project.imageUrl` is a non-empty http(s) URL, show `<img>` (object-cover). Else placeholder face: first letter of `name` on muted token square (or lucide `FolderKanban`) — **no** stock photo CDN / no invent upload API in this screen (imageUrl remains a text field in the form as today).
- **Tech tags:** `techStack` — show up to **4** chips; if more, `+N` caption. Empty stack → muted "No tech tags".
- **Linked CV badge:** `project.cvIds.length` → badge `{{count}} CVs` / `Not linked` when 0. Optional: show up to 2 filenames from CV list match; overflow `+N`. Do not invent link counts.
- **Search:** client filter on `name`, `role`, `techStack`, `description` (projects API has no search param today).

**Out of scope:** Project detail route; regenerating bullets UI polish beyond existing API if already on form; portfolio publish; KPI/stats strip.

**i18n:** Copy below = `en` source. Wire `projectsGrid.*` (recommended) or carefully reuse `projects.*` — Builder must not hardcode UI strings.

## State matrix
| State | Component behavior |
|---|---|
| Loading | Toolbar visible; **6** card-shaped skeletons (cover block + lines). No spinner-only. |
| Empty | `projects.length === 0` after load, no search: centered `FolderKanban` 48px, h2 + body-sm, CTA **Add project**. |
| Filter empty | Search yields 0 but list non-empty: "No projects match." + Clear search. |
| Error | Projects query `isError`: banner "Couldn't load projects." + **Retry**. CVs query error: still show projects; manage-CVs may show inline warn — do not blank the grid. |
| Success | Grid; Sheet/Dialog overlays as needed. |

## Copy text
Exact strings (en) → `projectsGrid.*`:

**Toolbar**
- Title: Projects
- Count: `{{count}} projects`
- Add project (primary)
- Search placeholder: Search projects…

**Card**
- Linked badge: `{{count}} CVs` · `Not linked`
- Tech overflow: `+{{count}}`
- No tech tags
- Edit (primary on card)
- More actions (aria)
- Demo · GitHub (if URLs present — can be icon buttons with aria-labels)

**Menu secondary**
- Manage CVs
- Delete
- (Edit may also live in ⋯ but must remain visible as primary)

**Empty**
- Title: No projects yet
- Body: Add a project to reuse across CVs.
- CTA: Add project

**Filter empty**
- No projects match.
- Clear search

**Error**
- Couldn't load projects.
- Retry

**Sheet**
- Add project / Edit project (titles)
- Field labels: reuse existing `projects.form.*` if present; otherwise add under `projectsGrid.form.*` (Name, Role, Tech stack, Description, Results, Demo link, GitHub link, Image URL)
- Save · Cancel

**Delete dialog**
- Title: Delete project?
- Body: This cannot be undone.
- Delete · Cancel

**Toasts** (or reuse existing projects success/error keys)
- Project saved
- Project deleted
- Couldn't save / Couldn't delete

## UX rules to enforce
- Grid: 1 / 2 / 3 cols at `sm` / `lg` / `xl`, gap-6.
- ONE toolbar primary: **Add project**. Card primary: **Edit** (opens Sheet). Manage CVs / Delete in ⋯ (or Manage as secondary text button — never hide Add/Edit in ⋯ only).
- Create/edit = **Sheet**, not Modal (form &gt; 6 fields).
- Delete = Dialog confirm — no `window.confirm`.
- Cover: real `imageUrl` or initials placeholder — no fake Unsplash.
- Drop equal-width stats/KPI strip.
- Dark mode via tokens; tech badges not light-only pastels.
- Copy: direct, no exclamation, no emoji.
- a11y: focus-visible; icon-only Demo/GitHub need `aria-label`; linked state not color-only.

## DoD
- [ ] Card grid at `/dashboard/projects` (1/2/3 cols) with v2 chrome
- [ ] Cover image (`imageUrl` or placeholder)
- [ ] Tech tags (max 4 + overflow)
- [ ] Linked CV badge (count / not linked; optional filenames)
- [ ] Empty state with Add project CTA
- [ ] loading skeletons + error + Retry (+ search empty)
- [ ] Add/Edit via Sheet; delete via Dialog
- [ ] Primary Add + card Edit visible
- [ ] i18n en+vi via `t()`
- [ ] responsive `sm` / `lg` / `xl`
- [ ] dark mode
- [ ] no file outside allowed_paths (after path extension)
- [ ] tsc + eslint pass
