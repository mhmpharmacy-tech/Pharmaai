# Local interaction engine: matching and evidence preservation

This change repairs deterministic screening and result aggregation. It does not
expand or clinically validate the existing rule library.

## Behavior

- Ingredient matching uses normalized word boundaries for English and Persian,
  including Arabic letter variants and separated combination ingredients.
- Each finding carries its stable `ruleId`. Pair identifiers use normalized
  generic names, falling back to Persian or brand names when generic names are
  absent. Reversing basket order keeps the same identifier.
- Repeated rows or strengths do not repeat the same rule/pair finding. Identical
  ingredient names are left to duplicate-therapy screening instead of producing
  interactions with themselves.
- Rule-side matching is calculated once per medication/rule, rather than repeated
  for every medication pair.
- The prescription summary keeps one card per pair, its highest severity and
  strongest action, and all distinct local mechanisms, effects, management text
  and citations. Structured `ruleEvidence` preserves the individual local claims.
  Repeated merges with saved session summaries do not duplicate these paragraphs.
- Exact bilingual aliases allow Persian-only or English-only results to merge
  with the corresponding local pair. Shared display names do not collapse
  different generic ingredients.
- Medication detail filtering uses word boundaries, preventing a lookalike such
  as `Warfarinlike` from inheriting Warfarin alerts.
- The interaction screen always states the limitations of the finite ruleset and
  names medications for which no rule term matches, even when other pairs have
  alerts. A term match indicates only a library entry, not complete ingredient,
  formulation or clinical coverage.

## Verification

Baseline: `d9500ee850c34dbbd155ef57d6e88d5680905b04` (`main` when cloned).
Runtime: Node 24.22.3; dependencies installed with npm without changing the lockfile.

- Interaction/logic/report suites: **41 passed, 0 failed**, including 13 new
  engine regressions and one UI regression.
- Full `npm test`: **209 passed, 3 failed (212 total)**. The unchanged baseline
  reproduces the same three failures (**195 passed, 3 failed**): catalogue package
  links for valacyclovir, levodopa/carbidopa and budesonide in
  `src/utils/localDrugSearch.test.ts`. These failures are outside DDI matching.
- `npm run build`: passed; Vite reports a large bundle warning.
- `npm run audit:formulary`: passed its structural audit. This does not approve
  clinical content.
- Full `npm run lint`: blocked by existing TypeScript errors, including an
  oversized control-flow block in `observedCatalogAdditions.test.ts` and implicit
  callback types. The unchanged baseline also fails. The locked TypeScript 7.0.2
  compiler was checked and also reports existing errors.
- A separate TypeScript configuration including all application source files,
  `server.ts`, `vite.config.ts`, and both changed/new test files passes. It excludes
  unrelated existing test files; this is not a replacement for a green full lint.
- `git diff --check`: passed.

## Clinical and operational limits

Unknown medicines, brands absent from the rule terms, formulation/route effects,
patient-specific contraindications and missing rules require pharmacist review.
An empty result never certifies safety. Existing citations, including historical
MedFacts 2004 entries, still require review against current references. This work
adds no clinical approval, model-generated rules, deployment or change to cloud
processing permissions.
