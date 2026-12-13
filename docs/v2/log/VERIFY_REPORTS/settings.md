# VERIFY: settings

## Status: PASS-WITH-WARNINGS

Branch: `feat/ui-settings` (working tree; screen source not yet committed). Spec: `docs/v2/design/SCREEN_SPECS/settings.md`.  
No source edits in this Verifier pass.

## Forbidden Paths

Working-tree scan — **clean** for forbidden dirs (`services/`, `store/`, `api/`, `hooks/useQuery*`, `prisma/`, `data/`).  
`frontend/src/lib/users.ts` / `contexts/**` — **unchanged** (consume only; no diff under those paths for this verify).

### settings screen delta (allowed)

| Path | Allowed? |
|---|---|
| `frontend/src/app/dashboard/settings/page.tsx` | yes (thin wire → `SettingsPage`) |
| `frontend/src/components/settings/**` (9 files) | yes |
| `frontend/src/locales/en.json`, `vi.json` (`settings.*` extended) | yes |
| `frontend/src/app/globals.css` (`--row-height` + `[data-density=compact]`) | yes |
| `frontend/src/components/layout/AppShell.tsx` (density persist on mount) | yes |

Imports of `usersApi`, `useAuth`, `useLanguage`, `useTheme`, `applyThemePreference` / `THEME_PREFERENCE_KEY` — **import only** — **OK**.

### Branch hygiene WARN

Same working tree still carries prior-screen uncommitted deltas (today, jobs, cvs, projects, shell i18n, Button Slot). `AppShell` also shows shell error-copy i18n from earlier foundation work, not only density — isolate density + settings paths for the settings PR. Not a settings DoD fail.

## Logic Invariant

| Source | Path | Diff | Result |
|---|---|---|---|
| `useAuth()` user / updateUser / logout | `contexts/AuthContext.tsx` | none | unchanged |
| `usersApi.updateProfile` / `changePassword` / `getStats` / `deleteAccount` / `exportData` | `lib/users.ts` | none | unchanged |
| `useQuery({ queryKey: ["user-stats"], queryFn: usersApi.getStats })` | consume | presentation | same contract |
| Theme L/D/System | `THEME_PREFERENCE_KEY` + `applyThemePreference` | none (reuse) | unchanged |
| Density | `resumate.density` + `data-density` | client-only | no API |

Hooks/contracts checked: **usersApi + auth + theme preference**. Changed: **none**.

**Single-fetch rule:** one stats query in `SettingsPage`; profile from `useAuth().user` — **OK**.  
No nested `DashboardLayout` — **OK**.

## Type + Lint

- **tsc:** pass (`npm run type-check` — exit 0)
- **eslint:** pass (`npx eslint src/components/settings src/app/dashboard/settings/page.tsx src/components/layout/AppShell.tsx --max-warnings 0` — exit 0)

## DoD

- [x] `/dashboard/settings` without nested DashboardLayout
- [x] Four sections: Profile · Preferences · Plan & usage · Privacy (`SettingsNav` + section panels)
- [x] Profile save + Change password Dialog (hidden for Google heuristic)
- [x] Language + geo switch + redetect preserved
- [x] Theme Light/Dark/System via `applyThemePreference`
- [x] Density Comfortable/Compact + `data-density` + globals `--row-height` 40→32
- [x] Plan/usage — single plan row + labeled `dl` rows (no gradient / no 4-KPI cards)
- [x] Export data + Delete account Dialog (type `DELETE`)
- [x] stats loading skeletons + stats error + Retry
- [x] i18n en+vi via `t()` (`settings.*`)
- [x] responsive side nav ≥ `lg`; pills/scroll below
- [x] dark mode token classes
- [x] files within allowed_paths
- [x] tsc + eslint pass

## States

| State | Finding |
|---|---|
| Auth loading | **Present** — profile skeletons when no user yet |
| Stats loading | **Present** — plan row + 4 usage skeletons |
| Stats error | **Present** — "Couldn't load usage." + Retry; other sections usable |
| Mutation error | **Present** — toasts; dialogs stay open |
| Empty | N/A (authenticated settings) — **OK** |
| Success | **Present** — sections + dialogs |

## Slop Warnings

None on live path: no gradient plan hero, no 4-equal usage cards, no `window.confirm`, Save/Export/Delete visible (not ⋯-only).

## Responsive

- `lg:flex-row` + `lg:w-48` side nav; horizontal scroll pills below `lg` — **OK** vs 640/1024/1280 intent.

## A11y

- Section nav `aria-current="page"`; theme/density `radiogroup` / `aria-checked`; geo `role="switch"`; dialogs titled — **OK**.
- **WARN (process):** no authenticated before/after screenshots; no axe scan this pass.
- **WARN:** compact density tokens exist (`--row-height` / `--row-pad`) but most app lists/tables may not consume them yet — control + documentElement wiring meet DoD; broader chrome adoption is follow-up.

## Recommendation

**APPROVE** — HUMAN GATE 2: commit **settings** delta on `feat/ui-settings` (prefer without bundling today/jobs/cvs/projects leftovers; keep AppShell density + minimal shell-error i18n if already required), review, merge.

Optional: auth’d screenshot + axe; apply `--row-height` to shared table/list primitives so Compact is visibly global.
