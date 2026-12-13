# Screen Spec: settings

## Goal
Within 30 seconds a signed-in user opens Settings, updates profile or preferences (language · theme · density), checks plan/usage, and can export data or delete the account — without a nested `DashboardLayout` header, gradient plan hero, or a 4-equal usage KPI wall.

## shadcn components used
- button
- input
- label (optional; Input label OK)
- separator
- dialog (change password ≤ 3 fields; delete confirm)
- avatar (profile preview)
- skeleton
- sonner (or existing toast bridge — prefer `sonner` like other v2 screens)
- tabs **or** vertical section nav (see layout) — no new deps
- (native) `select` / radio group for language + theme + density — prefer native or existing primitives; **no** new npm packages

## Layout tree (ASCII)
```
Blueprint: settings form screen — NOT table/grid/dashboard.
NO nested DashboardLayout / page-level double header (shell chrome already).
NO page-wrapping white card that contains the whole screen.

Desktop (>= lg): side section nav + content
+------------------------------------------------------------------+
| Title "Settings"                                                 |
+--------------+---------------------------------------------------+
| Profile      |  [section panel]                                  |
| Preferences  |   heading · fields · primary action               |
| Plan & usage |                                                   |
| Privacy      |                                                   |
+--------------+---------------------------------------------------+

Below lg: horizontal scrollable section pills / tabs (same 4 sections),
then content full width.

Profile section:
+------------------------------------------------------------------+
| Avatar preview · Avatar URL                                      |
| Name                                                             |
| Email (readonly) · Account type · Member since                   |
| [Change password]  (email accounts only)                         |
|                                        [Save changes] ← primary  |
+------------------------------------------------------------------+

Preferences:
+------------------------------------------------------------------+
| Language (en / vi select)                                        |
| Auto-detect language (switch) · [Redetect]                       |
| Theme: Light | Dark | System  (same preference as shell)         |
| Density: Comfortable | Compact                                   |
+------------------------------------------------------------------+

Plan & usage:
+------------------------------------------------------------------+
| Plan  FREE (or stats.plan) — single row, NO gradient banner      |
| Usage — vertical labeled rows (not 4 equal cards):               |
|   CVs · Projects · Sub-projects · Tailored CVs                   |
| Features — compact muted list (optional; no emoji / no promo)    |
+------------------------------------------------------------------+

Privacy:
+------------------------------------------------------------------+
| Export data — outline button                                     |
| Delete account — destructive outline → Dialog                    |
| Privacy notice — body-sm muted                                   |
+------------------------------------------------------------------+

Dialogs:
- Change password: current · new · confirm  → Dialog (≤ 6 fields)
- Delete account: type DELETE confirm → Dialog

Forbidden: gradient plan hero, 4-equal usage KPI cards, nested
DashboardLayout, burying Save / Export / Delete in ⋯ only,
window.confirm, inventing billing/checkout APIs, emoji warnings.
```

## Component tree
```
app/dashboard/settings/page.tsx           ← wire-in (live route)
  thin: <SettingsPage /> only — remove nested DashboardLayout

components/settings/SettingsPage.tsx      ← auth + usersApi + composition
├── components/settings/SettingsNav.tsx   ← section switcher (side / pills)
├── components/settings/SettingsProfile.tsx
├── components/settings/SettingsPreferences.tsx
├── components/settings/SettingsPlan.tsx
├── components/settings/SettingsPrivacy.tsx
├── components/settings/ChangePasswordDialog.tsx
├── components/settings/DeleteAccountDialog.tsx
└── components/settings/settings-derive.ts  ← google-account detect, date format, density/theme helpers (pure)

Reuse (import only):
- useAuth / updateUser / logout — AuthContext
- useLanguage — LanguageContext
- useTheme + applyThemePreference + THEME_PREFERENCE_KEY — ThemeContext + layout (import from Topbar/nav-config; do not redesign shell)
- usersApi — lib/users.ts
```

**Path note for Gate 1b:** Live route is `/dashboard/settings`. Before PROMPT 4, Orchestrator must set:

`allowed_paths: [app/dashboard/settings/page.tsx, components/settings/**, locales/en.json, locales/vi.json, app/globals.css, components/layout/AppShell.tsx]`

- `app/globals.css` — only for `[data-density="compact"]` row-height tokens (40→32) per DESIGN_TOKENS.
- `AppShell.tsx` — only to read `resumate.density` on mount and set `document.documentElement.dataset.density` (mirror theme preference persist). No sidebar/nav redesign.

Nav already → `/dashboard/settings` — no `nav-config` href change.

## Data sources (READ-ONLY contract)
Builder must NOT invent billing endpoints or change shapes.

| Source | Path | Used for |
|---|---|---|
| `useAuth()` → `user`, `updateUser`, `logout` | `contexts/AuthContext.tsx` | Profile fields; post-delete logout |
| `usersApi.updateProfile` / `changePassword` / `getStats` / `deleteAccount` / `exportData` | `lib/users.ts` | Mutations + plan/usage |
| `useLanguage()` | `contexts/LanguageContext.tsx` | Language select, geo toggle, redetect, `t()` |
| `useTheme()` + `applyThemePreference` | `ThemeContext` + `components/layout/Topbar.tsx` export | Theme Light/Dark/System via existing `THEME_PREFERENCE_KEY` |
| `localStorage` density | client key `resumate.density` = `comfortable` \| `compact` | DESIGN_TOKENS compact density |
| `useRouter` | `next/navigation` | Redirect after account delete |

**Single-fetch rule:** one `usersApi.getStats` load (prefer `useQuery({ queryKey: ["user-stats"], queryFn: usersApi.getStats })` if React Query already in app — **same contract**, no shape change). Profile fields come from `useAuth().user` — do not re-fetch profile.

**Derive only:**
- **Google account:** existing heuristic `(user as any).googleId && !(user as any).password` → hide Change password (no new API field).
- **Member since:** format `user.createdAt` via locale-aware date (no hardcoded `en-US` only if `t`/locale available).
- **Theme preference:** read/write `THEME_PREFERENCE_KEY`; call `applyThemePreference` — do not fork a second theme store.
- **Density:** read/write `resumate.density`; set `document.documentElement.dataset.density`.

**Out of scope:** Stripe/billing upgrade CTA; avatar file upload (URL field only as today); CVSettingsModal; Portfolio/Interview prep prefs; changing AuthContext/ThemeContext contracts.

**i18n:** Copy below = `en` source. Prefer **extend existing `settings.*`** keys (already large) for matching strings; add new keys under `settings.*` for Theme / Density / section chrome / usage row labels as needed. Builder must not hardcode UI strings. Drop emoji from delete warning copy.

## State matrix
| State | Component behavior |
|---|---|
| Auth loading / no user yet | Profile section skeletons (avatar circle + 4 field lines). Nav visible. |
| Stats loading | Plan section: plan row + 4 usage row skeletons. Other sections usable. |
| Stats error | Plan section banner "Couldn't load usage." + **Retry**. Do not blank Profile/Preferences/Privacy. |
| Profile/password/export/delete mutation error | Toast with existing/error keys; keep form open. |
| Empty | N/A for account settings (authenticated). No fake empty state. |
| Success | Sections render; dialogs as needed. |

## Copy text
Exact strings (en) — reuse/extend `settings.*`:

**Chrome**
- Title: Settings
- Sections: Profile · Preferences · Plan & usage · Privacy

**Profile**
- Profile information (optional section h2)
- Avatar · Avatar URL hint (reuse)
- Name · Email · Account type · Google account / Email account · Member since
- Change password · Save changes

**Preferences**
- Interface language · Choose your preferred language… (reuse)
- Auto-detect language · description · Redetect language (reuse)
- Theme
- Light · Dark · System
- Density
- Comfortable · Compact
- Density hint: Compact shortens list and table rows.

**Plan & usage**
- Plan & usage
- Plan: `{{plan}}` (uppercase display OK via derive; no "Enjoy all features" promo)
- Usage labels: CVs · Projects · Sub-projects · Tailored CVs
- Features list (reuse unlimited… strings) — muted, no gradient

**Privacy**
- Export your data · description · Export data
- Delete account · description
- Privacy notice · body (reuse; no emoji)

**Change password dialog**
- Change password · Current / New / Confirm · Cancel · Update password · hints (reuse)

**Delete dialog**
- Delete account
- Body: Permanently delete your account and all associated data. This cannot be undone.
- Type DELETE to confirm
- Cancel · Delete account

**Toasts / errors** (reuse existing `settings.*` success/error keys where possible)
- Profile updated · Password changed · Data exported · Account deleted
- Couldn't load usage · Retry

**Error banner (stats)**
- Couldn't load usage.
- Retry

## UX rules to enforce
- ONE primary per Profile section: **Save changes**. Change password is secondary outline.
- Theme control must match shell (Light / Dark / System), not light↔dark toggle only.
- Density Compact → `data-density="compact"`; Comfortable clears or sets comfortable.
- Plan usage = labeled rows or dl — **not** four equal metric cards; **no** gradient plan banner.
- Password + delete = Dialog (field counts OK). No `window.confirm`.
- Remove nested `DashboardLayout`.
- Dark mode via tokens; destructive delete uses destructive variant, not color-only.
- Copy: direct, no exclamation, no emoji.
- a11y: section nav `aria-current`; dialogs labelled; icon-only controls need `aria-label`.

## DoD
- [ ] Settings at `/dashboard/settings` without nested DashboardLayout
- [ ] Four sections: Profile · Preferences · Plan & usage · Privacy
- [ ] Profile save + change-password Dialog (email accounts)
- [ ] Language + geo + redetect preserved
- [ ] Theme Light/Dark/System via existing preference key
- [ ] Density Comfortable/Compact + `data-density` + globals token
- [ ] Plan/usage without gradient or 4-KPI card strip
- [ ] Export data + Delete account Dialog (type DELETE)
- [ ] stats loading skeleton + stats error Retry
- [ ] i18n en+vi via `t()` (extend `settings.*`)
- [ ] responsive `sm` / `lg` / `xl` (side nav ≥ lg)
- [ ] dark mode
- [ ] no file outside allowed_paths
- [ ] tsc + eslint pass
