# VERIFY: analysis (shared matching panel)

**Branch:** `feat/ui-analysis`  
**Spec:** `docs/v2/design/SCREEN_SPECS/analysis.md`  
**Iteration:** 1

## DoD checklist

| Criterion | Result |
|---|---|
| `AnalysisPanel` + `AnalysisDrawer` + `analysis-derive` | Pass |
| Jobs analysis → shared panel (+ optional Tailor CTA) | Pass |
| Workspace analysis drawer → shared panel | Pass |
| CV view → `AnalysisDrawer` (no MatchingAnalysisModal) | Pass |
| Score band Badge + progress; skill chips via Badge | Pass |
| Host primary CTAs (Jobs / Workspace / CV view) | Pass |
| i18n `analysis.*` en+vi | Pass |
| No new packages; no `lib/cv` / API shape changes | Pass |
| typecheck + eslint | Pass |

## Notes

- Partial analysis snapshots (Jobs history) omit experience/requirements — panel hides empty sections.
- Legacy `MatchingAnalysisModal` left unused (delete pass later).
