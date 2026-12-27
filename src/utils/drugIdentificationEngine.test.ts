import { OBSERVED_CATALOG_ADDITIONS } from '../data/observedCatalogAdditions';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DrugIdentificationView } from '../components/DrugIdentificationView';
import {
  boundedLevenshtein,
  checkCandidateAgainstActivePrescription,
  evaluateGs1Expiry,
  extractQuerySignals,
  getEngineCoverageStats,
  identifyByBarcode,
  identifyByPackageFields,
  identifyReceiptLines,
  identifySimultaneousItems,
  identifySmartQuery,
  parseBarcodeInput,
  screenSelectedBatchCandidates,
  splitBatchDrugEntries,
} from './drugIdentificationEngine';
import type { MedicationItem } from '../types/pharmacy';

test('getEngineCoverageStats indexes formulary, observed catalog, photos, and exemplars', () => {
  const stats = getEngineCoverageStats();
  assert.ok(stats.formularyCount > 50);
  assert.ok(stats.observedCount > 3000);
  assert.equal(stats.observedCount, OBSERVED_CATALOG_ADDITIONS.filter(r => r.source !== "pillix").length);
  assert.ok(stats.withPhotoCount > 2500);
  assert.ok(stats.totalIndexed >= stats.formularyCount + stats.observedCount + stats.exemplarCount);
});

test('extractQuerySignals splits Persian form, drug tokens, and strength accurately', () => {
  const signals = extractQuerySignals('قرص آموکسی سیلین ۵۰۰ میلی گرم');
  assert.equal(signals.dosageForm, 'قرص');
  assert.match(signals.strength ?? '', /500/);
  assert.ok(signals.drugTokens.includes('آموکسی'));
});

test('boundedLevenshtein detects single/double-character typos and rejects distant words', () => {
  assert.equal(boundedLevenshtein('amoxcilin', 'amoxicillin', 2), 2);
  assert.equal(boundedLevenshtein('آتوروستاتین', 'آتورواستاتین', 2), 1);
  assert.ok(boundedLevenshtein('warfarin', 'metformin', 2) > 2);
});

test('identifySmartQuery finds exact candidates with linked formulary and packaging photos', () => {
  const tamavir = identifySmartQuery('Tamavir 60');
  assert.equal(tamavir.status, 'candidate-found');
  assert.ok(tamavir.candidates.length > 0);
  assert.ok(tamavir.candidates.some((c) => c.titleEn.toLowerCase().includes('tamavir')));
  assert.equal(tamavir.regulatoryVerified, false);
  assert.equal(tamavir.clinicalDoseVerified, false);

  const amox = identifySmartQuery('آموکسی سیلین ۵۰۰');
  assert.ok(amox.candidates.length > 0);
  assert.ok(amox.candidates.some((c) => c.linkedFormularyId !== null));
});

test('identifySmartQuery handles Persian typos honestly as fuzzy/ambiguous candidates', () => {
  const res = identifySmartQuery('آتوروستاتین');
  assert.ok(res.candidates.length > 0);
  assert.ok(res.candidates.some((c) => c.matchLevel === 'fuzzy' || c.genericName?.toLowerCase().includes('atorvastatin')));
});

test('identifySmartQuery rejects overly short input cleanly', () => {
  const res = identifySmartQuery('آ');
  assert.equal(res.status, 'insufficient-evidence');
  assert.equal(res.candidates.length, 0);
});

test('parseBarcodeInput parses GS1 DataMatrix, validates GTIN check digit, and detects 16-digit IRC', () => {
  const gs1 = parseBarcodeInput('(01)04006381333931(17)270501(10)LOT42(21)SER9');
  assert.equal(gs1.kind, 'gs1-datamatrix');
  assert.equal(gs1.gtin, '04006381333931');
  assert.equal(gs1.expiryDate, '2027-05-01');
  assert.equal(gs1.batchNumber, 'LOT42');
  assert.equal(gs1.checkDigitValid, true);

  const badGtin = parseBarcodeInput('4006381333932');
  assert.equal(badGtin.kind, 'gtin');
  assert.equal(badGtin.checkDigitValid, false);

  const irc = parseBarcodeInput('۱۲۳۴۵۶۷۸۹۰۱۲۳۴۵۶');
  assert.equal(irc.kind, 'irc');
  assert.equal(irc.irc, '1234567890123456');
});

test('identifyByBarcode fails closed on invalid check digits and unindexed codes', () => {
  const invalid = identifyByBarcode('4006381333932');
  assert.equal(invalid.status, 'invalid-code');
  assert.equal(invalid.candidates.length, 0);

  const unindexedValid = identifyByBarcode('4006381333931');
  assert.equal(unindexedValid.status, 'not-found');
  assert.equal(unindexedValid.regulatoryVerified, false);
});

test('identifyByPackageFields requires brand or generic and flags conflicting strengths', () => {
  const empty = identifyByPackageFields({});
  assert.equal(empty.status, 'insufficient-evidence');

  const conflict = identifyByPackageFields({
    brand: 'Demitron',
    strength: '999 mg',
    dosageForm: 'قرص',
  });
  assert.equal(conflict.status, 'conflict');

  const valid = identifyByPackageFields({
    brand: 'Demitron',
    generic: 'Ondansetron',
    strength: '4 mg',
    dosageForm: 'قرص',
    manufacturer: 'تهران شیمی',
  });
  assert.ok(valid.candidates.length > 0);
  assert.equal(valid.status, 'candidate-found');
  assert.equal(valid.regulatoryVerified, false);
});

test('identifyReceiptLines verifies multi-line receipts without turning quantity into strength', () => {
  const res = identifyReceiptLines(`قرص دومپریدون ۱۰ عدد\nقرص آموکسی سیلین ۵۰۰ میلی گرم`);
  assert.equal(res.receiptLines?.length, 2);

  const line1 = res.receiptLines![0];
  assert.equal(line1.resolution.explicitStrength, null);
  assert.equal(line1.extractedStrength, '');

  const line2 = res.receiptLines![1];
  assert.match(line2.resolution.explicitStrength ?? '', /500/);
  assert.equal(res.clinicalDoseVerified, false);
});

test('DrugIdentificationView renders cleanly in SSR with coverage stats and mode tabs', () => {
  const html = renderToStaticMarkup(
    createElement(DrugIdentificationView, {
      onAddFormularyDrug: () => {},
      onInspectFormularyDrug: () => {},
    })
  );
  assert.match(html, /موتور شناسایی دارو/);
  assert.match(html, /تشخیص همزمان/);
  assert.match(html, /جستجوی هوشمند/);
  assert.match(html, /بارکد \/ GTIN \/ IRC/);
  assert.match(html, /مشخصات بسته/);
  assert.match(html, /متن فیش \/ نسخه/);
  assert.match(html, /عکس مرجع بسته/);
  assert.match(html, /data-testid="simultaneous-batch-form"/);
});

test('splitBatchDrugEntries handles newlines, Persian commas, semicolons, plus signs, and numbering', () => {
  const entries = splitBatchDrugEntries(
    `1. وارفارین ۵\n۲) آسپرین ۸۰، امپرازول ۲۰; متفورمین ۵۰۰ + لوزارتان ۵۰`
  );
  assert.deepEqual(entries, [
    'وارفارین ۵',
    'آسپرین ۸۰',
    'امپرازول ۲۰',
    'متفورمین ۵۰۰',
    'لوزارتان ۵۰',
  ]);
});

test('identifySimultaneousItems resolves multiple drugs and detects major/moderate cross-interactions live', () => {
  const batch = identifySimultaneousItems(`وارفارین ۵\nآسپرین ۸۰\nامپرازول ۲۰\nناموجودفرضی۱۲۳`);
  assert.equal(batch.totalCount, 4);
  assert.ok(batch.identifiedCount >= 3);
  assert.equal(batch.notFoundCount, 1);
  assert.equal(batch.screeningLimited, true);
  assert.equal(batch.regulatoryVerified, false);

  const missingItem = batch.items.find((i) => i.rawText === 'ناموجودفرضی۱۲۳');
  assert.equal(missingItem?.autoSelected, false);

  assert.ok(batch.interactions.some((i) => i.severity === 'major'));
  assert.ok(batch.interactions.some((i) => i.severity === 'moderate'));
  assert.equal(batch.riskSummary.overallLevel, 'critical');

  // Warfarin alone is high-alert, so riskSummary stays 'caution' even with zero interactions
  const warfarinOnly = batch.items
    .filter((i) => i.linkedFormularyDrug?.genericName.toLowerCase().includes('warfarin'))
    .map((i) => i.linkedFormularyDrug!);
  const rescreenedWarfarin = screenSelectedBatchCandidates(warfarinOnly);
  assert.equal(rescreenedWarfarin.interactions.length, 0);
  assert.equal(rescreenedWarfarin.riskSummary.highAlertCount, 1);
  assert.equal(rescreenedWarfarin.riskSummary.overallLevel, 'caution');

  // Omeprazole alone is not high-alert and still yields 'unverified' (never safe)
  const omeprazoleOnly = batch.items
    .filter((i) => i.linkedFormularyDrug?.genericName.toLowerCase().includes('omeprazole'))
    .map((i) => i.linkedFormularyDrug!);
  const rescreenedOmeprazole = screenSelectedBatchCandidates(omeprazoleOnly);
  assert.equal(rescreenedOmeprazole.interactions.length, 0);
  assert.equal(rescreenedOmeprazole.riskSummary.highAlertCount, 0);
  assert.equal(rescreenedOmeprazole.riskSummary.overallLevel, 'unverified');
});

test('identifySmartQuery resolves high-frequency Iranian brand aliases accurately', () => {
  const novafen = identifySmartQuery('نوافن');
  assert.equal(novafen.status, 'candidate-found');
  assert.ok(
    novafen.candidates.some(
      (c) => (c.genericName ?? '').toLowerCase().includes('acetaminophen') &&
        (c.genericName ?? '').toLowerCase().includes('ibuprofen') &&
        (c.genericName ?? '').toLowerCase().includes('caffeine')
    )
  );

  for (const query of ['ژلوفن', 'پلاویکس', 'کتورولاک']) {
    const res = identifySmartQuery(query);
    assert.ok(res.candidates.length > 0, `Expected candidates for alias ${query}`);
  }
});

test('evaluateGs1Expiry and parseBarcodeInput classify expired, expiring-soon, valid, and day-00 dates', () => {
  const ref = new Date('2026-06-15T00:00:00Z');

  const expired = evaluateGs1Expiry('240101', ref);
  assert.equal(expired.status, 'expired');

  const expiringSoon = evaluateGs1Expiry('260801', ref);
  assert.equal(expiringSoon.status, 'expiring-soon');

  const valid = evaluateGs1Expiry('271231', ref);
  assert.equal(valid.status, 'valid');

  const endOfFeb = evaluateGs1Expiry('270200', ref);
  assert.equal(endOfFeb.isoDate, '2027-02-28');
  assert.equal(endOfFeb.status, 'valid');

  const parsedExpired = parseBarcodeInput('(01)04006381333931(17)240101(10)B1', ref);
  assert.equal(parsedExpired.expiryStatus, 'expired');
  assert.equal(parsedExpired.expiryDate, '2024-01-01');
});

test('identifyByPackageFields flags GTIN-vs-brand conflict and invalid GTIN check digits', () => {
  // Real indexed GTIN for Bonferol Vitamin D3 paired with mismatched brand Demitron
  const conflict = identifyByPackageFields({
    gtin: '06260646701097',
    brand: 'Demitron',
  });
  assert.equal(conflict.status, 'conflict');

  // Invalid check digit on GTIN
  const badCheck = identifyByPackageFields({
    gtin: '06260646701098',
    brand: 'Bonferol',
  });
  assert.equal(badCheck.status, 'conflict');
});

test('identifyReceiptLines computes crossInteractions and linkedFormularyDrugs', () => {
  const receipt = identifyReceiptLines(`قرص وارفارین ۵ میلی گرم\nقرص آسپرین ۸۰ میلی گرم`);
  assert.ok((receipt.linkedFormularyDrugs?.length ?? 0) >= 2);
  assert.ok((receipt.crossInteractions?.length ?? 0) >= 1);
  assert.ok(receipt.crossInteractions!.some((i) => i.severity === 'major'));
});

test('checkCandidateAgainstActivePrescription surfaces both major interaction and duplicate therapy for Novafen', () => {
  const novafen = identifySmartQuery('نوافن');
  const candidate = novafen.candidates[0];
  assert.ok(candidate, 'Expected Novafen candidate');

  const activeMeds: MedicationItem[] = [
    {
      id: 'active-w',
      persianName: 'وارفارین',
      genericName: 'Warfarin',
      strength: '5 mg',
      dosageForm: 'قرص',
      therapeuticClass: 'ضدانعقاد',
      sourceType: 'prescription',
      dosing: {
        adultDose: '',
        pediatricDose: '',
        maxDailyDose: '',
        renalHepaticAdjustment: '',
      },
      safety: {
        criticalWarnings: [],
        pregnancyLactation: '',
        commonSideEffects: [],
        monitoring: ['INR'],
        highAlert: true,
      },
      usage: {
        withFood: '',
        timing: '',
        dosageFormsAndVariations: [],
        patientCounseling: [],
        missedDose: '',
      },
    },
    {
      id: 'active-apap',
      persianName: 'استامینوفن',
      genericName: 'Acetaminophen',
      strength: '500 mg',
      dosageForm: 'قرص',
      therapeuticClass: 'ضددرد',
      sourceType: 'prescription',
      dosing: {
        adultDose: '',
        pediatricDose: '',
        maxDailyDose: '',
        renalHepaticAdjustment: '',
      },
      safety: {
        criticalWarnings: [],
        pregnancyLactation: '',
        commonSideEffects: [],
        monitoring: [],
        highAlert: false,
      },
      usage: {
        withFood: '',
        timing: '',
        dosageFormsAndVariations: [],
        patientCounseling: [],
        missedDose: '',
      },
    },
  ];

  const check = checkCandidateAgainstActivePrescription(candidate, activeMeds);
  assert.ok(
    check.interactions.some((i) => i.severity === 'major'),
    'Expected major Warfarin + Ibuprofen interaction for Novafen'
  );
  assert.ok(
    check.duplicateAlerts.some((d) => d.id.includes('acetaminophen')),
    'Expected duplicate Acetaminophen alert for Novafen'
  );
  assert.equal(check.maxSeverity, 'major');
});
