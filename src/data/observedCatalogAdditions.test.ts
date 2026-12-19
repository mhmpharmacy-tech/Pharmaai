import test from 'node:test';
import assert from 'node:assert/strict';
import { OBSERVED_CATALOG_ADDITIONS as rows } from './observedCatalogAdditions';
import { DAROOYAB_RECOGNITION_PRODUCTS } from './darooyabRecognitionBatch';
import { DAROOYAB_PUBLIC_PRODUCT_FACTS } from './darooyabPublicFacts';

test('new library references are unique, have evidence by source, and contain no photo assets', () => {
  assert.deepEqual(Object.fromEntries(['darooyab','darukade','photo'].map((source) => [
    source, rows.filter((row) => row.source === source).length,
  ])), { darooyab:16, darukade:19, photo:22 });
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
  assert.equal(new Set(rows.filter((r) => r.sourceUrl).map((r) => r.sourceUrl)).size, 35);
  const knownUrls = new Set([...DAROOYAB_RECOGNITION_PRODUCTS, ...DAROOYAB_PUBLIC_PRODUCT_FACTS].map((r) => r.sourceUrl));
  const darooyabKeys = new Set([...knownUrls].map((url) => new URL(url).pathname.split('/')[1]));
  for (const r of rows) {
    assert.ok(r.brandFa && r.form);
    if (r.source === 'photo') assert.equal(r.sourceUrl, undefined);
    if (r.source === 'darooyab') {
      const url = new URL(r.sourceUrl!);
      assert.equal(url.hostname, 'www.darooyab.ir');
      assert.match(url.pathname, /^\/B-\d+\//);
      assert.ok(!darooyabKeys.has(url.pathname.split('/')[1]), r.id);
    }
    if (r.source === 'darukade') assert.equal(new URL(r.sourceUrl!).hostname, 'darukade.com');
    assert.equal('imagePath' in r || 'irc' in r || 'currentStock' in r, false);
  }
});

test('similar name, strength, pack volume and visual variant stay separate', () => {
  const tamavir60 = rows.find((r) => r.id === 'library-darooyab-4663284884260604');
  assert.equal(tamavir60?.volumeMl,75);
  assert.equal(tamavir60?.strength,'60 mg/5 mL (12 mg/mL)');
  const demitron = rows.find((r) => r.id === 'library-darooyab-6260136650362');
  assert.equal(demitron?.volumeMl,60);
  assert.equal(demitron?.strength,undefined);
  assert.equal(rows.filter((r) => r.brand === 'Fefol Kids Liposomal Iron').length,6);
  assert.deepEqual(rows.filter((r) => r.brand === 'Chymublock').map((r) => r.strength),['5 mg','10 mg']);
  assert.deepEqual(rows.filter((r) => r.brand === 'Erythromycin Topical Solution').map((r) => r.strength),['2%','4%']);
});

test('library additions do not connect retailer or photo records to the drug scanner', async () => {
  const { matchIranianPackage } = await import('../utils/iranPackageMatching');
  assert.equal(matchIranianPackage({
    brand: 'Children Ferro Fort', manufacturer: 'داروسازی دکتر عبیدی', dosageForm: 'قطره', strength: '15 mg/mL',
    packageSize: '30 mL', visualQuality: 'clear',
  }).status, 'not-found');
});
