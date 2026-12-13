# VERIFY: jobs-application-stage

## Status: PASS-WITH-WARNINGS

Branch: `feat/ui-jobs-application-stage`. Spec: `docs/v2/design/SCREEN_SPECS/jobs-application-stage.md`.

## DoD

| Check | Result |
|---|---|
| JD drawer Track application + stage Select | PASS (`JobsJdDetailDrawer`) |
| JD table Stage Badge | PASS (`JobsJdTable`) |
| One app per JD (newest matching `jobDescriptionId`) | PASS (derive in jobs-derive + list query) |
| Invalidate analytics summary | PASS (JobsPage mutations) |
| i18n `jobs.application.*` | PASS |
| No new packages | PASS |

## Warnings

- Full browser smoke of Track → stage change → analytics funnel needs a signed-in session; not run in this pass.
- Uncommitted polish on Jobs chrome landed in the same working tree as later public-readiness edits.
