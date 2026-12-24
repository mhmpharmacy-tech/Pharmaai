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
  const nav = renderToStaticMarkup(createElement(TopBar, { activeTab:'formulary', onSelectTab:()=>{},
    onStartNewPrescription:()=>{}, medicationCount:0, majorInteractionCount:0, historyCount:0, formularyCount:LOCAL_DRUG_FORMULARY.length }));
  assert.equal(nav.split(fa(count)+' بسته').length - 1, 2); // desktop and mobile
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
});
