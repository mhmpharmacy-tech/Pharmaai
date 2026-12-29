import pillixBatch001 from '../data/pillixBatch001.json';
import pillixBatch002 from '../data/pillixBatch002.json';
import pillixBatch003 from '../data/pillixBatch003.json';
import pillixBatch004 from '../data/pillixBatch004.json';
import pillixBatch005 from '../data/pillixBatch005.json';
import pillixBatch006 from '../data/pillixBatch006.json';
import { validGtinCheckDigit } from '../utils/iranRegistryImport';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { OBSERVED_CATALOG_ADDITIONS } from '../data/observedCatalogAdditions';
import { LocalFormularyView } from './LocalFormularyView';
import { filterPackages, isVerifiedPackage, verifiedPackageCount } from './PackageCatalogueView';
import { TopBar } from './TopBar';
import { LOCAL_DRUG_FORMULARY } from '../data/localDrugFormulary';
import { formatPersianDigits as fa } from '../utils/pharmacyLogic';
import { normalizeSearchText } from '../utils/localDrugSearch';
import {
  buildCompanyOptions,
  buildPackageIndexForFormulary,
  findMatchingFormularyDrug,
  getClinicalFormGroup,
  sortFormularyDrugs,
  sortPackages,
} from '../utils/libraryEnhancements';

const rows = OBSERVED_CATALOG_ADDITIONS;
test('package bank displays the verified-package count separately from clinical monographs', () => {
  const count = verifiedPackageCount(rows);
  assert.ok(count >= 1487);
  assert.ok(rows.length >= 3149);
  assert.ok(count < rows.length);
  const html = renderToStaticMarkup(createElement(LocalFormularyView, {
    catalog: LOCAL_DRUG_FORMULARY, storageEngine:'memory', activeMedications:[],
    onAddDrugToPrescription:()=>{}, onInspectDrugMonograph:()=>{},
  }));
  assert.ok(html.includes('بانک بسته‌ها و محصولات ایران'));
  assert.ok(html.includes('data-testid="verified-package-count"'));
  assert.ok(html.includes(fa(count)));
  assert.ok(html.includes(fa(rows.length)));
  assert.ok(html.includes('مونوگراف‌های بالینی'));
  assert.ok(html.includes('statics.darukade.com/Images/Products/'));
  assert.ok(!html.includes('افزودن به نسخه'));
  const nav = renderToStaticMarkup(createElement(TopBar, { activeTab:'formulary', packageCount:count, onSelectTab:()=>{},
    onStartNewPrescription:()=>{}, medicationCount:0, majorInteractionCount:0, historyCount:0, formularyCount:LOCAL_DRUG_FORMULARY.length }));
  assert.equal(nav.split(fa(count)+' بسته').length - 1, 1); // desktop nav (mobile 7-tab nav omits text suffix to prevent overflow)
});
test('catalogue search uses exact package GTIN, source and category; only verified filter is safe', () => {
  const first = rows.find(isVerifiedPackage)!;
  const exact = filterPackages(rows, first.gtinOnLabel!, first.productType, first.source, true);
  assert.ok(exact.some(r => r.id === first.id));
  assert.ok(exact.every(r => isVerifiedPackage(r) && r.productType === first.productType && r.source === first.source));
  const all = filterPackages(rows, '', 'all', 'all', false);
  assert.equal(all.length, rows.length);
  assert.equal(verifiedPackageCount(filterPackages(rows, '', 'all', 'all', true)), verifiedPackageCount(rows));
  assert.equal(filterPackages(rows, '99999999999999', 'all', 'all', true).length, 0);

  const html = renderToStaticMarkup(createElement(LocalFormularyView, {
    catalog: LOCAL_DRUG_FORMULARY, storageEngine:'memory', activeMedications:[],
    onAddDrugToPrescription:()=>{}, onInspectDrugMonograph:()=>{},
  }));
  assert.ok(html.includes('data-testid="library-sub-nav"'));
});

test('library enhancements: company filter, sorting, bookmarks, Arabic search normalization, and safe monograph linking', () => {
  // Arabic normalization
  assert.equal(normalizeSearchText('أيبوبروفين يي ك ؤ ة ٥٠٠'), 'ایبوبروفین یی ک و ه 500');

  // Company options & filter
  const companies = buildCompanyOptions(rows);
  assert.ok(companies.length > 50);
  const topCompany = companies[0];
  const byCompany = filterPackages(rows, '', 'all', 'all', false, { company: topCompany.id });
  assert.equal(byCompany.length, topCompany.count);
  assert.ok(byCompany.every((r) => r.labelCompany?.trim() === topCompany.id));

  // Bookmarks filter
  const savedSet = new Set([rows[0].id, rows[1].id]);
  const savedOnly = filterPackages(rows, '', 'all', 'all', false, { savedIds: savedSet, savedOnly: true });
  assert.equal(savedOnly.length, 2);

  // Sorting
  const sortedEn = sortPackages(rows.slice(0, 40), 'en-asc');
  assert.ok(sortedEn[0].brand.localeCompare(sortedEn[sortedEn.length - 1].brand, 'en', { sensitivity: 'base' }) <= 0);
  const sortedHighAlert = sortFormularyDrugs(LOCAL_DRUG_FORMULARY.slice(0, 40), 'high-alert-first');
  assert.equal(sortedHighAlert[0].safety.highAlert, true);

  // Clinical dosage-form grouping
  assert.equal(getClinicalFormGroup('قرص روکش‌دار'), 'tablet');
  assert.equal(getClinicalFormGroup('کپسول نرم'), 'capsule');
  assert.equal(getClinicalFormGroup('آمپول تزریقی'), 'injectable');
  assert.equal(getClinicalFormGroup('ژل موضعی'), 'topical');
  assert.equal(getClinicalFormGroup('اسپری استنشاقی'), 'inhaler_spray');

  // Safe package <-> clinical monograph linking (never links cosmetics/devices)
  const cosmetic = rows.find((r) => r.productType === 'بهداشتی');
  if (cosmetic) {
    assert.equal(findMatchingFormularyDrug(cosmetic, LOCAL_DRUG_FORMULARY), null);
  }
  const pkgIndex = buildPackageIndexForFormulary(LOCAL_DRUG_FORMULARY, rows);
  const linkedDrugCount = Object.keys(pkgIndex.countByDrugId).length;
  assert.ok(linkedDrugCount >= 40, `Expected >= 40 formulary drugs linked to Iran packages, got ${linkedDrugCount}`);
});

test('Pillix permethrin references are searchable without claiming label verification', () => {
  const products = filterPackages(rows, 'پرمترین', 'دارو', 'pillix', false);
  assert.equal(products.length, 6);
  assert.equal(products.filter(p => p.brand === 'Nixetrin').length, 1);
  assert.equal(products.find(p => p.brand === 'Nixetrin')?.id, 'library-darooyab-1228099113');
  assert.equal(rows.find(p => p.id === 'library-photo-permethrin-topical-1-60')?.pillix, undefined);
  for (const p of products) {
    assert.ok(p.pillix);
    assert.ok(validGtinCheckDigit(p.pillix.gtin));
    assert.match(p.pillix.source, /^https:\/\/pillix\.ir\/medicine\/med-[a-z0-9]+$/);
    assert.deepEqual([p.form, p.strength, p.volumeMl], ['شامپو', '1%', 60]);
    assert.equal(p.gtinOnLabel, undefined);
    assert.equal(isVerifiedPackage(p), false);
    for (const code of [p.pillix.gtin, '0' + p.pillix.gtin]) {
      assert.deepEqual(filterPackages(products, code, 'all', 'all', false), [p]);
    }
  }
});

for (const [number, entries] of Object.entries({ '001': pillixBatch001, '002': pillixBatch002, '003': pillixBatch003, '004': pillixBatch004, '005': pillixBatch005, '006': pillixBatch006 })) {
  test(`Pillix batch ${number} adds 100 distinct searchable references without clinical or photo verification`, () => {
    assert.equal(entries.length, 100);
    const ids = new Set(entries.map(p => p.id));
    const batch = rows.filter(r => r.source === 'pillix' && ids.has(r.id));
    assert.equal(batch.length, 100);
    const codes = rows.flatMap(r => [r.pillix?.gtin, r.gtinOnLabel].filter(Boolean).map(g => g!.replace(/^0+/, '')));
    for (const product of batch) {
      assert.ok(product.pillix);
      const { gtin, source } = product.pillix;
      assert.equal(source, 'https://pillix.ir/medicine/med-' + product.id.slice('library-pillix-'.length));
      assert.equal(product.sourceUrl, source);
      assert.ok(product.brand && product.brandFa && product.ingredient && product.strength && product.labelCompany);
      assert.ok(validGtinCheckDigit(gtin));
      assert.ok(product.variant?.includes(product.strength));
      assert.equal(codes.filter(code => code === gtin).length, 1);
      assert.equal(product.gtinOnLabel, undefined);
      assert.equal(isVerifiedPackage(product), false);
      assert.equal(findMatchingFormularyDrug(product, LOCAL_DRUG_FORMULARY), null);
      for (const code of [gtin, '0' + gtin]) {
        assert.deepEqual(filterPackages(batch, code, 'دارو', 'pillix', false), [product]);
      }
      assert.deepEqual(filterPackages([product], gtin, 'دارو', 'pillix', true), []);
    }
  });
}
