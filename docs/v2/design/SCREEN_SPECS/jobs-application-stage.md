# Screen Spec: jobs-application-stage

## Goal
Within 30 seconds a signed-in user opens a Job Description on `/dashboard/jobs`, tracks an application, advances its stage (applied → offer/closed), and sees the stage on the JD row — so Analytics funnel can fill with real outcomes. No third Jobs mode.

## Route / host
Extends existing Jobs JD mode: `JobsJdTable` + `JobsJdDetailDrawer`. Uses `jobApplicationsApi` only (no Nest changes).

## Layout
```
Jobs JD table
| Job | Company | Stage | Updated | Tailored | Analyses | Letters | ⋯ |

JD Drawer (scroll body)
… existing JD meta + artifacts …
+------------------------------------------+
| Application                              |
| [no app] Track application  (+ optional CV Select) |
| [has app] Badge + Stage Select           |
+------------------------------------------+
Footer: Close · Open in Job Tailor (unchanged primary)
```

## Behavior
- **One application per JD (v1):** newest `job_applications` row with matching `jobDescriptionId`.
- **Track application:** `POST` `{ title, company?, jobDescriptionId, stage: "applied", source: "jobs", cvId? }`.
- **Change stage:** `PATCH` `{ stage }`. Native `<select>` (controlled; existing ui/select does not sync `value` label). Disable while mutating; toast on error.
- **Table Stage column:** Badge when tracked; em dash when not (never invent a stage).
- Badge variants: applied→`neutral`, screening→`info`, interview→`warning`, offer→`success`, closed→`muted`.

## States
| State | Behavior |
|---|---|
| Apps loading | JD table may show — for Stage; drawer Track disabled until apps settled |
| Apps error | Banner retry includes apps refetch (with other Jobs queries) |
| No app | Track CTA visible |
| Has app | Stage Select + Badge |
| Mutating | Track / Select disabled |

## Copy (`jobs.application.*`)
- Section: Application
- Track: Track application
- Stage column / label: Stage
- Empty cell: —
- Stages: Applied · Screening · Interview · Offer · Closed
- Optional CV: CV (optional)
- Toasts (sonner success/error): Tracking {{title}} as Applied · Couldn't track… · {{title}} moved to {{stage}} · Couldn't update…

## Out of scope
Activity-tab stages, multi-app per JD, notes/dates editor, backfill UI, Nest changes.

## DoD
- [ ] Track from JD drawer creates app; Stage badge on row
- [ ] Stage Select PATCHes; Analytics summary invalidates
- [ ] i18n en+vi via `t()`; no new packages; typecheck+lint
