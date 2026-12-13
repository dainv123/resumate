# Verify: job-applications-api

Date: 2026-10-28  
Branch: feat/job-applications-api (local)

## DoD
- [x] `job_applications` entity + migration `1761600000000`
- [x] CRUD ` /job-applications` (JWT + ownership)
- [x] Stage side effects (`firstResponseAt` / `offerAt` / `closedAt`)
- [x] `GET /analytics/applications/summary?range=`
- [x] `GET /analytics/applications/export.csv?range=`
- [x] Frontend `lib/job-applications.ts` + `analyticsApi.getApplicationsSummary` / `exportApplicationsCsv`
- [x] DECISIONS override + SCREEN_SPEC CRM rewrite
- [x] Optional backfill script `backfill-job-applications.ts`
- [x] Frontend tsc pass; backend compile (pre-existing script noise unrelated)

## Notes
- Run migration before use. Analytics UI task unblocked (`spec_approved`).
- Jobs stage editor UI still follow-up — without it, summary stays empty until apps created via API/backfill.
