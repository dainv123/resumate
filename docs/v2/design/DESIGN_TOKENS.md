# Design Tokens

Foundation: **shadcn/ui new-york** + **Geist Sans**, HSL CSS variables (not oklch). Source: `frontend/src/app/globals.css` + `frontend/tailwind.config.ts`.

## Spacing
Scale: 4/8/12/16/24/32/48/64. Default gap: 16. Section gap: 32.

## Radius
Single source `--radius: 0.625rem` (10px). Derived scale (shadcn):

| token | formula | ~px | use |
|-------|---------|-----|-----|
| `--radius-sm` | `calc(var(--radius) * 0.6)` | 6 | input, button |
| `--radius-md` | `calc(var(--radius) * 0.8)` | 8 | tighter, menu |
| `--radius-lg` | `var(--radius)` | 10 | card |
| `--radius-xl` | `calc(var(--radius) * 1.4)` | 14 | dialog, sheet |

Tailwind: `rounded-sm` / `md` / `lg` / `xl`. Prefer `full` only for pills/avatars.

**Controls (new-york):** Button / Input / TabsTrigger use `rounded-md`. Card frames use `rounded-xl`. Do not force global `h1`/`body` px sizes — typography via utilities (`text-2xl tracking-tight`, `text-sm`, etc.).

## Typography
**App default:** Geist Sans via `geist` package (`GeistSans` on `<html>` / `<body>` in `layout.tsx`). CSS `--font-sans` → `var(--font-geist-sans)`.

**Legacy only (opt-in):** `.font-karla` / `.font-inter` / `.font-kristi`. Marketing heading sizes live under `.portfolio-legacy h1–h6` — **not** global.

Type scale (Tailwind `text-*`):
- display: 28px / 32 line / -0.02 tracking / 600
- h1: 20px / 28 / -0.01 / 600
- h2: 16px / 24 / 0 / 600
- h3: 14px / 20 / 0 / 600
- body: 14px / 20 / 0 / 400 (≈ shadcn `text-sm`)
- body-sm: 13px / 18 / 0 / 400
- caption: 12px / 16 / 0.01 / 500

Base layer: `body` → `bg-background text-foreground text-body` density; headings inherit font + `font-weight: 600`.

## Color (Tailwind CSS vars, light + dark)
shadcn/ui HSL convention (`--token: H S% L%`). Applied via `hsl(var(--token))`. **Keep HSL** — do not migrate to oklch in this redesign.

### Light
```css
--background: 0 0% 100%;
--foreground: 240 10% 3.9%;
--card: 0 0% 100%;
--card-foreground: 240 10% 3.9%;
--popover: 0 0% 100%;
--popover-foreground: 240 10% 3.9%;
--muted: 240 4.8% 95.9%;
--muted-foreground: 240 3.8% 46.1%;
--border: 240 5.9% 90%;
--input: 240 5.9% 90%;
--ring: 240 5.9% 10%;
--primary: 240 5.9% 10%;
--primary-foreground: 0 0% 98%;
--secondary: 240 4.8% 95.9%;
--secondary-foreground: 240 5.9% 10%;
--accent: 240 4.8% 95.9%;
--accent-foreground: 240 5.9% 10%;
--destructive: 0 84.2% 60.2%;
--destructive-foreground: 0 0% 98%;
--chart-1: 12 76% 61%;
--chart-2: 173 58% 39%;
--chart-3: 197 37% 24%;
--chart-4: 43 74% 66%;
--chart-5: 27 87% 67%;
--sidebar: 0 0% 98%;
--sidebar-foreground: 240 10% 3.9%;
--sidebar-primary: 240 5.9% 10%;
--sidebar-primary-foreground: 0 0% 98%;
--sidebar-accent: 240 4.8% 95.9%;
--sidebar-accent-foreground: 240 5.9% 10%;
--sidebar-border: 240 5.9% 90%;
--sidebar-ring: 240 5.9% 10%;
/* Stage semantic */
--stage-applied: 240 5% 64%;          /* neutral */
--stage-screening: 221 83% 53%;       /* blue */
--stage-interview: 38 92% 50%;        /* amber */
--stage-offer: 142 71% 45%;           /* green */
--stage-closed: 240 3.8% 46.1%;       /* muted */
```

### Dark
```css
--background: 240 10% 3.9%;
--foreground: 0 0% 98%;
--card: 240 10% 3.9%;
--card-foreground: 0 0% 98%;
--popover: 240 10% 3.9%;
--popover-foreground: 0 0% 98%;
--muted: 240 3.7% 15.9%;
--muted-foreground: 240 5% 64.9%;
--border: 240 3.7% 15.9%;
--input: 240 3.7% 15.9%;
--ring: 240 4.9% 83.9%;
--primary: 0 0% 98%;
--primary-foreground: 240 5.9% 10%;
--secondary: 240 3.7% 15.9%;
--secondary-foreground: 0 0% 98%;
--accent: 240 3.7% 15.9%;
--accent-foreground: 0 0% 98%;
--destructive: 0 62.8% 30.6%;
--destructive-foreground: 0 0% 98%;
--chart-1: 220 70% 50%;
--chart-2: 160 60% 45%;
--chart-3: 30 80% 55%;
--chart-4: 280 65% 60%;
--chart-5: 340 75% 55%;
--sidebar: 240 5.9% 10%;
--sidebar-foreground: 0 0% 98%;
--sidebar-primary: 224.3 76.3% 48%;
--sidebar-primary-foreground: 0 0% 100%;
--sidebar-accent: 240 3.7% 15.9%;
--sidebar-accent-foreground: 0 0% 98%;
--sidebar-border: 240 3.7% 15.9%;
--sidebar-ring: 240 4.9% 83.9%;
/* Stage semantic */
--stage-applied: 240 5% 64%;
--stage-screening: 217 91% 60%;
--stage-interview: 43 96% 56%;
--stage-offer: 142 69% 58%;
--stage-closed: 240 5% 64.9%;
```

### Token map
- background, foreground
- card, card-foreground
- popover, popover-foreground
- muted, muted-foreground
- border, input, ring
- primary, primary-foreground
- secondary, secondary-foreground
- accent, accent-foreground
- destructive, destructive-foreground
- chart-1 … chart-5
- sidebar, sidebar-foreground, sidebar-primary, sidebar-primary-foreground, sidebar-accent, sidebar-accent-foreground, sidebar-border, sidebar-ring
- Stage semantic:
  - stage-applied: neutral
  - stage-screening: blue
  - stage-interview: amber
  - stage-offer: green
  - stage-closed: muted

Utilities: `bg-popover`, `bg-sidebar`, `bg-chart-1`, etc. Match shadcn/ui theming docs; color space stays HSL.

### Badge semantic variants (`components/ui/badge.tsx`)
Map stage tokens — **solid fill**: `border` + `bg` = same stage color, `text` contrasts (white, except `warning` uses `foreground` on amber). **Every Badge shows a leading Lucide icon** (variant default, or explicit `icon`; pass `icon={null}` to hide). Stage badges use `jobApplicationStageIcon` (Send / Search / MessagesSquare / Trophy / XCircle).

| variant | token | typical use |
|---------|-------|-------------|
| `neutral` | stage-applied | Original CV |
| `info` | stage-screening | Analyze |
| `warning` | stage-interview | Cover letter |
| `success` | stage-offer | Tailor / Tailored |
| `muted` | stage-closed | Inactive |

Also: `default` · `secondary` · `destructive` · `outline`.

## Icon
Lucide. 16 in buttons, 18 in table rows, 20 in nav, 24 in headers.

## Density
Comfortable default. Compact toggle in Settings (row height 40→32).

## Motion
- fast: 120ms ease-out (hover)
- base: 200ms ease-out (dialog, sheet)
- slow: 300ms ease-out (route transition)
No spring physics. No bouncing.

## Breakpoints
sm=640, md=768, lg=1024, xl=1280, 2xl=1536.
Table full columns at >= xl. Card grid 1→2→3 cols at sm→lg→xl.
