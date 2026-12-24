import test from 'node:test';
import assert from 'node:assert/strict';
import { OBSERVED_CATALOG_ADDITIONS } from '../data/observedCatalogAdditions';
import {
  buildCategoryOptions,
  buildFormOptions,
  getAhfsSummary,
  getFormGroup,
  getPrimaryCategory,
} from './catalogCategorization';

test('every catalog entry resolves to a non-empty primary category', () => {
  for (const row of OBSERVED_CATALOG_ADDITIONS) {
    const cat = getPrimaryCategory(row);
    assert.ok(cat.id && cat.label, `Missing category for ${row.id}`);
  }
  const options = buildCategoryOptions(OBSERVED_CATALOG_ADDITIONS);
  assert.ok(options.length >= 50, `Expected 50+ populated categories, got ${options.length}`);
  const totalCount = options.reduce((sum, opt) => sum + opt.count, 0);
  assert.equal(totalCount, OBSERVED_CATALOG_ADDITIONS.length);
});

test('expanded Darooyab drugs map to their exact Martindale groups and expose AHFS notes', () => {
  const withAhfs = OBSERVED_CATALOG_ADDITIONS.filter((r) => getAhfsSummary(r));
  assert.ok(withAhfs.length >= 100, `Expected 100+ AHFS-tagged Darooyab drugs, got ${withAhfs.length}`);
  for (const r of withAhfs) {
    const cat = getPrimaryCategory(r);
    assert.equal(cat.kind, 'martindale');
    assert.equal(cat.id, `dy-${r.martindaleGroup}`);
  }
});

test('form grouping covers all catalog items with accurate totals', () => {
  const forms = buildFormOptions(OBSERVED_CATALOG_ADDITIONS);
  assert.equal(forms.reduce((sum, f) => sum + f.count, 0), OBSERVED_CATALOG_ADDITIONS.length);
  const sampleTablet = OBSERVED_CATALOG_ADDITIONS.find((r) => r.form === 'قرص');
  assert.ok(sampleTablet);
  assert.equal(getFormGroup(sampleTablet), 'tablet');
});
