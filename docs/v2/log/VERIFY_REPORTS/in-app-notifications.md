# VERIFY: in-app-notifications

## Status: PASS-WITH-WARNINGS

Branch: `feat/ui-jobs-application-stage`. Spec: `docs/v2/design/SCREEN_SPECS/in-app-notifications.md`.

## DoD

| Check | Result |
|---|---|
| Entity + migration | PASS |
| REST + Socket.IO gateway | PASS (`/in-app-notifications`, namespace `/notifications`) |
| Emit on track/stage | PASS (job-applications service) |
| Topbar bell + badge | PASS |
| Mark read | PASS |
| i18n en+vi | PASS |
| CORS allowlist for WS | PASS (`http-origins.ts`) |

## Warnings

- Live WS toast not exercised without login.
- Production requires proxy `Upgrade` on `/socket.io/` (see `deployment/README.md`).
