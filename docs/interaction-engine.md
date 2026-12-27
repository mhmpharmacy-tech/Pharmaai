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
- Catalogue tests distinguish browse-only ingredient references from strict
  presentation candidates. Observed route, form, strength and unspecified-salt
  conflicts remain rejected. Electrolyte indexing preserves active cations, so
  sodium chloride cannot resolve to potassium chloride or vice versa.

## Catalogue type-checking

The GTIN evidence test now keeps fixed data outside its control-flow graph and
checks volumes in a table-driven loop. All **1,980 pack-count fixtures** and
**795 volume assertions** are retained exactly. This removes the oversized
control-flow error and the cascading inferred-type errors without disabling
checks, excluding files or changing compiler options.

## Verification

Baseline: `d9500ee850c34dbbd155ef57d6e88d5680905b04` (`main` when cloned).
Runtime: Node 24.22.3. Verification covers both npm-resolved dependencies and the
locked Bun dependency set. `bun.lock` is regenerated to match the already-pinned
Vite 8.4.6 and esbuild 0.28.2 requirements in `package.json`; the previous lock
still specified different versions and prevented CI's frozen installation.

- Interaction/logic/report suites: **41 passed, 0 failed**, including 13 new
  engine regressions and one UI regression.
- Full `npm test`: **214 passed, 0 failed** with cloud processing disabled and no
  Gemini key. The three previously failing catalogue tests now assert the intended
  ingredient-reference scope and reject unsupported presentation matches. New
  regressions check electrolyte identity and both successful and conflicting
  strict presentation candidates.
- `npm run build`: passed; Vite reports a large bundle warning.
- `npm run audit:formulary`: passed its structural audit. This does not approve
  clinical content.
- Full `npm run lint`: passed with TypeScript 7.1.2. The full project also passes
  with the locked TypeScript 7.0.2 compiler, using the unchanged project config.
- Bun 1.5.0: frozen installation, full type-check, **214/214 tests**, production
  build and structural formulary audit all passed with the regenerated lockfile.
- `git diff --check`: passed.

## Clinical and operational limits

Unknown medicines, brands absent from the rule terms, formulation/route effects,
patient-specific contraindications and missing rules require pharmacist review.
An empty result never certifies safety. Existing citations, including historical
MedFacts 2004 entries, still require review against current references. This work
adds no clinical approval, model-generated rules, deployment or change to cloud
processing permissions.
