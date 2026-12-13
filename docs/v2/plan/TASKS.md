# Task Queue

Task schema:
- id, screen, status (todo|designing|spec_approved|implementing|verifying|done|blocked)
- branch: feat/ui-<id>
- allowed_paths: [list]
- forbidden_paths: [list]
- spec: docs/v2/design/SCREEN_SPECS/<id>.md
- dod: [list]
- iterations / max_iterations: 3

## Tasks
- id: foundation
  screen: app-shell
  status: done
  branch: feat/ui-foundation
  allowed_paths: [app/layout.tsx, app/(app)/layout.tsx, app/dashboard/layout.tsx, components/layout/**, components/ui/**, components/command/**, lib/utils.ts, tailwind.config.*, app/globals.css, components.json, locales/en.json, locales/vi.json]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**]
  spec: docs/v2/design/SCREEN_SPECS/foundation.md
  dod: [shadcn installed, theme tokens applied, sidebar+topbar render, dark mode toggle works, i18n en+vi via t(), typecheck+lint pass]
  iterations: 1
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/foundation.md

- id: command-palette
  screen: global
  status: done
  branch: feat/ui-command-palette
  allowed_paths: [components/command/**, app/layout.tsx, locales/en.json, locales/vi.json]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**]
  spec: docs/v2/design/SCREEN_SPECS/command-palette.md
  dod: [Cmd+K opens, jump to job/cv/project, create actions, theme toggle, i18n en+vi via t(), typecheck+lint pass]
  iterations: 1
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/command-palette.md

- id: today-dashboard
  screen: today
  status: done
  branch: feat/ui-today-dashboard
  allowed_paths: [app/dashboard/page.tsx, components/today/**, locales/en.json, locales/vi.json]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**]
  spec: docs/v2/design/SCREEN_SPECS/today-dashboard.md
  dod: [hero next-action card, 3-KPI strip, today timeline, applied-this-week list, loading/empty/error, responsive, i18n en+vi via t(), typecheck+lint pass]
  iterations: 1
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/today-dashboard.md

- id: jobs-list
  screen: jobs
  status: verifying
  branch: feat/ui-jobs-list
  allowed_paths: [app/dashboard/jobs/**, components/jobs/**, locales/en.json, locales/vi.json, components/layout/nav-config.ts, components/ui/table.tsx, components/ui/badge.tsx, components/ui/Button.tsx]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**]
  spec: docs/v2/design/SCREEN_SPECS/jobs-list.md
  dod: [data table, saved views, filter popover, quick-add dialog, bulk copy-links, semantic Badge action colors, JD/analysis/letter Drawer, loading/empty/error, i18n en+vi via t(), typecheck+lint pass]
  iterations: 2
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/jobs-list.md

- id: jobs-jd
  screen: jobs + job-workspace
  status: verifying
  branch: feat/ui-jobs-jd
  allowed_paths: [backend/src/modules/cv/**, frontend/src/lib/cv.ts, frontend/src/components/jobs/**, frontend/src/components/workspace/**, frontend/src/locales/en.json, frontend/src/locales/vi.json, docs/v2/design/SCREEN_SPECS/jobs-list.md, docs/v2/design/SCREEN_SPECS/job-workspace.md, docs/v2/log/DECISIONS.md, docs/v2/plan/TASKS.md]
  forbidden_paths: [prisma/**]
  spec: docs/v2/design/SCREEN_SPECS/jobs-list.md
  dod: [GET/POST job-descriptions, jobDescriptionId+forceNew on run endpoints, Jobs dual JD+Activity views, Add JD Drawer, Tailor select/create JD, Generate new analyze/cover, i18n en+vi, tsc+eslint]
  iterations: 1
  max_iterations: 3

- id: cvs-grid
  screen: cvs
  status: done
  branch: feat/ui-cvs
  allowed_paths: [app/dashboard/cv/page.tsx, components/cvs/**, locales/en.json, locales/vi.json, components/ui/badge.tsx]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**]
  spec: docs/v2/design/SCREEN_SPECS/cvs-grid.md
  dod: [card grid 1/2/3, preview thumb, version badge, usage count, empty+loading+error, i18n en+vi via t(), typecheck+lint pass]
  iterations: 1
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/cvs-grid.md

- id: projects-grid
  screen: projects
  status: done
  branch: feat/ui-projects
  allowed_paths: [app/dashboard/projects/page.tsx, components/projects/**, locales/en.json, locales/vi.json]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**]
  spec: docs/v2/design/SCREEN_SPECS/projects-grid.md
  dod: [card grid 1/2/3, cover image, tech tags, linked CV badge, Sheet create/edit, empty+loading+error, i18n en+vi via t(), typecheck+lint pass]
  iterations: 1
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/projects-grid.md

- id: settings
  screen: settings
  status: done
  branch: feat/ui-settings
  allowed_paths: [app/dashboard/settings/page.tsx, components/settings/**, locales/en.json, locales/vi.json, app/globals.css, components/layout/AppShell.tsx]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**, lib/users.ts, contexts/**]
  spec: docs/v2/design/SCREEN_SPECS/settings.md
  dod: [4 sections Profile/Preferences/Plan/Privacy, theme L/D/System, density compact, plan usage without 4-KPI/gradient, password+delete Dialogs, stats loading+error, i18n en+vi via t(), typecheck+lint pass]
  iterations: 1
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/settings.md

- id: job-workspace
  screen: workspace
  status: done
  branch: feat/ui-job-workspace
  allowed_paths: [app/dashboard/job-tailor/page.tsx, components/workspace/**, locales/en.json, locales/vi.json, components/layout/Topbar.tsx, components/ui/drawer.tsx, package.json, package-lock.json]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**, lib/cv.ts, components/job-tailor/**, components/cv/**]
  spec: docs/v2/design/SCREEN_SPECS/job-workspace.md
  dod: [workflow stepper header, tabs overview/cv/results, right rail next-action, mobile sheet, quick-log localStorage dialog, no JobTailorHistory embed, i18n en+vi via t(), typecheck+lint pass]
  iterations: 2
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/job-workspace.md

- id: cv-edit
  screen: cv-edit
  status: verifying
  branch: feat/ui-cv-edit
  allowed_paths: [app/dashboard/cv/[id]/edit/page.tsx, components/cv-edit/**, components/cv/DynamicFormEditor.tsx, locales/en.json, locales/vi.json, components/layout/Topbar.tsx, components/ui/card.tsx, components/ui/badge.tsx, components/ui/label.tsx, components/ui/Input.tsx]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**, lib/cv.ts]
  spec: docs/v2/design/SCREEN_SPECS/cv-edit.md
  dod: [no nested DashboardLayout, sticky Save/Cancel + Preview, getCvById+updateCv unchanged, loading skeletons + error Retry, DynamicFormEditor token/i18n no confirm(), i18n en+vi via t(), typecheck+lint pass]
  iterations: 1
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/cv-edit.md

- id: cv-view
  screen: cv-view
  status: verifying
  branch: feat/ui-cv-view
  allowed_paths: [app/dashboard/cv/[id]/page.tsx, components/cv-view/**, components/cv/TemplateConfigModal.tsx, components/cv/CVDisplay.tsx, locales/en.json, locales/vi.json, components/layout/Topbar.tsx]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**, lib/cv.ts]
  spec: docs/v2/design/SCREEN_SPECS/cv-view.md
  dod: [no nested DashboardLayout, primary Edit, getCvWithRelatedData unchanged, rail Cards actions/relationships/metadata, loading skeletons + error Retry, delete Dialog, i18n en+vi via t(), typecheck+lint pass]
  iterations: 1
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/cv-view.md

- id: analysis
  screen: analysis
  status: verifying
  branch: feat/ui-analysis
  allowed_paths: [components/analysis/**, components/jobs/JobsDetailDrawer.tsx, components/jobs/JobsTable.tsx, components/jobs/JobsJdDetailDrawer.tsx, components/workspace/WorkspaceAnalysisDrawer.tsx, components/workspace/WorkspacePage.tsx, components/cv-view/CvViewPage.tsx, locales/en.json, locales/vi.json]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**, lib/cv.ts, components/cv/MatchingAnalysisModal.tsx]
  spec: docs/v2/design/SCREEN_SPECS/analysis.md
  dod: [shared AnalysisPanel+Drawer, jobs/workspace/cv-view hosts, score band Badge+progress, skill chips, host CTA, i18n en+vi via t(), no new packages, typecheck+lint pass]
  iterations: 1
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/analysis.md

- id: job-applications-api
  screen: analytics-api
  status: done
  branch: feat/job-applications-api
  allowed_paths: [backend/src/modules/job-applications/**, backend/src/modules/analytics/**, backend/src/migrations/**, backend/src/app.module.ts, backend/src/scripts/backfill-job-applications.ts, frontend/src/lib/job-applications.ts, frontend/src/lib/analytics.ts, docs/v2/log/DECISIONS.md, docs/v2/design/SCREEN_SPECS/analytics.md, docs/v2/plan/TASKS.md, docs/v2/plan/MIGRATION_PLAN.md]
  forbidden_paths: [frontend/src/components/**, frontend/src/app/**]
  spec: docs/v2/design/SCREEN_SPECS/analytics.md
  dod: [job_applications entity+migration, CRUD /job-applications, GET summary+CSV, stage timestamp rules, frontend lib client, DECISIONS+spec updated, backend typecheck]
  iterations: 0
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/job-applications-api.md

- id: analytics
  screen: analytics
  status: done
  branch: feat/ui-analytics
  allowed_paths: [app/dashboard/analytics/page.tsx, components/analytics-dash/**, components/layout/nav-config.ts, components/command/**, components/today/**, locales/en.json, locales/vi.json, components/ui/chart.tsx, lib/analytics.ts, lib/job-applications.ts]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**, components/analytics/GoogleAnalytics.tsx]
  spec: docs/v2/design/SCREEN_SPECS/analytics.md
  dod: [≤4 KPI+delta from applications/summary, 1 funnel bar, CV performance table+Best, velocity sparkline, range persist, CSV, loading/empty/insufficient/error, nav+Cmd+K, i18n en+vi via t(), no pie/donut, typecheck+lint pass]
  iterations: 1
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/analytics.md

- id: interview-prep
  screen: interview-prep
  status: done
  branch: feat/ui-interview-prep
  allowed_paths: [app/dashboard/interview-prep/**, components/interview-prep/**, components/command/**, components/layout/Topbar.tsx, locales/en.json, locales/vi.json, lib/interview-prep-utils.ts, lib/interview-prep-onboarding.ts]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**, lib/interview-prep.ts]
  spec: docs/v2/design/SCREEN_SPECS/interview-prep.md
  dod: [list+detail v2 chrome, Create Drawer, delete Dialog, panels tokenized, PRIMARY_NAV+Cmd+K, Topbar breadcrumb, loading/empty/error, i18n en+vi, typecheck+lint pass]
  iterations: 2
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/interview-prep.md

- id: jobs-application-stage
  screen: jobs
  status: done
  branch: feat/ui-jobs-application-stage
  allowed_paths: [components/jobs/**, locales/en.json, locales/vi.json, lib/job-applications.ts, docs/v2/design/SCREEN_SPECS/jobs-application-stage.md, docs/v2/log/DECISIONS.md, docs/v2/plan/TASKS.md]
  forbidden_paths: [services/**, store/**, api/**, hooks/useQuery*, prisma/**, backend/**]
  spec: docs/v2/design/SCREEN_SPECS/jobs-application-stage.md
  dod: [JD drawer Track application + stage Select, JD table Stage Badge, one app per JD, invalidate analytics summary, i18n en+vi via t(), no new packages, typecheck+lint pass]
  iterations: 1
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/jobs-application-stage.md

- id: in-app-notifications
  screen: shell
  status: done
  branch: feat/ui-jobs-application-stage
  allowed_paths: [backend/src/modules/in-app-notifications/**, backend/src/modules/job-applications/**, backend/src/migrations/**, backend/src/app.module.ts, backend/src/main.ts, backend/package.json, frontend/src/components/notifications/**, frontend/src/components/layout/Topbar.tsx, frontend/src/hooks/useNotificationSocket.ts, frontend/src/lib/in-app-notifications.ts, frontend/src/locales/en.json, frontend/src/locales/vi.json, frontend/package.json, docs/v2/design/SCREEN_SPECS/in-app-notifications.md, docs/v2/log/DECISIONS.md, docs/v2/plan/TASKS.md]
  forbidden_paths: [backend/src/modules/notifications/**]
  spec: docs/v2/design/SCREEN_SPECS/in-app-notifications.md
  dod: [entity+migration, REST+gateway socket.io, emit on app track/stage, Topbar bell+badge, mark read, i18n en+vi, deps in DECISIONS, tsc+eslint]
  iterations: 1
  max_iterations: 3
  verify_report: docs/v2/log/VERIFY_REPORTS/in-app-notifications.md
