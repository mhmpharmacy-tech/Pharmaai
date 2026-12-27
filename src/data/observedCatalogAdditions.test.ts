import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CataloguePackagePhoto } from '../components/CataloguePackagePhoto';
import { OBSERVED_CATALOG_ADDITIONS as rows } from './observedCatalogAdditions';
import { DAROOYAB_RECOGNITION_PRODUCTS } from './darooyabRecognitionBatch';
import { DAROOYAB_PUBLIC_PRODUCT_FACTS } from './darooyabPublicFacts';

test('new library references are unique, have evidence by source, and contain no photo assets', () => {
  assert.deepEqual(Object.fromEntries(['darooyab','darukade','photo'].map((source) => [
    source, rows.filter((row) => row.source === source).length,
  ])), { darooyab:859, darukade:2681, photo:43 });
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
  assert.equal(new Set(rows.filter((r) => r.sourceUrl).map((r) => r.sourceUrl)).size, 3540);
  const knownUrls = new Set([...DAROOYAB_RECOGNITION_PRODUCTS, ...DAROOYAB_PUBLIC_PRODUCT_FACTS].map((r) => r.sourceUrl));
  const darooyabKeys = new Set([...knownUrls].map((url) => new URL(url).pathname.split('/')[1]));
  const sellerIds = new Set<string>();
  for (const r of rows) {
    assert.ok(r.brandFa && r.form);
    if (r.source === 'photo') assert.equal(r.sourceUrl, undefined);
    if (r.source === 'darooyab') {
      const url = new URL(r.sourceUrl!);
      assert.equal(url.hostname, 'www.darooyab.ir');
      assert.match(url.pathname, /^\/B-\d+\//);
      assert.ok(!darooyabKeys.has(url.pathname.split('/')[1]), r.id);
      darooyabKeys.add(url.pathname.split('/')[1]);
    }
    if (r.source === 'darukade') {
      const url = new URL(r.sourceUrl!);
      assert.equal(url.origin, 'https://darukade.com');
      const productId = url.pathname.match(/^\/products\/[^/]+\/[^/]+-(\d+)\/?$/)?.[1];
      assert.ok(productId, r.sourceUrl);
      assert.equal(url.search + url.hash, '', r.sourceUrl);
      assert.ok(!sellerIds.has(productId), 'duplicate seller ID: ' + productId);
      sellerIds.add(productId);
    }
    assert.equal('imagePath' in r || 'irc' in r || 'currentStock' in r, false);
  }
});

test('similar name, strength, pack volume and visual variant stay separate', () => {
  const tamavir60 = rows.find((r) => r.id === 'library-darooyab-4663284884260604');
  assert.equal(tamavir60?.volumeMl,75);
  assert.equal(tamavir60?.strength,'60 mg/5 mL (12 mg/mL)');
  const demitron = rows.find((r) => r.id === 'library-darooyab-6260136650362');
  assert.equal(demitron?.volumeMl,60);
  assert.equal(demitron?.strength,'4 mg/5 mL');
  assert.match(demitron?.reviewNote ?? '', /tehranchemie\.com\/product\/demitron-syr\//);
  assert.equal(demitron?.gtinOnLabel, undefined);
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


test('corroborating a photo with a separate product page does not create duplicates or change stable IDs', () => {
  const cases = [
    ['ferro-fort-children-30','darukade','24230'],
    ['feroglobin-plus-liquid','darukade','17190'],
    ['tussian-children-goldaru','darukade','6679'],
    ['parakid-100-15','darooyab','B-1228219870'],
    ['nolpaza-40','darooyab','B-1228144424'],
  ] as const;
  for (const [id, source, publicKey] of cases) {
    const row = rows.find((r) => r.id === 'library-photo-' + id);
    assert.ok(row);
    assert.equal(row.source,source);
    assert.equal(row.alsoObservedInPhoto,true);
    assert.ok(row.sourceUrl?.includes(publicKey));
    assert.equal(rows.filter((r) => r.sourceUrl === row.sourceUrl).length,1);
  }
  assert.equal(rows.find((r) => r.id === 'library-photo-tussian-children-goldaru')?.volumeMl,60);
  assert.equal(rows.find((r) => r.id === 'library-photo-dalazan-1-60')?.sourceUrl,undefined);
});

test('same-class or nearly identical labels are separate, without invented equivalence', () => {
  assert.deepEqual(rows.filter((r) => r.brand === 'ParaKid').map((r) => r.volumeMl).sort((a,b) => (a??0)-(b??0)),[15,120]);
  assert.deepEqual(rows.filter((r) => r.brand === 'Pedia Best Multi Vitamin').map((r) => r.volumeMl),[30,150]);
  assert.deepEqual(rows.filter((r) => r.brand === 'Bili-Stop' || r.brand === 'Neo Neaster').map((r) => r.strength),['300 mg/mL','300 mg/mL']);
  assert.equal(rows.filter((r) => r.brand === 'Irofix' || r.brand === 'Irofix Forte').length,2);
});

test('food products are catalogued as food rather than medicine or supplements', () => {
  for (const id of ['2676', '21824', '6645', '2683']) {
    const row = rows.find((r) => r.id === 'library-darukade-' + id);
    assert.equal(row?.productType, 'غذایی');
  }
});

test('diabetes and cardiovascular additions preserve release and combination strengths', () => {
  assert.deepEqual(rows.filter(r => r.brand === 'Diabezid MR').map(r => [r.strength,r.form]),
    [['30 mg','قرص رهش‌تغییریافته'],['60 mg','قرص رهش‌تغییریافته']]);
  assert.equal(rows.find(r => r.brand === 'Diabezid' && r.strength === '80 mg')?.form,'قرص');
  assert.equal(rows.find(r => r.brand === 'Avanomet')?.form,'قرص پیوسته‌رهش');
  const valfort = rows.filter(r => r.brand === 'Valfort HCT');
  assert.deepEqual(valfort.map(r => r.strength),
    ['10 mg / 160 mg / 25 mg','5 mg / 160 mg / 12.5 mg','5 mg / 160 mg / 25 mg','10 mg / 160 mg / 12.5 mg']);
  assert.ok(valfort.every(r => r.ingredient === 'Amlodipine + Valsartan + Hydrochlorothiazide' && r.variant === undefined));
  assert.ok(rows.some(r => r.brand === 'Lozaten' && r.strength === '50 mg'));
  assert.ok(!rows.some(r => r.brand === 'Lozaten-H' || r.brand === 'Biolozax-H'));
});

test('public product links preserve package forms and do not infer a seller default size', () => {
  assert.deepEqual(rows.filter(r => ['Selen Plus 40 Capsule','Selen Plus Tablet'].includes(r.brand))
    .map(r => [r.id,r.form]), [
      ['library-darukade-13761','کپسول'],['library-darukade-22797','قرص'],
    ]);
  const arms = rows.filter(r => ['library-darukade-20951','library-darukade-21013'].includes(r.id));
  assert.equal(arms.length,2);
  assert.ok(arms.every(r => r.form === 'آویز دست' && !r.variant && !r.brandFa.includes('متوسط')));
  const azithro = rows.filter(r => /Azithromycin Loghman/i.test(r.brand));
  assert.ok(azithro.some(r => r.form === 'کپسول' && r.strength === '250 mg'));
  assert.ok(azithro.some(r => r.form === 'قرص' && r.strength === '500 mg'));
});

test('aqueous denominator and total pack volume are distinct and disputed headings stay out', () => {
  const z = rows.filter(r => r.brand === 'Zaxime' && r.strength === '100 mg/5 mL');
  assert.deepEqual(z.map(r => [r.id,r.volumeMl]), [
    ['library-darooyab-1228140327',50],['library-darooyab-1228097034',100],
  ]);
  assert.ok(!rows.some(r => r.id === 'library-darooyab-9577177328291284'));
  const twoStrengths = rows.filter(r => r.brand === 'Clarithromycin Dorsa' && r.volumeMl === 100);
  assert.deepEqual(twoStrengths.map(r => r.strength).sort(),['125 mg/5 mL','250 mg/5 mL']);
});

test('successive queue intake retains oral strengths and distinct medical device models', () => {
  const pills = rows.filter(r => r.brand === 'Sertraline Pursina');
  assert.deepEqual(pills.map(r => [r.strength,r.form]),[['50 mg','قرص'],['100 mg','قرص']]);
  const scales = rows.filter(r => r.id === 'library-darukade-4628' || r.id === 'library-darukade-3778' || r.id === 'library-darukade-3779');
  assert.deepEqual(scales.map(r => r.brand).sort(),
    ['Digital Glass Scale GS 21','Digital Glass Scale GS 27','Digital Glass Scale GS 28']);
  assert.ok(scales.every(r => r.productType === 'تجهیزات پزشکی' && !r.variant));
});

test('explicit bilingual release contributes distinct products and conflicting release stays pending', () => {
  const d = rows.filter(r => r.brand === 'Deprilax');
  assert.deepEqual(d.map(r => [r.strength,r.form]),[
    ['75 mg','کپسول پیوسته‌رهش'],['37.5 mg','کپسول پیوسته‌رهش'],
  ]);
  assert.ok(!rows.some(r => r.id === 'library-darooyab-1228057083'));
});

test('queued oral solids preserve distinct strengths without assuming missing strength units', () => {
  const x = rows.filter(r => ['library-darooyab-1228038983','library-darooyab-1228038990'].includes(r.id));
  assert.deepEqual(x.map(r => [r.strength,r.form]).sort(),[['100 mg','قرص'],['50 mg','قرص']]);
  assert.ok(!rows.some(r => r.id === 'library-darooyab-3843221117195553'));
  assert.ok(!rows.some(r => r.id === 'library-darukade-20523'));
});

test('GTIN package photos retain the exact pack count and original credited image', () => {
  const withPhotos = rows.filter(r => r.gtinOnLabel);
  // Compare every independently recorded identity/count without imposing intake order.
  const actualCounts = new Map<string, number | undefined>(withPhotos.map(r => [r.id, r.packCount]));
  assert.equal(actualCounts.size, withPhotos.length);
  const expectedCounts = new Map<string, number | undefined>([
    ['library-darukade-17251', 60], ['library-darukade-24708', 60],
    ['library-darukade-18241', 100], ['library-darukade-21981', 60],
    ['library-darukade-34028', 60],
    ['library-darukade-23815', 30],
    ['library-darukade-1273', 100],
    ['library-darukade-26484', undefined], ['library-darukade-27191', 30], ['library-darukade-12776', undefined],
    ['library-darukade-14430', 3],
    ['library-darukade-8853', 2],
    ['library-darukade-16038', undefined],
    ['library-darukade-18662', undefined],
    ['library-darukade-16434', 30],
    ['library-darukade-3282', 60],
    ['library-darukade-1309', undefined],
    ['library-darukade-4916', undefined],
    ['library-darukade-1208', 110],
    ['library-darukade-20289', undefined],
    ['library-darukade-13893', 30],
    ['library-darukade-1127', undefined],
    ['library-darukade-1384', 60],
    ['library-darukade-1338', 16],
    ['library-darukade-2705', 6],
    ['library-darukade-2706', 6],
    ['library-darukade-2707', 6],
    ['library-darukade-2708', 6],
    ['library-darukade-2709', 6],
    ['library-darukade-2710', 6],
    ['library-darukade-13902', 30],
    ['library-darukade-1352', 20],
    ['library-darukade-1200', 100],
    ['library-darukade-1207', 90],
    ['library-darukade-1206', 60],
    ['library-darukade-1209', 90],
    ['library-darukade-1383', 60],
    ['library-darukade-2713', 1],
    ['library-darukade-1168', 90],
    ['library-darukade-1217', 100],
    ['library-darukade-2715', 4],
    ['library-darukade-2716', 4],
    ['library-darukade-816', undefined],
    ['library-darukade-1193', 100],
    ['library-darukade-5586', 6],
    ['library-darukade-800', undefined],
    ['library-darukade-1054', undefined],
    ['library-darukade-1055', undefined],
    ['library-darukade-2939', undefined],
    ['library-darukade-1212', 110],
    ['library-darukade-1057', undefined],
    ['library-darukade-1284', 60],
    ['library-darukade-799', undefined],
    ['library-darukade-1367', 20],
    ['library-darukade-1287', 60],
    ['library-darukade-31034', undefined],
    ['library-darukade-52', undefined],
    ['library-darukade-2935', undefined],
    ['library-darukade-1308', 60],
    ['library-darukade-22499', undefined],
    ['library-darukade-1374', 30],
    ['library-darukade-2750', undefined],
    ['library-darukade-2752', undefined],
    ['library-darukade-1475', undefined],
    ['library-darukade-2912', undefined],
    ['library-darukade-2913', undefined],
    ['library-darukade-2914', undefined],
    ['library-darukade-5009', 60],
    ['library-darukade-1269', 60],
    ['library-darukade-1294', 15],
    ['library-darukade-2753', undefined],
    ['library-darukade-677', undefined],
    ['library-darukade-679', undefined],
    ['library-darukade-2917', undefined],
    ['library-darukade-2916', undefined],
    ['library-darukade-5012', 100],
    ['library-darukade-5028', 90],
    ['library-darukade-1473', undefined],
    ['library-darukade-2757', undefined],
    ['library-darukade-235', undefined],
    ['library-darukade-682', undefined],
    ['library-darukade-4000', 120],
    ['library-darukade-3999', 45],
    ['library-darukade-211', undefined],
    ['library-darukade-1365', 30],
    ['library-darukade-1370', 60],
    ['library-darukade-2727', undefined],
    ['library-darukade-2761', undefined],
    ['library-darukade-1353', 20],
    ['library-darukade-3822', 60],
    ['library-darukade-1299', 20],
    ['library-darukade-408', undefined],
    ['library-darukade-5494', 90],
    ['library-darukade-5013', 100],
    ['library-darukade-283', undefined],
    ['library-darukade-29', undefined],
    ['library-darukade-5343', 10],
    ['library-darukade-5020', 60],
    ['library-darukade-2699', undefined],
    ['library-darukade-1741', undefined],
    ['library-darukade-1443', 1],
    ['library-darukade-3796', undefined],
    ['library-darukade-4140', 1],
    ['library-darukade-4233', undefined],
    ['library-darukade-4234', undefined],
    ['library-darukade-4237', undefined],
    ['library-darukade-4257', undefined],
    ['library-darukade-4259', undefined],
    ['library-darukade-4232', undefined],
    ['library-darukade-4231', undefined],
    ['library-darukade-4230', undefined],
    ['library-darukade-4229', undefined],
    ['library-darukade-4137', 1],
    ['library-darukade-4087', 1],
    ['library-darukade-4227', undefined],
    ['library-darukade-4228', undefined],
    ['library-darukade-4100', 1],
    ['library-darukade-4105', 1],
    ['library-darukade-4131', 1],
    ['library-darukade-4133', 1],
    ['library-darukade-4134', 1],
    ['library-darukade-3103', 30],
    ['library-darukade-4070', 1],
    ['library-darukade-4082', 1],
    ['library-darukade-3604', 1],
    ['library-darukade-3612', 1],
    ['library-darukade-3072', 1],
    ['library-darukade-3362', 4],
    ['library-darukade-3606', 125],
    ['library-darukade-3363', 4],
    ['library-darukade-3436', undefined],
    ['library-darukade-3437', undefined],
    ['library-darukade-5347', undefined],
    ['library-darukade-5076', undefined],
    ['library-darukade-5267', undefined],
    ['library-darukade-5268', undefined],
    ['library-darukade-4860', undefined],
    ['library-darukade-3255', undefined],
    ['library-darukade-3256', undefined],
    ['library-darukade-3260', undefined],
    ['library-darukade-4484', undefined],
    ['library-darukade-4485', undefined],
    ['library-darukade-3263', undefined],
    ['library-darukade-3207', undefined],
    ['library-darukade-3152', undefined],
    ['library-darukade-3153', undefined],
    ['library-darukade-3154', undefined],
    ['library-darukade-3155', undefined],
    ['library-darukade-3211', undefined],
    ['library-darukade-3167', undefined],
    ['library-darukade-4413', undefined],
    ['library-darukade-4384', undefined],
    ['library-darukade-4361', undefined],
    ['library-darukade-4359', undefined],
    ['library-darukade-4801', 1],
    ['library-darukade-4802', undefined],
    ['library-darukade-3117', 2],
    ['library-darukade-3118', 2],
    ['library-darukade-3182', undefined],
    ['library-darukade-3595', 2],
    ['library-darukade-3594', 2],
    ['library-darukade-3589', 2],
    ['library-darukade-6238', undefined],
    ['library-darukade-3367', undefined],
    ['library-darukade-3537', undefined],
    ['library-darukade-6213', undefined],
    ['library-darukade-3538', undefined],
    ['library-darukade-3539', undefined],
    ['library-darukade-3540', undefined],
    ['library-darukade-5109', undefined],
    ['library-darukade-5110', undefined],
    ['library-darukade-5111', undefined],
    ['library-darukade-5447', undefined],
    ['library-darukade-3542', undefined],
    ['library-darukade-3547', undefined],
    ['library-darukade-3499', undefined],
    ['library-darukade-5786', 1],
    ['library-darukade-5787', 1],
    ['library-darukade-5788', 1],
    ['library-darukade-5789', 1],
    ['library-darukade-5804', undefined],
    ['library-darukade-5809', undefined],
    ['library-darukade-5861', 1],
    ['library-darukade-6614', undefined],
    ['library-darukade-3569', undefined],
    ['library-darukade-3577', undefined],
    ['library-darukade-3491', undefined],
    ['library-darukade-3490', undefined],
    ['library-darukade-3462', undefined],
    ['library-darukade-3468', undefined],
    ['library-darukade-3484', undefined],
    ['library-darukade-3460', undefined],
    ['library-darukade-3452', undefined],
    ['library-darukade-3456', undefined],
    ['library-darukade-7656', undefined],
    ['library-darukade-6332', undefined],
    ['library-darukade-6333', undefined],
    ['library-darukade-5782', undefined],
    ['library-darukade-7701', undefined],
    ['library-darukade-7449', undefined],
    ['library-darukade-6762', 1],
    ['library-darukade-6763', 1],
    ['library-darukade-6531', undefined],
    ['library-darukade-4906', undefined],
    ['library-darukade-4908', undefined],
    ['library-darukade-4909', undefined],
    ['library-darukade-6961', undefined],
    ['library-darukade-7353', undefined],
    ['library-darukade-7248', undefined],
    ['library-darukade-7246', undefined],
    ['library-darukade-8812', 1],
    ['library-darukade-5536', 60],
    ['library-darukade-8859', 1],
    ['library-darukade-8793', undefined],
    ['library-darukade-8676', 1],
    ['library-darukade-8779', undefined],
    ['library-darukade-8780', undefined],
    ['library-darukade-8781', undefined],
    ['library-darukade-8782', undefined],
    ['library-darukade-8699', 30],
    ['library-darukade-5505', 1],
    ['library-darukade-8049', undefined],
    ['library-darukade-4506', 1],
    ['library-darukade-4508', undefined],
    ['library-darukade-9157', 3],
    ['library-darukade-5514', 30],
    ['library-darukade-8140', 30],
    ['library-darukade-8546', 6],
    ['library-darukade-8356', undefined],
    ['library-darukade-9976', 1],
    ['library-darukade-10074', undefined],
    ['library-darukade-10075', undefined],
    ['library-darukade-9858', 1],
    ['library-darukade-9859', 1],
    ['library-darukade-9860', 1],
    ['library-darukade-9861', undefined],
    ['library-darukade-9862', 1],
    ['library-darukade-9800', undefined],
    ['library-darukade-9935', 6],
    ['library-darukade-9887', undefined],
    ['library-darukade-9891', undefined],
    ['library-darukade-9893', undefined],
    ['library-darukade-9894', undefined],
    ['library-darukade-9896', undefined],
    ['library-darukade-9897', undefined],
    ['library-darukade-10269', 1],
    ['library-darukade-10243', undefined],
    ['library-darukade-10129', 1],
    ['library-darukade-10244', undefined],
    ['library-darukade-10195', undefined],
    ['library-darukade-10181', undefined],
    ['library-darukade-10182', undefined],
    ['library-darukade-10140', 3],
    ['library-darukade-9480', undefined],
    ['library-darukade-9382', 1],
    ['library-darukade-10184', undefined],
    ['library-darukade-10185', undefined],
    ['library-darukade-7995', undefined],
    ['library-darukade-8672', undefined],
    ['library-darukade-7009', undefined],
    ['library-darukade-9297', 14],
    ['library-darukade-9327', 60],
    ['library-darukade-9440', undefined],
    ['library-darukade-9447', undefined],
    ['library-darukade-9335', undefined],
    ['library-darukade-9483', undefined],
    ['library-darukade-9673', undefined],
    ['library-darukade-9706', 30],
    ['library-darukade-9707', 30],
    ['library-darukade-9708', 30],
    ['library-darukade-9222', undefined],
    ['library-darukade-9794', undefined],
    ['library-darukade-7726', undefined],
    ['library-darukade-9903', 2],
    ['library-darukade-4292', undefined],
    ['library-darukade-8387', undefined],
    ['library-darukade-8388', undefined],
    ['library-darukade-8850', 2],
    ['library-darukade-8851', 2],
    ['library-darukade-5553', undefined],
    ['library-darukade-9395', undefined],
    ['library-darukade-10153', 2],
    ['library-darukade-10154', 2],
    ['library-darukade-4285', undefined],
    ['library-darukade-7270', undefined],
    ['library-darukade-7329', undefined],
    ['library-darukade-9495', undefined],
    ['library-darukade-8383', undefined],
    ['library-darukade-7271', undefined],
    ['library-darukade-4288', undefined],
    ['library-darukade-4289', undefined],
    ['library-darukade-4290', undefined],
    ['library-darukade-8384', undefined],
    ['library-darukade-8385', undefined],
    ['library-darukade-8386', undefined],
    ['library-darukade-8046', 36],
    ['library-darukade-4293', undefined],
    ['library-darukade-8508', undefined],
    ['library-darukade-8510', undefined],
    ['library-darukade-11160', undefined],
    ['library-darukade-8315', 30],
    ['library-darukade-9152', 30],
    ['library-darukade-8511', undefined],
    ['library-darukade-8512', undefined],
    ['library-darukade-7638', undefined],
    ['library-darukade-11262', 1],
    ['library-darukade-11268', 1],
    ['library-darukade-9791', undefined],
    ['library-darukade-9792', undefined],
    ['library-darukade-9494', undefined],
    ['library-darukade-9631', undefined],
    ['library-darukade-9632', undefined],
    ['library-darukade-9703', undefined],
    ['library-darukade-10626', undefined],
    ['library-darukade-9721', 90],
    ['library-darukade-9770', 60],
    ['library-darukade-10504', undefined],
    ['library-darukade-10499', undefined],
    ['library-darukade-10512', undefined],
    ['library-darukade-9634', undefined],
    ['library-darukade-9635', undefined],
    ['library-darukade-4018', undefined],
    ['library-darukade-11302', 60],
    ['library-darukade-9640', undefined],
    ['library-darukade-9567', undefined],
    ['library-darukade-10413', undefined],
    ['library-darukade-10719', undefined],
    ['library-darukade-9629', undefined],
    ['library-darukade-11058', undefined],
    ['library-darukade-11060', undefined],
    ['library-darukade-3119', undefined],
    ['library-darukade-10333', undefined],
    ['library-darukade-10690', undefined],
    ['library-darukade-11061', undefined],
    ['library-darukade-11066', undefined],
    ['library-darukade-11075', undefined],
    ['library-darukade-10967', undefined],
    ['library-darukade-10968', undefined],
    ['library-darukade-11076', undefined],
    ['library-darukade-11078', undefined],
    ['library-darukade-11081', undefined],
    ['library-darukade-10337', undefined],
    ['library-darukade-10338', undefined],
    ['library-darukade-10969', undefined],
    ['library-darukade-10970', undefined],
    ['library-darukade-10971', undefined],
    ['library-darukade-10872', 60],
    ['library-darukade-11083', undefined],
    ['library-darukade-11084', undefined],
    ['library-darukade-11085', undefined],
    ['library-darukade-12217', undefined],
    ['library-darukade-12218', undefined],
    ['library-darukade-12219', undefined],
    ['library-darukade-12248', undefined],
    ['library-darukade-12249', undefined],
    ['library-darukade-12294', 4],
    ['library-darukade-12668', 1],
    ['library-darukade-12669', 1],
    ['library-darukade-12671', 2],
    ['library-darukade-10657', undefined],
    ['library-darukade-10658', undefined],
    ['library-darukade-10972', undefined],
    ['library-darukade-10973', undefined],
    ['library-darukade-10974', undefined],
    ['library-darukade-12673', 2],
    ['library-darukade-12675', 2],
    ['library-darukade-12676', 2],
    ['library-darukade-10388', undefined],
    ['library-darukade-10661', undefined],
    ['library-darukade-10662', undefined],
    ['library-darukade-10975', undefined],
    ['library-darukade-10976', undefined],
    ['library-darukade-10416', undefined],
    ['library-darukade-10663', undefined],
    ['library-darukade-10664', undefined],
    ['library-darukade-11225', undefined],
    ['library-darukade-11305', undefined],
    ['library-darukade-12220', undefined],
    ['library-darukade-8734', undefined],
    ['library-darukade-12213', undefined],
    ['library-darukade-12216', undefined],
    ['library-darukade-9012', undefined],
    ['library-darukade-12052', undefined],
    ['library-darukade-12147', undefined],
    ['library-darukade-9627', undefined],
    ['library-darukade-11698', undefined],
    ['library-darukade-12138', undefined],
    ['library-darukade-8559', undefined],
    ['library-darukade-9689', undefined],
    ['library-darukade-11369', undefined],
    ['library-darukade-11955', undefined],
    ['library-darukade-9618', 30],
    ['library-darukade-10408', 90],
    ['library-darukade-10463', undefined],
    ['library-darukade-11832', undefined],
    ['library-darukade-12077', undefined],
    ['library-darukade-12078', undefined],
    ['library-darukade-12079', undefined],
    ['library-darukade-12085', undefined],
    ['library-darukade-12092', undefined],
    ['library-darukade-13614', 2],
    ['library-darukade-13615', 2],
    ['library-darukade-7594', 30],
    ['library-darukade-10275', 60],
    ['library-darukade-11063', undefined],
    ['library-darukade-12080', undefined],
    ['library-darukade-12244', undefined],
    ['library-darukade-5752', undefined],
    ['library-darukade-7990', 120],
    ['library-darukade-8623', 60],
    ['library-darukade-5945', 100],
    ['library-darukade-13887', undefined],
    ['library-darukade-13886', undefined],
    ['library-darukade-5748', undefined],
    ['library-darukade-12269', undefined],
    ['library-darukade-10291', undefined],
    ['library-darukade-12250', undefined],
    ['library-darukade-9343', undefined],
    ['library-darukade-11065', undefined],
    ['library-darukade-9657', 120],
    ['library-darukade-11062', undefined],
    ['library-darukade-11068', undefined],
    ['library-darukade-11069', undefined],
    ['library-darukade-11072', undefined],
    ['library-darukade-11077', undefined],
    ['library-darukade-12109', undefined],
    ['library-darukade-9757', 30],
    ['library-darukade-11064', undefined],
    ['library-darukade-11070', undefined],
    ['library-darukade-11082', undefined],
    ['library-darukade-4713', undefined],
    ['library-darukade-4714', undefined],
    ['library-darukade-11202', undefined],
    ['library-darukade-11203', undefined],
    ['library-darukade-12243', undefined],
    ['library-darukade-10085', 90],
    ['library-darukade-10086', 1],
    ['library-darukade-11079', undefined],
    ['library-darukade-12245', undefined],
    ['library-darukade-12439', undefined],
    ['library-darukade-12440', undefined],
    ['library-darukade-12441', undefined],
    ['library-darukade-12998', 1],
    ['library-darukade-4715', undefined],
    ['library-darukade-4717', undefined],
    ['library-darukade-10089', 60],
    ['library-darukade-9775', 100],
    ['library-darukade-10087', 60],
    ['library-darukade-12824', undefined],
    ['library-darukade-12866', undefined],
    ['library-darukade-12442', undefined],
    ['library-darukade-12443', undefined],
    ['library-darukade-12444', undefined],
    ['library-darukade-12811', undefined],
    ['library-darukade-4718', undefined],
    ['library-darukade-10090', 1],
    ['library-darukade-10088', undefined],
    ['library-darukade-13394', undefined],
    ['library-darukade-11686', undefined],
    ['library-darukade-11687', undefined],
    ['library-darukade-11688', undefined],
    ['library-darukade-9478', 20],
    ['library-darukade-13854', undefined],
    ['library-darukade-13000', undefined],
    ['library-darukade-8620', 30],
    ['library-darukade-11699', undefined],
    ['library-darukade-12353', 16],
    ['library-darukade-12823', undefined],
    ['library-darukade-13094', undefined],
    ['library-darukade-13305', undefined],
    ['library-darukade-6934', 60],
    ['library-darukade-5472', 90],
    ['library-darukade-12717', 72],
    ['library-darukade-5870', 1],
    ['library-darukade-5886', 1],
    ['library-darukade-7120', 4],
    ['library-darukade-10213', 3],
    ['library-darukade-10186', 4],
    ['library-darukade-9432', 4],
    ['library-darukade-7147', 5],
    ['library-darukade-9416', 4],
    ['library-darukade-9417', 4],
    ['library-darukade-9433', 3],
    ['library-darukade-9434', 3],
    ['library-darukade-9986', 1],
    ['library-darukade-32259', undefined],
    ['library-darukade-32260', undefined],
    ['library-darukade-32897', undefined],
    ['library-darukade-35234', undefined],
    ['library-darukade-25477', undefined],
    ['library-darukade-34803', undefined],
    ['library-darukade-21024', 30],
    ['library-darukade-27025', 100],
    ['library-darukade-35283', undefined],
    ['library-darukade-35284', undefined],
    ['library-darukade-26806', undefined],
    ['library-darukade-28465', undefined],
    ['library-darukade-34231', undefined],
    ['library-darukade-34516', undefined],
    ['library-darukade-27282', undefined],
    ['library-darukade-14173', 30],
    ['library-darukade-23091', undefined],
    ['library-darukade-23132', undefined],
    ['library-darukade-25588', undefined],
    ['library-darukade-29033', undefined],
    ['library-darukade-34052', undefined],
    ['library-darukade-35286', undefined],
    ['library-darukade-16073', undefined],
    ['library-darukade-19505', undefined],
    ['library-darukade-28464', undefined],
    ['library-darukade-28479', undefined],
    ['library-darukade-30288', undefined],
    ['library-darukade-34234', undefined],
    ['library-darukade-16024', undefined],
    ['library-darukade-12515', undefined],
    ['library-darukade-35142', undefined],
    ['library-darukade-8717', 60],
    ['library-darukade-19503', undefined],
    ['library-darukade-32047', undefined],
    ['library-darukade-32845', undefined],
    ['library-darukade-19133', undefined],
    ['library-darukade-19917', undefined],
    ['library-darukade-24826', undefined],
    ['library-darukade-31996', undefined],
    ['library-darukade-27929', 30],
    ['library-darukade-17892', undefined],
    ['library-darukade-15474', undefined],
    ['library-darukade-15475', undefined],
    ['library-darukade-19614', 15],
    ['library-darukade-15083', 30],
    ['library-darukade-24827', undefined],
    ['library-darukade-32655', undefined],
    ['library-darukade-33047', undefined],
    ['library-darukade-6160', 1],
    ['library-darukade-18974', undefined],
    ['library-darukade-18975', undefined],
    ['library-darukade-30451', undefined],
    ['library-darukade-30523', undefined],
    ['library-darukade-12046', undefined],
    ['library-darukade-18973', undefined],
    ['library-darukade-28786', undefined],
    ['library-darukade-34019', undefined],
    ['library-darukade-31680', undefined],
    ['library-darukade-34507', undefined],
    ['library-darukade-12524', undefined],
    ['library-darukade-21151', undefined],
    ['library-darukade-26985', undefined],
    ['library-darukade-31683', undefined],
    ['library-darukade-25821', undefined],
    ['library-darukade-30808', undefined],
    ['library-darukade-30904', undefined],
    ['library-darukade-31535', undefined],
    ['library-darukade-31777', undefined],
    ['library-darukade-32213', undefined],
    ['library-darukade-7548', undefined],
    ['library-darukade-24477', undefined],
    ['library-darukade-24958', undefined],
    ['library-darukade-25820', undefined],
    ['library-darukade-30946', undefined],
    ['library-darukade-19141', undefined],
    ['library-darukade-27456', undefined],
    ['library-darukade-31309', undefined],
    ['library-darukade-32312', undefined],
    ['library-darukade-24249', undefined],
    ['library-darukade-24250', undefined],
    ['library-darukade-24252', undefined],
    ['library-darukade-23247', undefined],
    ['library-darukade-29312', undefined],
    ['library-darukade-29318', undefined],
    ['library-darukade-31790', undefined],
    ['library-darukade-31551', undefined],
    ['library-darukade-31803', undefined],
    ['library-darukade-32313', undefined],
    ['library-darukade-32631', undefined],
    ['library-darukade-23246', undefined],
    ['library-darukade-29313', undefined],
    ['library-darukade-31039', undefined],
    ['library-darukade-32628', undefined],
    ['library-darukade-34654', 15],
    ['library-darukade-24062', 7],
    ['library-darukade-28704', undefined],
    ['library-darukade-28705', undefined],
    ['library-darukade-29308', undefined],
    ['library-darukade-29311', undefined],
    ['library-darukade-29314', undefined],
    ['library-darukade-34684', undefined],
    ['library-darukade-26571', undefined],
    ['library-darukade-32239', undefined],
    ['library-darukade-32243', undefined],
    ['library-darukade-32245', undefined],
    ['library-darukade-32246', undefined],
    ['library-darukade-24538', undefined],
    ['library-darukade-27455', undefined],
    ['library-darukade-32244', undefined],
    ['library-darukade-27452', undefined],
    ['library-darukade-20544', 20],
    ['library-darukade-33892', undefined],
    ['library-darukade-16327', undefined],
    ['library-darukade-19668', undefined],
    ['library-darukade-23196', undefined],
    ['library-darukade-24031', undefined],
    ['library-darukade-32314', undefined],
    ['library-darukade-32916', undefined],
    ['library-darukade-11778', 30],
    ['library-darukade-11883', 5],
    ['library-darukade-7531', undefined],
    ['library-darukade-31912', undefined],
    ['library-darukade-17582', undefined],
    ['library-darukade-19005', undefined],
    ['library-darukade-22478', undefined],
    ['library-darukade-22482', undefined],
    ['library-darukade-27453', undefined],
    ['library-darukade-11768', 8],
    ['library-darukade-25658', 30],
    ['library-darukade-16329', undefined],
    ['library-darukade-19007', undefined],
    ['library-darukade-29315', undefined],
    ['library-darukade-32613', undefined],
    ['library-darukade-32614', undefined],
    ['library-darukade-32627', undefined],
    ['library-darukade-32630', undefined],
    ['library-darukade-23218', undefined],
    ['library-darukade-25642', undefined],
    ['library-darukade-26455', undefined],
    ['library-darukade-32639', undefined],
    ['library-darukade-32641', undefined],
    ['library-darukade-10169', 100],
    ['library-darukade-22172', undefined],
    ['library-darukade-31650', undefined],
    ['library-darukade-19867', undefined],
    ['library-darukade-23195', undefined],
    ['library-darukade-26462', undefined],
    ['library-darukade-32773', undefined],
    ['library-darukade-8735', undefined],
    ['library-darukade-8736', undefined],
    ['library-darukade-11743', 30],
    ['library-darukade-5960', 30],
    ['library-darukade-26513', 2],
    ['library-darukade-33560', undefined],
    ['library-darukade-19865', undefined],
    ['library-darukade-19866', undefined],
    ['library-darukade-31747', undefined],
    ['library-darukade-30524', undefined],
    ['library-darukade-11742', 30],
    ['library-darukade-4448', 30],
    ['library-darukade-30607', undefined],
    ['library-darukade-19720', undefined],
    ['library-darukade-14191', undefined],
    ['library-darukade-15438', undefined],
    ['library-darukade-15439', undefined],
    ['library-darukade-16303', undefined],
    ['library-darukade-16304', undefined],
    ['library-darukade-31749', undefined],
    ['library-darukade-9886', undefined],
    ['library-darukade-11741', 6],
    ['library-darukade-19653', 60],
    ['library-darukade-34039', undefined],
    ['library-darukade-16302', undefined],
    ['library-darukade-17480', undefined],
    ['library-darukade-30801', undefined],
    ['library-darukade-31378', undefined],
    ['library-darukade-34976', undefined],
    ['library-darukade-34977', undefined],
    ['library-darukade-11740', 50],
    ['library-darukade-26515', undefined],
    ['library-darukade-29683', 60],
    ['library-darukade-30749', undefined],
    ['library-darukade-30768', undefined],
    ['library-darukade-30781', undefined],
    ['library-darukade-30799', undefined],
    ['library-darukade-30800', undefined],
    ['library-darukade-31375', undefined],
    ['library-darukade-11739', 8],
    ['library-darukade-11772', 30],
    ['library-darukade-30238', undefined],
    ['library-darukade-30744', undefined],
    ['library-darukade-30745', undefined],
    ['library-darukade-30746', undefined],
    ['library-darukade-30747', undefined],
    ['library-darukade-30748', undefined],
    ['library-darukade-31376', undefined],
    ['library-darukade-30742', undefined],
    ['library-darukade-30764', undefined],
    ['library-darukade-30766', undefined],
    ['library-darukade-30784', undefined],
    ['library-darukade-30796', undefined],
    ['library-darukade-11771', 18],
    ['library-darukade-20569', undefined],
    ['library-darukade-20989', undefined],
    ['library-darukade-26512', 2],
    ['library-darukade-30735', undefined],
    ['library-darukade-30736', undefined],
    ['library-darukade-30741', undefined],
    ['library-darukade-30763', undefined],
    ['library-darukade-30765', undefined],
    ['library-darukade-30767', undefined],
    ['library-darukade-18790', undefined],
    ['library-darukade-21175', undefined],
    ['library-darukade-30737', undefined],
    ['library-darukade-30743', undefined],
    ['library-darukade-30762', undefined],
    ['library-darukade-31365', undefined],
    ['library-darukade-31377', undefined],
    ['library-darukade-34441', undefined],
    ['library-darukade-10166', 100],
    ['library-darukade-12726', undefined],
    ['library-darukade-19136', undefined],
    ['library-darukade-21176', undefined],
    ['library-darukade-30452', undefined],
    ['library-darukade-31373', undefined],
    ['library-darukade-31374', undefined],
    ['library-darukade-15900', undefined],
    ['library-darukade-20842', 60],
    ['library-darukade-20905', undefined],
    ['library-darukade-21270', 1],
    ['library-darukade-22245', undefined],
    ['library-darukade-31995', undefined],
    ['library-darukade-35145', undefined],
    ['library-darukade-35150', undefined],
    ['library-darukade-9043', undefined],
    ['library-darukade-16652', undefined],
    ['library-darukade-18001', undefined],
    ['library-darukade-24193', 60],
    ['library-darukade-33049', undefined],
    ['library-darukade-34491', undefined],
    ['library-darukade-35141', undefined],
    ['library-darukade-35149', undefined],
    ['library-darukade-14575', 20],
    ['library-darukade-16649', undefined],
    ['library-darukade-18002', undefined],
    ['library-darukade-19120', undefined],
    ['library-darukade-19651', 60],
    ['library-darukade-31998', undefined],
    ['library-darukade-35144', undefined],
    ['library-darukade-11205', 100],
    ['library-darukade-16650', undefined],
    ['library-darukade-18432', undefined],
    ['library-darukade-18434', undefined],
    ['library-darukade-21174', undefined],
    ['library-darukade-23327', undefined],
    ['library-darukade-29682', 60],
    ['library-darukade-31677', undefined],
    ['library-darukade-31682', undefined],
    ['library-darukade-18428', undefined],
    ['library-darukade-18430', undefined],
    ['library-darukade-19652', 60],
    ['library-darukade-27629', undefined],
    ['library-darukade-31676', undefined],
    ['library-darukade-33286', undefined],
    ['library-darukade-31678', undefined],
    ['library-darukade-31679', undefined],
    ['library-darukade-32342', undefined],
    ['library-darukade-32343', undefined],
    ['library-darukade-31675', undefined],
    ['library-darukade-22311', undefined],
    ['library-darukade-11206', 100],
    ['library-darukade-33237', 1],
    ['library-darukade-19616', 50],
    ['library-darukade-16637', undefined],
    ['library-darukade-16730', 14],
    ['library-darukade-35183', 2],
    ['library-darukade-35266', 50],
    ['library-darukade-35267', 50],
    ['library-darukade-18484', undefined],
    ['library-darukade-32192', undefined],
    ['library-darukade-31555', 100],
    ['library-darukade-10198', 10],
    ['library-darukade-11213', 100],
    ['library-darukade-23602', 50],
    ['library-darukade-26722', undefined],
    ['library-darukade-29681', undefined],
    ['library-darukade-30605', undefined],
    ['library-darukade-30809', undefined],
    ['library-darukade-12514', undefined],
    ['library-darukade-22942', undefined],
    ['library-darukade-30638', undefined],
    ['library-darukade-12796', undefined],
    ['library-darukade-19067', 50],
    ['library-darukade-21735', undefined],
    ['library-darukade-28980', undefined],
    ['library-darukade-31681', undefined],
    ['library-darukade-32524', 30],
    ['library-darukade-32911', undefined],
    ['library-darukade-12520', undefined],
    ['library-darukade-12521', undefined],
    ['library-darukade-20612', undefined],
    ['library-darukade-28335', 60],
    ['library-darukade-28978', undefined],
    ['library-darukade-28979', undefined],
    ['library-darukade-29096', undefined],
    ['library-darukade-33197', 100],
    ['library-darukade-12128', undefined],
    ['library-darukade-27149', undefined],
    ['library-darukade-27159', 5],
    ['library-darukade-27410', undefined],
    ['library-darukade-4775', undefined],
    ['library-darukade-32704', undefined],
    ['library-darukade-34266', 1],
    ['library-darukade-34267', 1],
    ['library-darukade-34329', undefined],
    ['library-darukade-31732', undefined],
    ['library-darukade-31670', undefined],
    ['library-darukade-32834', 10],
    ['library-darukade-34265', 1],
    ['library-darukade-34311', undefined],
    ['library-darukade-34317', 2],
    ['library-darukade-34318', 2],
    ['library-darukade-34328', undefined],
    ['library-darukade-34330', undefined],
    ['library-darukade-12523', undefined],
    ['library-darukade-32868', undefined],
    ['library-darukade-33745', undefined],
    ['library-darukade-34269', 1],
    ['library-darukade-34452', 10],
    ['library-darukade-34467', undefined],
    ['library-darukade-34757', 6],
    ['library-darukade-5784', undefined],
    ['library-darukade-7532', 1],
    ['library-darukade-34403', 20],
    ['library-darukade-14317', 12],
    ['library-darukade-29948', undefined],
    ['library-darukade-34603', 1],
    ['library-darukade-34604', 1],
    ['library-darukade-14316', 9],
    ['library-darukade-20850', undefined],
    ['library-darukade-24861', 50],
    ['library-darukade-24956', undefined],
    ['library-darukade-29954', undefined],
    ['library-darukade-19561', 50],
    ['library-darukade-20344', undefined],
    ['library-darukade-30129', undefined],
    ['library-darukade-30132', undefined],
    ['library-darukade-34201', 50],
    ['library-darukade-34165', 10],
    ['library-darukade-34166', 10],
    ['library-darukade-34217', 10],
    ['library-darukade-23723', undefined],
    ['library-darukade-26164', undefined],
    ['library-darukade-27562', undefined],
    ['library-darukade-28487', 50],
    ['library-darukade-30127', undefined],
    ['library-darukade-30128', undefined],
    ['library-darukade-32368', undefined],
    ['library-darukade-34682', undefined],
    ['library-darukade-27486', undefined],
    ['library-darukade-33454', undefined],
    ['library-darukade-34525', undefined],
    ['library-darukade-34526', undefined],
    ['library-darukade-35132', 1],
    ['library-darukade-19134', undefined],
    ['library-darukade-27950', undefined],
    ['library-darukade-28048', undefined],
    ['library-darukade-34536', 1],
    ['library-darukade-34537', 1],
    ['library-darukade-34590', 50],
    ['library-darukade-34646', 120],
    ['library-darukade-34683', undefined],
    ['library-darukade-15014', undefined],
    ['library-darukade-21184', 1],
    ['library-darukade-27949', undefined],
    ['library-darukade-27951', undefined],
    ['library-darukade-34535', 1],
    ['library-darukade-34585', 1],
    ['library-darukade-34586', 1],
    ['library-darukade-34587', undefined],
    ['library-darukade-34588', 50],
    ['library-darukade-29645', undefined],
    ['library-darukade-30903', undefined],
    ['library-darukade-33443', undefined],
    ['library-darukade-34723', undefined],
    ['library-darukade-34712', undefined],
    ['library-darukade-34713', undefined],
    ['library-darukade-34768', undefined],
    ['library-darukade-34769', undefined],
    ['library-darukade-34775', undefined],
    ['library-darukade-34784', undefined],
    ['library-darukade-19122', undefined],
    ['library-darukade-19123', undefined],
    ['library-darukade-20670', undefined],
    ['library-darukade-20672', undefined],
    ['library-darukade-33001', undefined],
    ['library-darukade-33029', 1],
    ['library-darukade-33099', undefined],
    ['library-darukade-33196', undefined],
    ['library-darukade-33198', 2],
    ['library-darukade-18494', undefined],
    ['library-darukade-18498', undefined],
    ['library-darukade-19130', undefined],
    ['library-darukade-21032', 1],
    ['library-darukade-27946', undefined],
    ['library-darukade-32858', undefined],
    ['library-darukade-33039', undefined],
    ['library-darukade-33679', undefined],
    ['library-darukade-33680', undefined],
    ['library-darukade-21029', 1],
    ['library-darukade-32996', 1],
    ['library-darukade-33255', 22],
    ['library-darukade-33256', 22],
    ['library-darukade-33262', 38],
    ['library-darukade-33750', undefined],
    ['library-darukade-24918', undefined],
    ['library-darukade-25828', undefined],
    ['library-darukade-25829', undefined],
    ['library-darukade-32779', undefined],
    ['library-darukade-32975', undefined],
    ['library-darukade-33790', undefined],
    ['library-darukade-33900', 1],
    ['library-darukade-32741', undefined],
    ['library-darukade-24917', undefined],
    ['library-darukade-32985', 25],
    ['library-darukade-33776', 200],
    ['library-darukade-32974', undefined],
    ['library-darukade-33807', undefined],
    ['library-darukade-33808', undefined],
    ['library-darukade-33809', undefined],
    ['library-darukade-33904', 1],
    ['library-darukade-33905', 1],
    ['library-darukade-27567', undefined],
    ['library-darukade-33708', 20],
    ['library-darukade-33738', 27],
    ['library-darukade-33804', undefined],
    ['library-darukade-33805', undefined],
    ['library-darukade-33806', undefined],
    ['library-darukade-19508', undefined],
    ['library-darukade-27846', undefined],
    ['library-darukade-32468', undefined],
    ['library-darukade-33435', undefined],
    ['library-darukade-33890', 10],
    ['library-darukade-33899', 1],
    ['library-darukade-33927', 20],
    ['library-darukade-33928', 20],
    ['library-darukade-19509', undefined],
    ['library-darukade-20060', undefined],
    ['library-darukade-24922', undefined],
    ['library-darukade-29550', undefined],
    ['library-darukade-33358', 34],
    ['library-darukade-33584', undefined],
    ['library-darukade-33855', undefined],
    ['library-darukade-33378', 1],
    ['library-darukade-33383', 4],
    ['library-darukade-33382', 24],
    ['library-darukade-33391', 22],
    ['library-darukade-33356', 44],
    ['library-darukade-33357', 12],
    ['library-darukade-18488', undefined],
    ['library-darukade-4748', undefined],
    ['library-darukade-33648', undefined],
    ['library-darukade-33556', 10],
    ['library-darukade-30130', undefined],
    ['library-darukade-31308', undefined],
    ['library-darukade-22914', undefined],
    ['library-darukade-15902', undefined],
    ['library-darukade-27947', undefined],
    ['library-darukade-30225', undefined],
    ['library-darukade-31960', undefined],
    ['library-darukade-31955', 1],
    ['library-darukade-31894', 4],
    ['library-darukade-29646', undefined],
    ['library-darukade-32425', 15],
    ['library-darukade-30228', undefined],
    ['library-darukade-29650', 10],
    ['library-darukade-29647', 20],
    ['library-darukade-32045', 60],
    ['library-darukade-32082', 1],
    ['library-darukade-32083', 1],
    ['library-darukade-32084', 1],
    ['library-darukade-32097', 3],
    ['library-darukade-32030', 70],
    ['library-darukade-32648', 13],
    ['library-darukade-32649', 13],
    ['library-darukade-23748', undefined],
    ['library-darukade-23746', undefined],
    ['library-darukade-31832', undefined],
    ['library-darukade-31701', 1],
    ['library-darukade-32068', undefined],
    ['library-darukade-31658', 70],
    ['library-darukade-30229', undefined],
    ['library-darukade-32647', 13],
    ['library-darukade-5457', 1],
    ['library-darukade-31833', undefined],
    ['library-darukade-31719', 1],
    ['library-darukade-31656', 48],
    ['library-darukade-31627', undefined],
    ['library-darukade-31628', undefined],
    ['library-darukade-31652', 15],
    ['library-darukade-32285', 58],
    ['library-darukade-32286', 16],
    ['library-darukade-24197', 60],
    ['library-darukade-5055', 1],
    ['library-darukade-32387', 1],
    ['library-darukade-32610', 1],
    ['library-darukade-32611', 1],
    ['library-darukade-31728', 5],
    ['library-darukade-32715', 8],
    ['library-darukade-32716', 8],
    ['library-darukade-31780', undefined],
    ['library-darukade-32180', 16],
    ['library-darukade-30226', undefined],
    ['library-darukade-32386', 1],
    ['library-darukade-32393', 1],
    ['library-darukade-32394', 1],
    ['library-darukade-32712', 7],
    ['library-darukade-32713', 8],
    ['library-darukade-32714', 10],
    ['library-darukade-24957', undefined],
    ['library-darukade-27945', undefined],
    ['library-darukade-30055', 30],
    ['library-darukade-32389', 1],
    ['library-darukade-32390', 1],
    ['library-darukade-32391', 1],
    ['library-darukade-32695', 10],
    ['library-darukade-32696', 7],
    ['library-darukade-32697', 8],
    ['library-darukade-32689', undefined],
    ['library-darukade-25285', undefined],
    ['library-darukade-32384', 1],
    ['library-darukade-32385', 1],
    ['library-darukade-32388', 1],
    ['library-darukade-31241', undefined],
    ['library-darukade-31242', undefined],
    ['library-darukade-31243', undefined],
    ['library-darukade-32287', 200],
    ['library-darukade-32397', undefined],
    ['library-darukade-30673', undefined],
    ['library-darukade-32378', 1],
    ['library-darukade-32382', 1],
    ['library-darukade-32383', 1],
    ['library-darukade-32432', undefined],
    ['library-darukade-31238', undefined],
    ['library-darukade-31239', undefined],
    ['library-darukade-31240', undefined],
    ['library-darukade-32173', undefined],
    ['library-darukade-17797', undefined],
    ['library-darukade-30985', undefined],
    ['library-darukade-31188', undefined],
    ['library-darukade-31195', undefined],
    ['library-darukade-32334', undefined],
    ['library-darukade-32336', undefined],
    ['library-darukade-30880', 1],
    ['library-darukade-30867', 1],
    ['library-darukade-31079', 1],
    ['library-darukade-31088', 1],
    ['library-darukade-30991', undefined],
    ['library-darukade-31098', 30],
    ['library-darukade-31099', 30],
    ['library-darukade-30986', undefined],
    ['library-darukade-30987', undefined],
    ['library-darukade-9597', undefined],
    ['library-darukade-30652', undefined],
    ['library-darukade-30988', undefined],
    ['library-darukade-30989', undefined],
    ['library-darukade-30990', undefined],
    ['library-darukade-31090', 1],
    ['library-darukade-31092', 1],
    ['library-darukade-30647', 20],
    ['library-darukade-30999', undefined],
    ['library-darukade-30624', 1],
    ['library-darukade-31078', 1],
    ['library-darukade-30644', 30],
    ['library-darukade-30645', 26],
    ['library-darukade-30646', 22],
    ['library-darukade-31042', 4],
    ['library-darukade-31550', undefined],
    ['library-darukade-9844', undefined],
    ['library-darukade-30738', 150],
    ['library-darukade-29675', 1],
    ['library-darukade-29677', 1],
    ['library-darukade-31147', 10],
    ['library-darukade-31347', 2],
    ['library-darukade-31362', 5],
    ['library-darukade-30625', 1],
    ['library-darukade-30637', 1],
    ['library-darukade-30639', 20],
    ['library-darukade-30640', 20],
    ['library-darukade-30660', 20],
    ['library-darukade-30712', 70],
    ['library-darukade-30713', 70],
    ['library-darukade-20545', 1],
    ['library-darukade-31059', 8],
    ['library-darukade-31193', 1],
    ['library-darukade-31231', 7],
    ['library-darukade-31249', 1],
    ['library-darukade-31254', 1],
    ['library-darukade-31338', 5],
    ['library-darukade-31361', 5],
    ['library-darukade-31495', undefined],
    ['library-darukade-13512', undefined],
    ['library-darukade-31543', 200],
    ['library-darukade-31252', 1],
    ['library-darukade-31253', 1],
    ['library-darukade-31255', 1],
    ['library-darukade-31492', undefined],
    ['library-darukade-31493', undefined],
    ['library-darukade-31494', undefined],
    ['library-darukade-31055', 8],
    ['library-darukade-31056', 8],
    ['library-darukade-31057', 8],
    ['library-darukade-22320', undefined],
    ['library-darukade-31031', undefined],
    ['library-darukade-31247', 1],
    ['library-darukade-31250', 1],
    ['library-darukade-31251', 1],
    ['library-darukade-31058', 8],
    ['library-darukade-31053', 10],
    ['library-darukade-31054', 10],
    ['library-darukade-31218', undefined],
    ['library-darukade-31490', undefined],
    ['library-darukade-31491', undefined],
    ['library-darukade-18655', undefined],
    ['library-darukade-31070', undefined],
    ['library-darukade-31244', 1],
    ['library-darukade-31245', 1],
    ['library-darukade-31246', 1],
    ['library-darukade-31248', 1],
    ['library-darukade-31185', 1],
    ['library-darukade-31062', undefined],
    ['library-darukade-31203', 1],
    ['library-darukade-31061', 20],
    ['library-darukade-31060', 8],
    ['library-darukade-18654', undefined],
    ['library-darukade-29686', 3],
    ['library-darukade-31204', 1],
    ['library-darukade-31220', 1],
    ['library-darukade-31192', 1],
    ['library-darukade-31194', 1],
    ['library-darukade-31207', 60],
    ['library-darukade-31225', 20],
    ['library-darukade-31227', 20],
    ['library-darukade-31229', 20],
    ['library-darukade-16355', undefined],
    ['library-darukade-16360', undefined],
    ['library-darukade-18027', 10],
    ['library-darukade-18826', undefined],
    ['library-darukade-29669', 1],
    ['library-darukade-29670', 1],
    ['library-darukade-29671', 1],
    ['library-darukade-29685', 4],
    ['library-darukade-29732', 10],
    ['library-darukade-18593', 10],
    ['library-darukade-14971', undefined],
    ['library-darukade-14973', undefined],
    ['library-darukade-14974', undefined],
    ['library-darukade-29818', 70],
    ['library-darukade-29819', 50],
    ['library-darukade-29840', 20],
    ['library-darukade-29820', undefined],
    ['library-darukade-25134', undefined],
    ['library-darukade-29327', undefined],
    ['library-darukade-14514', undefined],
    ['library-darukade-16357', undefined],
    ['library-darukade-21261', 1],
    ['library-darukade-29334', undefined],
    ['library-darukade-29335', 150],
    ['library-darukade-29953', undefined],
    ['library-darukade-29567', 325],
    ['library-darukade-29566', undefined],
    ['library-darukade-29568', undefined],
    ['library-darukade-29561', 10],
    ['library-darukade-29967', undefined],
    ['library-darukade-29368', 150],
    ['library-darukade-29333', undefined],
    ['library-darukade-21405', undefined],
    ['library-darukade-29514', 10],
    ['library-darukade-29515', 10],
    ['library-darukade-30276', 200],
    ['library-darukade-29024', undefined],
    ['library-darukade-29964', undefined],
    ['library-darukade-24953', 5],
    ['library-darukade-17548', undefined],
    ['library-darukade-19961', undefined],
    ['library-darukade-16889', undefined],
    ['library-darukade-30208', undefined],
    ['library-darukade-28232', 10],
    ['library-darukade-30298', 1],
    ['library-darukade-29018', undefined],
    ['library-darukade-30460', 70],
    ['library-darukade-29017', undefined],
    ['library-darukade-29021', undefined],
    ['library-darukade-21407', undefined],
    ['library-darukade-14895', undefined],
    ['library-darukade-28264', 60],
    ['library-darukade-17835', undefined],
    ['library-darukade-17891', undefined],
    ['library-darukade-28262', 15],
    ['library-darukade-30017', 1],
    ['library-darukade-13951', 24],
    ['library-darukade-23453', undefined],
    ['library-darukade-24146', undefined],
    ['library-darukade-30095', undefined],
    ['library-darukade-30138', 1],
    ['library-darukade-30139', 1],
    ['library-darukade-30171', undefined],
    ['library-darukade-16407', 24],
    ['library-darukade-30087', 5],
    ['library-darukade-30103', undefined],
    ['library-darukade-8248', 200],
    ['library-darukade-21608', undefined],
    ['library-darukade-21657', undefined],
    ['library-darukade-21708', undefined],
    ['library-darukade-21709', undefined],
    ['library-darukade-12608', 60],
    ['library-darukade-19144', 12],
    ['library-darukade-24869', 10],
    ['library-darukade-28734', undefined],
    ['library-darukade-28736', undefined],
    ['library-darukade-21613', undefined],
    ['library-darukade-21651', undefined],
    ['library-darukade-21653', undefined],
    ['library-darukade-12320', undefined],
    ['library-darukade-14927', undefined],
    ['library-darukade-19143', 12],
    ['library-darukade-21361', undefined],
    ['library-darukade-21607', undefined],
    ['library-darukade-21652', undefined],
    ['library-darukade-8247', 50],
    ['library-darukade-8245', 120],
    ['library-darukade-28352', undefined],
    ['library-darukade-28354', undefined],
    ['library-darukade-19142', 12],
    ['library-darukade-22768', 1],
    ['library-darukade-28367', undefined],
    ['library-darukade-21650', undefined],
    ['library-darukade-21605', undefined],
    ['library-darukade-18234', undefined],
    ['library-darukade-28350', 100],
    ['library-darukade-28353', undefined],
    ['library-darukade-28355', undefined],
    ['library-darukade-28356', undefined],
    ['library-darukade-28365', undefined],
    ['library-darukade-28366', undefined],
    ['library-darukade-29132', 1],
    ['library-darukade-29133', 1],
    ['library-darukade-29134', 1],
    ['library-darukade-13907', 240],
    ['library-darukade-14288', 100],
    ['library-darukade-29235', 1],
    ['library-darukade-29236', 1],
    ['library-darukade-29237', 1],
    ['library-darukade-27424', 100],
    ['library-darukade-29006', 1],
    ['library-darukade-28874', 1],
    ['library-darukade-28875', 1],
    ['library-darukade-25479', 10],
    ['library-darukade-29256', 1],
    ['library-darukade-29238', 1],
    ['library-darukade-22277', 1],
    ['library-darukade-28812', 1],
    ['library-darukade-28754', 1],
    ['library-darukade-28927', 1],
    ['library-darukade-28928', 1],
    ['library-darukade-28929', 1],
    ['library-darukade-22108', 18],
    ['library-darukade-24825', 1],
    ['library-darukade-16910', 1],
    ['library-darukade-27035', 1],
    ['library-darukade-28753', 200],
    ['library-darukade-28749', 1],
    ['library-darukade-28750', 1],
    ['library-darukade-28752', 1],
    ['library-darukade-28971', 60],
    ['library-darukade-28923', 1],
    ['library-darukade-28924', 1],
    ['library-darukade-28925', 1],
    ['library-darukade-21139', 12],
    ['library-darukade-29037', 1],
    ['library-darukade-27425', 60],
    ['library-darukade-27430', 20],
    ['library-darukade-27435', 1],
    ['library-darukade-27436', 1],
    ['library-darukade-27437', 1],
    ['library-darukade-19278', 1],
    ['library-darukade-21138', 12],
    ['library-darukade-28930', 3],
    ['library-darukade-28931', 4],
    ['library-darukade-27457', 1],
    ['library-darukade-13904', 30],
    ['library-darukade-20604', 100],
    ['library-darukade-27438', 1],
    ['library-darukade-14694', 10],
    ['library-darukade-19269', 1],
    ['library-darukade-21136', 12],
    ['library-darukade-9996', 40],
    ['library-darukade-21237', 100],
    ['library-darukade-23969', 8],
    ['library-darukade-23970', 7],
    ['library-darukade-27528', 50],
    ['library-darukade-21134', 12],
    ['library-darukade-17073', 8],
    ['library-darukade-17075', 10],
    ['library-darukade-18555', 5],
    ['library-darukade-27526', 50],
    ['library-darukade-22542', 7],
    ['library-darukade-21133', 12],
    ['library-darukade-13437', 14],
    ['library-darukade-17070', 10],
    ['library-darukade-16898', 10],
    ['library-darukade-16903', 7],
    ['library-darukade-24186', 1],
    ['library-darukade-22229', undefined],
    ['library-darukade-27231', undefined],
    ['library-darukade-27226', undefined],
    ['library-darukade-24817', 7],
    ['library-darukade-16907', 7],
    ['library-darukade-27221', 1],
    ['library-darukade-27223', 1],
    ['library-darukade-27224', 1],
    ['library-darukade-16906', 7],
    ['library-darukade-27927', 300],
    ['library-darukade-8056', 60],
    ['library-darukade-28023', undefined],
    ['library-darukade-22363', 1],
    ['library-darukade-28175', 8],
    ['library-darukade-8053', 60],
    ['library-darukade-8054', 60],
    ['library-darukade-28166', 7],
    ['library-darukade-28167', 7],
    ['library-darukade-28170', 7],
    ['library-darukade-25240', 2],
    ['library-darukade-25238', 1],
    ['library-darukade-18518', 1],
    ['library-darukade-22037', 24],
    ['library-darukade-14760', 1],
    ['library-darukade-25297', 30],
    ['library-darukade-25232', 30],
    ['library-darukade-24926', 45],
    ['library-darukade-22109', 18],
    ['library-darukade-18520', 1],
    ['library-darukade-17213', undefined],
    ['library-darukade-21406', undefined],
    ['library-darukade-17518', 60],
    ['library-darukade-12445', 60],
    ['library-darukade-22055', 30],
    ['library-darukade-26322', 1],
    ['library-darukade-22053', 30],
    ['library-darukade-26172', 3],
    ['library-darukade-7577', 16],
    ['library-darukade-20756', 14],
    ['library-darukade-20248', 12],
    ['library-darukade-22872', 100],
    ['library-darukade-25249', undefined],
    ['library-darukade-23722', 30],
    ['library-darukade-22049', 18],
    ['library-darukade-26422', 5],
    ['library-darukade-26427', 100],
    ['library-darukade-26431', 1],
    ['library-darukade-26432', 1],
    ['library-darukade-26433', 1],
    ['library-darukade-26418', 4],
    ['library-darukade-26419', 4],
    ['library-darukade-7576', 18],
    ['library-darukade-23721', 30],
    ['library-darukade-23753', undefined],
    ['library-darukade-22048', 18],
    ['library-darukade-23940', 70],
    ['library-darukade-12119', 20],
    ['library-darukade-12171', 50],
    ['library-darukade-17248', undefined],
    ['library-darukade-20055', 60],
    ['library-darukade-22041', 18],
    ['library-darukade-24555', 90],
    ['library-darukade-25662', 1],
    ['library-darukade-26788', undefined],
    ['library-darukade-9994', 70],
    ['library-darukade-26785', undefined],
    ['library-darukade-24588', 5],
    ['library-darukade-25647', 7],
    ['library-darukade-18980', 30],
    ['library-darukade-18979', 26],
    ['library-darukade-26033', 60],
    ['library-darukade-26034', 72],
    ['library-darukade-19082', undefined],
    ['library-darukade-19203', 5],
    ['library-darukade-17132', undefined],
    ['library-darukade-11285', undefined],
    ['library-darukade-12554', 1],
    ['library-darukade-12555', 1],
    ['library-darukade-15365', 14],
    ['library-darukade-15366', 16],
    ['library-darukade-26569', 1],
    ['library-darukade-26787', undefined],
    ['library-darukade-26793', undefined],
    ['library-darukade-26794', undefined],
    ['library-darukade-12738', 1],
    ['library-darukade-14489', 60],
    ['library-darukade-17589', undefined],
    ['library-darukade-20780', undefined],
    ['library-darukade-24742', 2],
    ['library-darukade-24844', 1],
    ['library-darukade-26565', 1],
    ['library-darukade-26678', 1],
    ['library-darukade-26977', 25],
    ['library-darukade-27034', 1],
    ['library-darukade-5453', undefined],
    ['library-darukade-24974', 1],
    ['library-darukade-24975', 1],
    ['library-darukade-24971', 1],
    ['library-darukade-7025', 10],
    ['library-darukade-19970', undefined],
    ['library-darukade-24858', undefined],
    ['library-darukade-15369', 1],
    ['library-darukade-17325', 10],
    ['library-darukade-23393', 100],
    ['library-darukade-24973', 1],
    ['library-darukade-25651', 1],
    ['library-darukade-25764', 2],
    ['library-darukade-12170', undefined],
    ['library-darukade-14998', 30],
    ['library-darukade-16517', undefined],
    ['library-darukade-20603', 100],
    ['library-darukade-25748', 1],
    ['library-darukade-25749', 1],
    ['library-darukade-26666', undefined],
    ['library-darukade-26674', 1],
    ['library-darukade-18092', 50],
    ['library-darukade-24965', 12],
    ['library-darukade-24966', 12],
    ['library-darukade-25744', 1],
    ['library-darukade-25746', 1],
    ['library-darukade-25747', 1],
    ['library-darukade-8615', 30],
    ['library-darukade-7546', 30],
    ['library-darukade-11983', 60],
    ['library-darukade-13825', 200],
    ['library-darukade-18093', 100],
    ['library-darukade-22917', 10],
    ['library-darukade-22918', 8],
    ['library-darukade-25565', 40],
    ['library-darukade-25741', 1],
    ['library-darukade-25742', 1],
    ['library-darukade-25743', 1],
    ['library-darukade-10017', 100],
    ['library-darukade-11974', 10],
    ['library-darukade-11975', 10],
    ['library-darukade-24743', 2],
    ['library-darukade-25739', 1],
    ['library-darukade-25740', 1],
    ['library-darukade-4423', undefined],
    ['library-darukade-24741', 60],
    ['library-darukade-24723', undefined],
    ['library-darukade-24873', undefined],
    ['library-darukade-25736', 1],
    ['library-darukade-25737', 1],
    ['library-darukade-25738', 1],
    ['library-darukade-24901', 30],
    ['library-darukade-10045', 10],
    ['library-darukade-10047', 10],
    ['library-darukade-24857', 1],
    ['library-darukade-24823', undefined],
    ['library-darukade-23917', 10],
    ['library-darukade-23918', 10],
    ['library-darukade-24559', 10],
    ['library-darukade-9130', 90],
    ['library-darukade-25562', 2],
    ['library-darukade-25731', 1],
    ['library-darukade-25732', 1],
    ['library-darukade-25745', 1],
    ['library-darukade-25532', 1],
    ['library-darukade-25564', 1],
    ['library-darukade-24560', 8],
    ['library-darukade-24561', 7],
    ['library-darukade-23988', 1],
    ['library-darukade-25493', 1],
    ['library-darukade-25448', 12],
    ['library-darukade-25716', 63],
    ['library-darukade-25733', 1],
    ['library-darukade-25734', 1],
    ['library-darukade-24554', 8],
    ['library-darukade-24558', 10],
    ['library-darukade-14331', undefined],
    ['library-darukade-23979', 1],
    ['library-darukade-23986', 1],
    ['library-darukade-23987', 1],
    ['library-darukade-25380', 100],
    ['library-darukade-25385', 100],
    ['library-darukade-25387', 60],
    ['library-darukade-22548', 60],
    ['library-darukade-7578', 14],
    ['library-darukade-20247', 10],
    ['library-darukade-20700', undefined],
    ['library-darukade-23762', undefined],
    ['library-darukade-23982', 1],
    ['library-darukade-23983', 1],
    ['library-darukade-23984', 1],
    ['library-darukade-25513', undefined],
    ['library-darukade-25514', undefined],
    ['library-darukade-6710', 20],
    ['library-darukade-6711', 70],
    ['library-darukade-6948', 9],
    ['library-darukade-19106', 240],
    ['library-darukade-19437', undefined],
    ['library-darukade-22940', undefined],
    ['library-darukade-23760', 1],
    ['library-darukade-23978', 1],
    ['library-darukade-23980', 1],
    ['library-darukade-23981', 1],
    ['library-darukade-12999', 70],
    ['library-darukade-16612', 90],
    ['library-darukade-20296', 27],
    ['library-darukade-23764', undefined],
    ['library-darukade-23934', 70],
    ['library-darukade-23935', 70],
    ['library-darukade-23976', 1],
    ['library-darukade-23977', 1],
    ['library-darukade-24413', 1],
    ['library-darukade-14332', 60],
    ['library-darukade-18070', 1],
    ['library-darukade-19877', 1],
    ['library-darukade-18128', 55],
    ['library-darukade-18130', 55],
    ['library-darukade-18757', 12],
    ['library-darukade-19436', undefined],
    ['library-darukade-23985', 1],
    ['library-darukade-24082', undefined],
    ['library-darukade-15368', 1],
    ['library-darukade-17432', 50],
    ['library-darukade-17893', undefined],
    ['library-darukade-18125', 55],
    ['library-darukade-18127', 55],
    ['library-darukade-23433', undefined],
    ['library-darukade-24190', 2],
    ['library-darukade-24251', undefined],
    ['library-darukade-24568', 1],
    ['library-darukade-17085', 2],
    ['library-darukade-22792', 1],
    ['library-darukade-22794', 1],
    ['library-darukade-23569', undefined],
    ['library-darukade-23596', undefined],
    ['library-darukade-23597', undefined],
    ['library-darukade-23598', undefined],
    ['library-darukade-24455', 50],
    ['library-darukade-24456', 50],
    ['library-darukade-24461', undefined],
    ['library-darukade-24463', undefined],
    ['library-darukade-24591', undefined],
    ['library-darukade-15234', 360],
    ['library-darukade-17981', undefined],
    ['library-darukade-18777', 1],
    ['library-darukade-18810', 1],
    ['library-darukade-24453', 50],
    ['library-darukade-24454', 70],
    ['library-darukade-24457', 27],
    ['library-darukade-24458', 27],
    ['library-darukade-24465', undefined],
    ['library-darukade-12558', 1],
    ['library-darukade-16538', 20],
    ['library-darukade-18307', undefined],
    ['library-darukade-19411', 1],
    ['library-darukade-19413', 1],
    ['library-darukade-21897', 20],
    ['library-darukade-22793', 1],
    ['library-darukade-24327', 70],
    ['library-darukade-16810', 27],
    ['library-darukade-18776', 1],
    ['library-darukade-20079', undefined],
    ['library-darukade-20293', 1],
    ['library-darukade-20893', 1],
    ['library-darukade-24494', 200],
    ['library-darukade-4617', undefined],
    ['library-darukade-9998', 1],
    ['library-darukade-17116', 1],
    ['library-darukade-18811', 1],
    ['library-darukade-19414', 1],
    ['library-darukade-19417', 1],
    ['library-darukade-24015', undefined],
    ['library-darukade-24018', 54],
    ['library-darukade-24104', 1],
    ['library-darukade-24221', undefined],
    ['library-darukade-24226', undefined],
    ['library-darukade-12557', 1],
    ['library-darukade-14520', 120],
    ['library-darukade-18065', 1],
    ['library-darukade-18183', 1],
    ['library-darukade-24220', undefined],
    ['library-darukade-24222', undefined],
    ['library-darukade-24223', 100],
    ['library-darukade-6543', 1],
    ['library-darukade-7158', 1],
    ['library-darukade-10193', 1],
    ['library-darukade-11254', 1],
    ['library-darukade-11256', 1],
    ['library-darukade-11257', 1],
    ['library-darukade-14285', 100],
    ['library-darukade-24172', 1],
    ['library-darukade-7282', 1],
    ['library-darukade-7283', 1],
    ['library-darukade-7349', 30],
    ['library-darukade-9952', 1],
    ['library-darukade-9975', 1],
    ['library-darukade-10192', 1],
    ['library-darukade-10313', 1],
    ['library-darukade-11122', 30],
    ['library-darukade-15225', 30],
    ['library-darukade-16130', 30],
    ['library-darukade-16725', 30],
    ['library-darukade-17112', 1],
    ['library-darukade-7351', 60],
    ['library-darukade-8064', 30],
    ['library-darukade-8752', 30],
    ['library-darukade-10960', 30],
    ['library-darukade-15335', 30],
    ['library-darukade-16575', 30],
    ['library-darukade-17104', 1],
    ['library-darukade-22305', 1],
    ['library-darukade-22307', 1],
    ['library-darukade-22308', undefined],
    ['library-darukade-22650', 1],
    ['library-darukade-7352', 30],
    ['library-darukade-7569', 30],
    ['library-darukade-8697', 30],
    ['library-darukade-8753', 30],
    ['library-darukade-10234', 30],
    ['library-darukade-14215', 30],
    ['library-darukade-17114', 1],
    ['library-darukade-19291', 30],
    ['library-darukade-22239', undefined],
    ['library-darukade-22241', undefined],
    ['library-darukade-22296', undefined],
    ['library-darukade-22299', undefined],
    ['library-darukade-22300', undefined],
    ['library-darukade-22301', 1],
    ['library-darukade-11002', 1],
    ['library-darukade-12015', 1],
    ['library-darukade-12469', 30],
    ['library-darukade-19315', 60],
    ['library-darukade-7347', 30],
    ['library-darukade-7348', 30],
    ['library-darukade-7986', 30],
    ['library-darukade-8065', 60],
    ['library-darukade-10950', 60],
    ['library-darukade-9963', 120],
    ['library-darukade-7289', 12],
    ['library-darukade-17109', 1],
    ['library-darukade-17110', 1],
    ['library-darukade-17115', 1],
    ['library-darukade-20392', undefined],
    ['library-darukade-20393', undefined],
    ['library-darukade-9414', 30],
    ['library-darukade-17683', 60],
    ['library-darukade-17107', 1],
    ['library-darukade-6541', 1],
    ['library-darukade-23329', undefined],
    ['library-darukade-23330', undefined],
    ['library-darukade-6716', 120],
    ['library-darukade-10949', 30],
    ['library-darukade-15342', 1],
    ['library-darukade-17252', 60],
    ['library-darukade-20602', undefined],
    ['library-darukade-22990', 1],
    ['library-darukade-23301', undefined],
    ['library-darukade-23328', undefined],
    ['library-darukade-5919', 1],
    ['library-darukade-6221', undefined],
    ['library-darukade-6283', 1],
    ['library-darukade-8406', 60],
    ['library-darukade-8242', 120],
    ['library-darukade-6279', 1],
    ['library-darukade-6281', 1],
    ['library-darukade-6282', 1],
    ['library-darukade-21999', 60],
    ['library-darukade-10314', 1],
    ['library-darukade-22834', undefined],
    ['library-darukade-18798', undefined],
    ['library-darukade-8707', 90],
    ['library-darukade-6276', 1],
    ['library-darukade-6277', 1],
    ['library-darukade-6278', 1],
    ['library-darukade-22989', 1],
    ['library-darukade-23049', 60],
    ['library-darukade-22097', undefined],
    ['library-darukade-18796', undefined],
    ['library-darukade-6272', 1],
    ['library-darukade-6273', 1],
    ['library-darukade-6274', 1],
    ['library-darukade-21583', undefined],
    ['library-darukade-21582', undefined],
    ['library-darukade-21333', undefined],
    ['library-darukade-8249', 120],
    ['library-darukade-18929', undefined],
    ['library-darukade-18308', undefined],
    ['library-darukade-6532', 1],
    ['library-darukade-6270', 1],
    ['library-darukade-6271', 1],
    ['library-darukade-21584', undefined],
    ['library-darukade-21585', undefined],
    ['library-darukade-21579', undefined],
    ['library-darukade-22001', 60],
    ['library-darukade-21998', 60],
    ['library-darukade-11750', undefined],
    ['library-darukade-12743', undefined],
    ['library-darukade-9106', 2],
    ['library-darukade-9679', 1],
    ['library-darukade-11255', 2],
    ['library-darukade-21177', 1],
    ['library-darukade-5916', 2],
    ['library-darukade-5917', 2],
    ['library-darukade-8530', 2],
    ['library-darukade-20391', undefined],
    ['library-darukade-20039', undefined],
    ['library-darukade-13034', undefined],
    ['library-darukade-6275', 1],
    ['library-darukade-9104', 2],
    ['library-darukade-9105', 2],
    ['library-darukade-6280', 1],
    ['library-darukade-10002', 2],
    ['library-darukade-7021', 4],
    ['library-darukade-5912', undefined],
    ['library-darukade-5913', undefined],
    ['library-darukade-20040', undefined],
    ['library-darukade-20957', undefined],
    ['library-darukade-19289', undefined],
    ['library-darukade-9681', 1],
    ['library-darukade-9936', 6],
    ['library-darukade-6533', 1],
    ['library-darukade-21803', undefined],
    ['library-darukade-20038', undefined],
    ['library-darukade-20395', undefined],
    ['library-darukade-21973', undefined],
    ['library-darukade-21930', 1],
    ['library-darukade-21923', 1],
    ['library-darukade-21921', 4],
    ['library-darukade-9680', 1],
    ['library-darukade-9783', undefined],
    ['library-darukade-17084', 2],
    ['library-darukade-19412', 1],
    ['library-darukade-7172', 1],
    ['library-darukade-15610', undefined],
    ['library-darukade-15612', undefined],
    ['library-darukade-11391', undefined],
    ['library-darukade-11392', undefined],
    ['library-darukade-13164', undefined],
    ['library-darukade-16396', undefined],
    ['library-darukade-16493', 1],
    ['library-darukade-16494', 1],
    ['library-darukade-9953', 1],
    ['library-darukade-14502', undefined],
    ['library-darukade-11393', 120],
    ['library-darukade-11394', undefined],
    ['library-darukade-21872', 1],
    ['library-darukade-18812', 1],
    ['library-darukade-9957', 1],
    ['library-darukade-9958', 1],
    ['library-darukade-21842', undefined],
    ['library-darukade-21882', 1],
    ['library-darukade-21801', undefined],
    ['library-darukade-21844', undefined],
    ['library-darukade-21846', undefined],
    ['library-darukade-14333', 90],
    ['library-darukade-15103', 325],
    ['library-darukade-16022', undefined],
    ['library-darukade-7174', 1],
    ['library-darukade-7175', 1],
    ['library-darukade-9956', 1],
    ['library-darukade-21804', undefined],
    ['library-darukade-21806', undefined],
    ['library-darukade-21807', undefined],
    ['library-darukade-20129', 350],
    ['library-darukade-20130', 325],
    ['library-darukade-15650', undefined],
    ['library-darukade-15235', 300],
    ['library-darukade-20687', undefined],
    ['library-darukade-9671', 1],
    ['library-darukade-9672', 1],
    ['library-darukade-9948', 1],
    ['library-darukade-20085', undefined],
    ['library-darukade-13739', 240],
    ['library-darukade-14729', undefined],
    ['library-darukade-16602', 195],
    ['library-darukade-17684', 120],
    ['library-darukade-19268', undefined],
    ['library-darukade-19275', undefined],
    ['library-darukade-19869', 8],
    ['library-darukade-19870', 8],
    ['library-darukade-9670', 1],
    ['library-darukade-10415', undefined],
    ['library-darukade-12852', undefined],
    ['library-darukade-19895', undefined],
    ['library-darukade-19901', undefined],
    ['library-darukade-19809', undefined],
    ['library-darukade-19819', undefined],
    ['library-darukade-19820', undefined],
    ['library-darukade-19821', undefined],
    ['library-darukade-19857', 1],
    ['library-darukade-19868', 8],
    ['library-darukade-12853', 300],
    ['library-darukade-12856', undefined],
    ['library-darukade-19805', undefined],
    ['library-darukade-19807', undefined],
    ['library-darukade-19808', undefined],
    ['library-darukade-19810', undefined],
    ['library-darukade-19812', undefined],
    ['library-darukade-19816', undefined],
    ['library-darukade-19817', undefined],
    ['library-darukade-19818', undefined],
    ['library-darukade-10363', 90],
    ['library-darukade-12848', undefined],
    ['library-darukade-12849', undefined],
    ['library-darukade-12851', undefined],
    ['library-darukade-12854', 120],
    ['library-darukade-12855', 180],
    ['library-darukade-13737', undefined],
    ['library-darukade-13738', 240],
    ['library-darukade-20755', 1],
    ['library-darukade-20785', 1],
    ['library-darukade-15903', 90],
    ['library-darukade-14478', 50],
    ['library-darukade-12850', undefined],
    ['library-darukade-13720', undefined],
    ['library-darukade-16505', undefined],
    ['library-darukade-14280', 325],
    ['library-darukade-14282', undefined],
    ['library-darukade-15210', undefined],
    ['library-darukade-16372', 180],
    ['library-darukade-19697', undefined],
    ['library-darukade-15263', undefined],
    ['library-darukade-7979', undefined],
    ['library-darukade-14293', undefined],
    ['library-darukade-14416', undefined],
    ['library-darukade-14904', undefined],
    ['library-darukade-18926', undefined],
    ['library-darukade-18928', 300],
    ['library-darukade-19699', undefined],
    ['library-darukade-14292', undefined],
    ['library-darukade-17473', undefined],
    ['library-darukade-16370', undefined],
    ['library-darukade-20552', 1],
    ['library-darukade-14730', 200],
    ['library-darukade-14278', undefined],
    ['library-darukade-19700', undefined],
    ['library-darukade-14828', 50],
    ['library-darukade-14477', undefined],
    ['library-darukade-14284', undefined],
    ['library-darukade-14289', undefined],
    ['library-darukade-14488', undefined],
    ['library-darukade-14639', undefined],
    ['library-darukade-14710', undefined],
    ['library-darukade-18924', undefined],
    ['library-darukade-19043', 10],
    ['library-darukade-14281', undefined],
    ['library-darukade-14335', undefined],
    ['library-darukade-14554', undefined],
    ['library-darukade-14732', undefined],
    ['library-darukade-18799', undefined],
    ['library-darukade-18930', undefined],
    ['library-darukade-18931', undefined],
    ['library-darukade-18965', undefined],
    ['library-darukade-18966', undefined],
    ['library-darukade-16723', undefined],
    ['library-darukade-18301', undefined],
    ['library-darukade-18703', undefined],
    ['library-darukade-19094', undefined],
    ['library-darukade-19095', undefined],
    ['library-darukade-19179', undefined],
    ['library-darukade-19186', undefined],
    ['library-darukade-13339', 90],
    ['library-darukade-16715', undefined],
    ['library-darukade-16724', undefined],
    ['library-darukade-18468', undefined],
    ['library-darukade-18692', 1],
    ['library-darukade-18834', undefined],
    ['library-darukade-18836', undefined],
    ['library-darukade-18837', undefined],
    ['library-darukade-6257', undefined],
    ['library-darukade-14418', undefined],
    ['library-darukade-18287', undefined],
    ['library-darukade-18390', undefined],
    ['library-darukade-18830', undefined],
    ['library-darukade-18831', undefined],
    ['library-darukade-18838', undefined],
    ['library-darukade-18858', 1],
    ['library-darukade-14398', undefined],
    ['library-darukade-14403', undefined],
    ['library-darukade-14407', undefined],
    ['library-darukade-18822', undefined],
    ['library-darukade-19624', 1],
    ['library-darukade-11725', undefined],
    ['library-darukade-11728', undefined],
    ['library-darukade-11730', undefined],
    ['library-darukade-12165', 1],
    ['library-darukade-14404', undefined],
    ['library-darukade-19728', 4],
    ['library-darukade-19729', undefined],
    ['library-darukade-19734', 1],
    ['library-darukade-19735', 1],
    ['library-darukade-10414', undefined],
    ['library-darukade-14408', undefined],
    ['library-darukade-16577', undefined],
    ['library-darukade-17064', undefined],
    ['library-darukade-17155', undefined],
    ['library-darukade-18295', undefined],
    ['library-darukade-19280', undefined],
    ['library-darukade-19317', 50],
    ['library-darukade-17945', undefined],
    ['library-darukade-19434', undefined],
    ['library-darukade-19266', undefined],
    ['library-darukade-19267', undefined],
    ['library-darukade-19279', undefined],
    ['library-darukade-14872', undefined],
    ['library-darukade-16542', undefined],
    ['library-darukade-18280', undefined],
    ['library-darukade-18282', undefined],
    ['library-darukade-18324', undefined],
    ['library-darukade-19430', undefined],
    ['library-darukade-19431', undefined],
    ['library-darukade-19433', undefined],
    ['library-darukade-18288', undefined],
    ['library-darukade-18300', undefined],
    ['library-darukade-18391', undefined],
    ['library-darukade-18293', undefined],
    ['library-darukade-18294', undefined],
    ['library-darukade-17879', 2],
    ['library-darukade-17880', 2],
    ['library-darukade-19402', undefined],
    ['library-darukade-13905', undefined],
    ['library-darukade-13906', 240],
    ['library-darukade-14587', undefined],
    ['library-darukade-14588', undefined],
    ['library-darukade-14867', undefined],
    ['library-darukade-16935', undefined],
    ['library-darukade-17060', undefined],
    ['library-darukade-17065', undefined],
    ['library-darukade-18286', undefined],
    ['library-darukade-18153', 120],
    ['library-darukade-14462', 120],
    ['library-darukade-18148', 240],
    ['library-darukade-17916', undefined],
    ['library-darukade-17966', undefined],
    ['library-darukade-17974', undefined],
    ['library-darukade-17975', undefined],
    ['library-darukade-13912', undefined],
    ['library-darukade-14586', undefined],
    ['library-darukade-14469', undefined],
    ['library-darukade-18152', undefined],
    ['library-darukade-15218', 120],
    ['library-darukade-17450', undefined],
    ['library-darukade-14888', undefined],
    ['library-darukade-14898', undefined],
    ['library-darukade-16894', undefined],
    ['library-darukade-18149', 400],
    ['library-darukade-14484', undefined],
    ['library-darukade-15220', undefined],
    ['library-darukade-18446', undefined],
    ['library-darukade-17702', 1],
    ['library-darukade-17704', 1],
    ['library-darukade-15338', 1],
    ['library-darukade-18052', 1],
    ['library-darukade-13908', undefined],
    ['library-darukade-18448', undefined],
    ['library-darukade-18447', undefined],
    ['library-darukade-18449', undefined],
    ['library-darukade-18472', undefined],
    ['library-darukade-18476', undefined],
    ['library-darukade-18478', undefined],
    ['library-darukade-14480', undefined],
    ['library-darukade-14461', undefined],
    ['library-darukade-16704', undefined],
    ['library-darukade-18481', undefined],
    ['library-darukade-18586', undefined],
    ['library-darukade-18587', undefined],
    ['library-darukade-18510', undefined],
    ['library-darukade-18505', undefined],
    ['library-darukade-18483', undefined],
    ['library-darukade-18486', undefined],
    ['library-darukade-18487', undefined],
    ['library-darukade-18073', 1],
    ['library-darukade-16877', undefined],
    ['library-darukade-6191', undefined],
    ['library-darukade-18120', undefined],
    ['library-darukade-16832', undefined],
    ['library-darukade-16834', undefined],
    ['library-darukade-16835', undefined],
    ['library-darukade-16863', undefined],
    ['library-darukade-14641', undefined],
    ['library-darukade-16833', undefined],
    ['library-darukade-16838', undefined],
    ['library-darukade-16840', undefined],
    ['library-darukade-16841', undefined],
    ['library-darukade-16845', undefined],
    ['library-darukade-16847', undefined],
    ['library-darukade-6719', 70],
    ['library-darukade-6720', 20],
    ['library-darukade-14565', undefined],
    ['library-darukade-14560', undefined],
    ['library-darukade-14935', undefined],
    ['library-darukade-14766', undefined],
    ['library-darukade-14767', undefined],
    ['library-darukade-15611', undefined],
    ['library-darukade-16824', undefined],
    ['library-darukade-16826', undefined],
    ['library-darukade-16827', undefined],
    ['library-darukade-12492', 70],
    ['library-darukade-14551', undefined],
    ['library-darukade-14552', undefined],
    ['library-darukade-14572', undefined],
    ['library-darukade-15955', undefined],
    ['library-darukade-16338', undefined],
    ['library-darukade-16340', undefined],
    ['library-darukade-16341', undefined],
    ['library-darukade-15343', undefined],
    ['library-darukade-15344', undefined],
    ['library-darukade-15349', undefined],
    ['library-darukade-12490', 70],
    ['library-darukade-12491', 70],
    ['library-darukade-6656', 70],
    ['library-darukade-15952', undefined],
    ['library-darukade-15953', undefined],
    ['library-darukade-15954', undefined],
    ['library-darukade-16336', undefined],
    ['library-darukade-16337', undefined],
    ['library-darukade-16339', undefined],
    ['library-darukade-12494', 72],
    ['library-darukade-12495', 72],
    ['library-darukade-12496', 72],
    ['library-darukade-17124', undefined],
    ['library-darukade-17125', undefined],
    ['library-darukade-15956', undefined],
    ['library-darukade-16333', undefined],
    ['library-darukade-16334', undefined],
    ['library-darukade-16335', undefined],
    ['library-darukade-13137', undefined],
    ['library-darukade-17122', undefined],
    ['library-darukade-17123', undefined],
    ['library-darukade-16560', undefined],
    ['library-darukade-14899', undefined],
    ['library-darukade-17237', 70],
    ['library-darukade-12493', 72],
    ['library-darukade-15348', 1],
    ['library-darukade-15143', 400],
    ['library-darukade-15144', 400],
    ['library-darukade-13136', undefined],
    ['library-darukade-13138', undefined],
    ['library-darukade-13139', undefined],
    ['library-darukade-14126', undefined],
    ['library-darukade-14127', undefined],
    ['library-darukade-14128', undefined],
    ['library-darukade-14799', 1],
    ['library-darukade-15123', 800],
    ['library-darukade-16067', 325],
    ['library-darukade-13131', undefined],
    ['library-darukade-13133', undefined],
    ['library-darukade-13134', undefined],
    ['library-darukade-14129', undefined],
    ['library-darukade-14121', undefined],
    ['library-darukade-14328', 180],
    ['library-darukade-15718', 400],
    ['library-darukade-15719', 400],
    ['library-darukade-14859', undefined],
    ['library-darukade-14860', undefined],
    ['library-darukade-13130', undefined],
    ['library-darukade-17015', 4],
    ['library-darukade-16971', undefined],
    ['library-darukade-11246', undefined],
    ['library-darukade-14132', undefined],
    ['library-darukade-14118', undefined],
    ['library-darukade-14569', 300],
    ['library-darukade-14504', 325],
    ['library-darukade-14482', undefined],
    ['library-darukade-17068', 5],
    ['library-darukade-6724', undefined],
    ['library-darukade-14856', undefined],
    ['library-darukade-14857', undefined],
    ['library-darukade-14858', undefined],
    ['library-darukade-14800', undefined],
    ['library-darukade-11245', undefined],
    ['library-darukade-17058', 5],
    ['library-darukade-17059', 5],
    ['library-darukade-17067', 5],
    ['library-darukade-15548', undefined],
    ['library-darukade-15550', undefined],
    ['library-darukade-15553', undefined],
    ['library-darukade-17087', undefined],
    ['library-darukade-17088', undefined],
    ['library-darukade-17089', undefined],
    ['library-darukade-14707', 200],
    ['library-darukade-4618', 300],
    ['library-darukade-10114', undefined],
    ['library-darukade-15461', undefined],
    ['library-darukade-5430', 60],
    ['library-darukade-8917', 400],
    ['library-darukade-15697', undefined],
    ['library-darukade-9656', undefined],
    ['library-darukade-13352', undefined],
    ['library-darukade-13428', 200],
    ['library-darukade-13431', 180],
    ['library-darukade-11640', undefined],
    ['library-darukade-11644', undefined],
    ['library-darukade-12569', undefined],
    ['library-darukade-15377', undefined],
    ['library-darukade-15378', undefined],
    ['library-darukade-11661', undefined],
    ['library-darukade-14134', undefined],
    ['library-darukade-10955', undefined],
    ['library-darukade-14172', 30],
    ['library-darukade-11645', undefined],
    ['library-darukade-14117', undefined],
    ['library-darukade-16114', undefined],
    ['library-darukade-9647', undefined],
    ['library-darukade-9648', undefined],
    ['library-darukade-10952', undefined],
    ['library-darukade-11295', 30],
    ['library-darukade-14424', undefined],
    ['library-darukade-16175', undefined],
    ['library-darukade-9342', undefined],
    ['library-darukade-9344', undefined],
    ['library-darukade-9346', undefined],
    ['library-darukade-16280', undefined],
    ['library-darukade-10954', undefined],
    ['library-darukade-11296', 30],
    ['library-darukade-12754', undefined],
    ['library-darukade-15974', undefined],
    ['library-darukade-16174', undefined],
    ['library-darukade-9341', undefined],
    ['library-darukade-10951', undefined],
    ['library-darukade-15805', undefined],
    ['library-darukade-15961', undefined],
    ['library-darukade-15964', undefined],
    ['library-darukade-15971', undefined],
    ['library-darukade-15972', undefined],
    ['library-darukade-15973', undefined],
    ['library-darukade-10629', undefined],
    ['library-darukade-15941', undefined],
    ['library-darukade-15960', undefined],
    ['library-darukade-15962', undefined],
    ['library-darukade-15963', undefined],
    ['library-darukade-15966', undefined],
    ['library-darukade-15967', undefined],
    ['library-darukade-15970', undefined],
    ['library-darukade-11067', undefined],
    ['library-darukade-11080', undefined],
    ['library-darukade-12568', undefined],
    ['library-darukade-15113', undefined],
    ['library-darukade-15910', undefined],
    ['library-darukade-4284', undefined],
    ['library-darukade-6704', 50],
    ['library-darukade-11389', 30],
    ['library-darukade-8657', 120],
    ['library-darukade-14429', 2],
    ['library-darukade-14427', 2],
    ['library-darukade-14685', undefined],
    ['library-darukade-14690', undefined],
    ['library-darukade-10251', 60],
    ['library-darukade-6935', 30],
    ['library-darukade-6937', 30],
    ['library-darukade-14051', 2],
    ['library-darukade-14054', 2],
    ['library-darukade-14428', 2],
    ['library-darukade-9224', undefined],
    ['library-darukade-6702', 50],
    ['library-darukade-12646', 2],
    ['library-darukade-12647', 2],
    ['library-darukade-10998', undefined],
    ['library-darukade-14196', undefined],
    ['library-darukade-8725', 5],
    ['library-darukade-8726', 3],
    ['library-darukade-12649', 2],
    ['library-darukade-12651', 2],
    ['library-darukade-12652', 2],
    ['library-darukade-13537', undefined],
    ['library-darukade-10855', 30],
    ['library-darukade-10856', 90],
    ['library-darukade-6936', 100],
    ['library-darukade-6876', 4],
    ['library-darukade-7243', 4],
    ['library-darukade-12361', 2],
    ['library-darukade-15076', undefined],
    ['library-darukade-8848', 2],
    ['library-darukade-8854', 2],
    ['library-darukade-8846', 2],
    ['library-darukade-10854', 100],
    ['library-darukade-11980', 8],
    ['library-darukade-9415', 4],
    ['library-darukade-15110', undefined],
    ['library-darukade-10565', 10],
    ['library-darukade-7565', 4],
    ['library-darukade-9279', 1],
    ['library-darukade-9984', 1],
    ['library-darukade-9988', 1],
    ['library-darukade-12016', undefined],
    ['library-darukade-14815', undefined],
    ['library-darukade-12166', 2],
    ['library-darukade-9709', 30],
    ['library-darukade-10742', undefined],
    ['library-darukade-12326', undefined],
    ['library-darukade-12757', undefined],
  ]);
  assert.deepEqual(actualCounts, expectedCounts);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-26484')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12776')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16038')?.volumeMl, 120);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18662')?.volumeMl, 120);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-1309')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4916')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-20289')?.volumeMl, 750);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-1127')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-816')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-800')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-1054')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-1055')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2939')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-1057')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-799')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31034')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-52')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2935')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22499')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2750')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2752')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-1475')?.volumeMl, 65);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2912')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2913')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2914')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2753')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-677')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-679')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2917')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2916')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-1473')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2757')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-235')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-682')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-211')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2727')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2761')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-408')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-283')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-2699')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-1741')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4257')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4259')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4232')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4231')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4230')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4229')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4227')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4228')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4070')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4082')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3604')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3612')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3072')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3436')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3437')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5347')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5076')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5267')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5268')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4860')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3255')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3256')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3260')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4484')?.volumeMl, 55);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4485')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3263')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3207')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3152')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3153')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3154')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3155')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3211')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3167')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4413')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4384')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4361')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4359')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4802')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3182')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-6238')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3367')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3537')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-6213')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3538')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3539')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3540')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5109')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5110')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5111')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5447')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3542')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3547')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3499')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5804')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5809')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-6614')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3569')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3577')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3491')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3490')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3462')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3468')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3484')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3460')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3452')?.volumeMl, 6);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3456')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7656')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-6332')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-6333')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5782')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7701')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7449')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-6531')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4906')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4908')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4909')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-6961')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7353')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7248')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7246')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8793')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8779')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8780')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8781')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8782')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8049')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4508')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8356')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10074')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10075')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9861')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9800')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9887')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9891')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9893')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9894')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9896')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9897')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10243')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10244')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10195')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10181')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10182')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9480')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10184')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10185')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7995')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8672')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7009')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9440')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9447')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9335')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9483')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9673')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9222')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9794')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7726')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4292')?.volumeMl, 94);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8387')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8388')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5553')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9395')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4285')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7270')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7329')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9495')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8383')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7271')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4288')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4289')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4290')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8384')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8385')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8386')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4293')?.volumeMl, 94);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8508')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8510')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11160')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8511')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8512')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7638')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9791')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9792')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9494')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9631')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9632')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9703')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10626')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10504')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10499')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10512')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9634')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9635')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4018')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9640')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9567')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10413')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9629')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11058')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11060')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-3119')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10333')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10690')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11061')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11066')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11075')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10968')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11076')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11078')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11081')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10337')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10338')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10969')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10970')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10971')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11083')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11084')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11085')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12217')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12218')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12219')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12248')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12249')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10657')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10658')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10972')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10973')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10974')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10388')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10661')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10662')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10975')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10976')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10416')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10663')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10664')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11225')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11305')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12220')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8734')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12213')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12216')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9012')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12052')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12147')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9627')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11698')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12138')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8559')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9689')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11369')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11955')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10463')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11832')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12077')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12078')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12079')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12085')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12092')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11063')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12080')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12244')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5752')?.volumeMl, 420);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13887')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13886')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5748')?.volumeMl, 420);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12269')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10291')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12250')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9343')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11065')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11062')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11068')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11069')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11072')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11077')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12109')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11064')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11070')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11082')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4713')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4714')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11202')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11203')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12243')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11079')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12245')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12439')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12440')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12441')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4715')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4717')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12824')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12866')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12442')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12443')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12444')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12811')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4718')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10088')?.volumeMl, 180);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13394')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11686')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11687')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11688')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13854')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13000')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11699')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12823')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13094')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13305')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14815')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32259')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32260')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32897')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-35234')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34803')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-35283')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-35284')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-26806')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28465')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34231')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34516')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27282')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23091')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-25588')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29033')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34052')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-35286')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16073')?.volumeMl, 180);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19505')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28464')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28479')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30288')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34234')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16024')?.volumeMl, 140);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12515')?.volumeMl, 60);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-35142')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19503')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32047')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19133')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19917')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24826')?.volumeMl, 350);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17892')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15474')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15475')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24827')?.volumeMl, 350);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32655')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33047')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30451')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30523')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12046')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28786')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34019')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34507')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12524')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21151')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-26985')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31683')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-25821')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30808')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30904')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31535')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31777')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32213')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24477')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24958')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-25820')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30946')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19141')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27456')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31309')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32312')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24249')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24250')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24252')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29312')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29318')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31551')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31803')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32313')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32631')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29313')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31039')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32628')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28704')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28705')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29308')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29311')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29314')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34684')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-26571')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32239')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32243')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32245')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32246')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24538')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27455')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32244')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27452')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33892')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16327')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23196')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24031')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32314')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32916')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-7531')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31912')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17582')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19005')?.volumeMl, 60);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22478')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22482')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27453')?.volumeMl, 5);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16329')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19007')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29315')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32613')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32614')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32627')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32630')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23218')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-25642')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32639')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32641')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22172')?.volumeMl, 140);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31650')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19867')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23195')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32773')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8735')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-8736')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33560')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19865')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19866')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31747')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30524')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30607')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19720')?.volumeMl, 125);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14191')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15438')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15439')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16303')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16304')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31749')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9886')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34039')?.volumeMl, 60);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16302')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17480')?.volumeMl, 55);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31378')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-26515')?.volumeMl, 60);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30749')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30768')?.volumeMl, 10);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31375')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30238')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30744')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30745')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30746')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30747')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30748')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31376')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30742')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30764')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30766')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30796')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-20569')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-20989')?.volumeMl, 140);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30735')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30736')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30741')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30763')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30765')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30767')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18790')?.volumeMl, 120);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21175')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30737')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30743')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30762')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31377')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34441')?.volumeMl, 10);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12726')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19136')?.volumeMl, 80);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21176')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30452')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31373')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31374')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15900')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-20905')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22245')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31995')?.volumeMl, 65);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-35145')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-35150')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16652')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18001')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33049')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34491')?.volumeMl, 80);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-35141')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-35149')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14575')?.volumeMl, 2);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16649')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18002')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19120')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31998')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-35144')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16650')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18432')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18434')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21174')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23327')?.volumeMl, 140);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31677')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31682')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18428')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18430')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27629')?.volumeMl, 65);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31676')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31678')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31679')?.volumeMl, 65);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32342')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32343')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31675')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16637')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18484')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32192')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-26722')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30809')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12514')?.volumeMl, 60);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22942')?.volumeMl, 125);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12796')?.volumeMl, 125);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31681')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12520')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12521')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29096')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27149')?.volumeMl, 120);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27410')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32704')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34329')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31732')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31670')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34311')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34328')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34330')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12523')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32868')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33745')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34467')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-5784')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29948')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-20850')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24956')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29954')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-20344')?.volumeMl, 10);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30129')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30132')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23723')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-26164')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27562')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30127')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30128')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32368')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34682')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33454')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34525')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34526')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19134')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27950')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28048')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34683')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27949')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27951')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29645')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30903')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33443')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34712')?.volumeMl, 220);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34713')?.volumeMl, 220);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34768')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34769')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34775')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-34784')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19122')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19123')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-20672')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33001')?.volumeMl, 60);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33099')?.volumeMl, 110);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33196')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18494')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19130')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27946')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33039')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33679')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33680')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24918')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-25828')?.volumeMl, 4.2);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-25829')?.volumeMl, 4.2);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32779')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32975')?.volumeMl, 220);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32741')?.volumeMl, 212);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24917')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32974')?.volumeMl, 220);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27567')?.volumeMl, 120);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19508')?.volumeMl, 40);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27846')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19509')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-20060')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24922')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29550')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-33584')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18488')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4748')?.volumeMl, 45);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30130')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31308')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22914')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15902')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27947')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30225')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29646')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30228')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23748')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23746')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32068')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30229')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31627')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31628')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30226')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24957')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27945')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32689')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-25285')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32397')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30673')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32173')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17797')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30985')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31188')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31195')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32334')?.volumeMl, 212);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-32336')?.volumeMl, 125);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30991')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30986')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30987')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30652')?.volumeMl, 230);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30988')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30989')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30990')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-30999')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31550')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9844')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31495')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13512')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31492')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31493')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31494')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22320')?.volumeMl, 65);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31218')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31490')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31491')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18655')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-31062')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18654')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16355')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16360')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18826')?.volumeMl, 10);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14971')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14973')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14974')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16357')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29953')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29967')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21405')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29024')?.volumeMl, 220);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29964')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17548')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19961')?.volumeMl, 140);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16889')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29018')?.volumeMl, 220);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29017')?.volumeMl, 220);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29021')?.volumeMl, 220);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21407')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14895')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17835')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17891')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23453')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24146')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21608')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21657')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21708')?.volumeMl, 385);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21709')?.volumeMl, 385);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21613')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21651')?.volumeMl, 385);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21653')?.volumeMl, 385);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12320')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14927')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21361')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21607')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21652')?.volumeMl, 385);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28352')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28354')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21650')?.volumeMl, 385);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21605')?.volumeMl, 385);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18234')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28353')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28355')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28356')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28365')?.volumeMl, 110);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28366')?.volumeMl, 110);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29256')?.volumeMl, 260);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22277')?.volumeMl, 60);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24825')?.volumeMl, 350);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16910')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27035')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-29037')?.volumeMl, 80);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24186')?.volumeMl, 20);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22229')?.volumeMl, 420);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-27226')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-28023')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22363')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18518')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14760')?.volumeMl, 80);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18520')?.volumeMl, 240);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17213')?.volumeMl, 5000);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21406')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-25249')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23753')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17248')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17132')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-26793')?.volumeMl, 230);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-26794')?.volumeMl, 230);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17589')?.volumeMl, 4000);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19970')?.volumeMl, 230);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24858')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24723')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24823')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23762')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-25513')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-25514')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19437')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22940')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23764')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19436')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17893')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-24251')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23596')?.volumeMl, 270);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23597')?.volumeMl, 270);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23598')?.volumeMl, 270);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22308')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22239')?.volumeMl, 220);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22241')?.volumeMl, 220);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-22296')?.volumeMl, 80);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-20392')?.volumeMl, 375);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-20393')?.volumeMl, 375);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23329')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23330')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23301')?.volumeMl, 800);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-23328')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21583')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21582')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21333')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21584')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21585')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21579')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-20391')?.volumeMl, 375);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21803')?.volumeMl, 800);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21973')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15610')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15612')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21842')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21801')?.volumeMl, 700);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21844')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21846')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-21804')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-20085')?.volumeMl, 220);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19901')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19809')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19805')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19807')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19808')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19810')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19812')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16505')?.volumeMl, 60);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18965')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18966')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19094')?.volumeMl, 220);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19095')?.volumeMl, 220);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19179')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18834')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18836')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18837')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18830')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18831')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18838')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18822')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19729')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16577')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17064')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19280')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19434')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19266')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19267')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19279')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19430')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19431')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19433')?.volumeMl, 175);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-19402')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16935')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17060')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17065')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17916')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17966')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17974')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17975')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17450')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14888')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14898')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16894')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18446')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18448')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18447')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18449')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18472')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18476')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18478')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18481')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18586')?.volumeMl, 260);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18587')?.volumeMl, 260);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18510')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18505')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18483')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18486')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18487')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16877')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-18120')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16832')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16834')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16835')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16863')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16833')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16838')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16840')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16841')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16845')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16847')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14766')?.volumeMl, 60);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14767')?.volumeMl, 60);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15611')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16824')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16826')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16827')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15955')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16338')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16340')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16341')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15952')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15953')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15954')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16336')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16337')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16339')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17124')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17125')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15956')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16333')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16334')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16335')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13137')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17122')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17123')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16560')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14899')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13136')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13138')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13139')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14126')?.volumeMl, 10);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14127')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14128')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13131')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13133')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13134')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14129')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14121')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13130')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16971')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14132')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14118')?.volumeMl, 125);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14482')?.volumeMl, 1000);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15548')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15550')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15553')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17087')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17088')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-17089')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10114')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15461')?.volumeMl, 500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15697')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9656')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13352')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11640')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11644')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12569')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15377')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15378')?.volumeMl, 100);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11661')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14134')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10955')?.volumeMl, 180);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11645')?.volumeMl, 400);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14117')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16114')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9647')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9648')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10952')?.volumeMl, 180);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14424')?.volumeMl, 720);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16175')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9342')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9344')?.volumeMl, 75);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9346')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16280')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10954')?.volumeMl, 180);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12754')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15974')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-16174')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9341')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10951')?.volumeMl, 180);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15805')?.volumeMl, 200);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15961')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15964')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15971')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15972')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15973')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10629')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15960')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15962')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15963')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15966')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15967')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15970')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11067')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-11080')?.volumeMl, 250);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12568')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15113')?.volumeMl, 15);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15910')?.volumeMl, 1500);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-4284')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14685')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14690')?.volumeMl, 50);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-9224')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10998')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-14196')?.volumeMl, 150);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-13537')?.volumeMl, 2000);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15076')?.volumeMl, 300);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-15110')?.volumeMl, 30);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-10742')?.volumeMl, 70);
  assert.equal(withPhotos.find(r => r.id === 'library-darukade-12326')?.volumeMl, 200);
  assert.equal(new Set(withPhotos.map(r => r.gtinOnLabel)).size, withPhotos.length);
  for (const r of withPhotos) {
    const gtin = r.gtinOnLabel!;
    assert.match(gtin, /^\d{14}$/);
    assert.equal([...gtin].reverse().reduce((sum, d, i) => sum + Number(d) * (i % 2 ? 3 : 1), 0) % 10, 0);
    assert.match(r.packagePhotoUrl!, /^https:\/\/statics\.darukade\.com\/Images\/Products\/\d+\.jpg$/);
    assert.ok(r.alsoObservedInPhoto);
  }
});

test('catalogue photo UI renders the source photo and suppresses unrelated URLs', () => {
  for (const r of rows.filter(r => r.packagePhotoUrl)) {
    const markup = renderToStaticMarkup(createElement(CataloguePackagePhoto, { name:r.brandFa, url:r.packagePhotoUrl }));
    assert.ok(markup.includes(`<img src="${r.packagePhotoUrl}"`));
    assert.ok(markup.includes(`href="${r.packagePhotoUrl}"`));
    assert.ok(markup.includes('no-referrer'));
    assert.ok(markup.includes('عکس بسته'));
  }
  for (const url of [undefined, 'http://statics.darukade.com/Images/Products/99.jpg', 'https://other.invalid/image.jpg']) {
    assert.equal(renderToStaticMarkup(createElement(CataloguePackagePhoto, { name:'test', url })), '');
  }
});
