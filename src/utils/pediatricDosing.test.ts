import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ClinicalMonographView } from '../components/ClinicalMonographView';
import type { MedicationItem } from '../types/pharmacy';
import {
  buildPediatricSummaryText,
  calculatePediatricDose,
  checkWeightAgePlausibility,
  findPediatricDrugRule,
  normalizeNumericInput,
  resolvePediatricDrugKey,
} from './pediatricDosing';

const sampleAcetaminophen: MedicationItem = {
  id: 'med-apap',
  persianName: 'استامینوفن',
  genericName: 'Acetaminophen (Paracetamol)',
  strength: '120 mg/5 mL',
  dosageForm: 'سوسپانسیون',
  therapeuticClass: 'ضددرد و تب‌بر',
  sourceType: 'manual',
  dosing: {
    adultDose: '۵۰۰ تا ۱۰۰۰ میلی‌گرم هر ۶ ساعت',
    pediatricDose: '۱۰ تا ۱۵ میلی‌گرم/کیلوگرم هر ۴ تا ۶ ساعت',
    maxDailyDose: '۴۰۰۰ میلی‌گرم',
    renalHepaticAdjustment: 'تنظیم در نارسایی کبدی',
  },
  safety: {
    criticalWarnings: ['سمیت کبدی در مصرف بیش از حد'],
    pregnancyLactation: 'ایمن در دوز درمانی',
    commonSideEffects: ['نادر'],
    monitoring: ['دوز تجمعی روزانه'],
  },
  usage: {
    withFood: 'با یا بدون غذا',
    timing: 'هر ۴ تا ۶ ساعت در صورت تب',
    dosageFormsAndVariations: ['شربت ۱۲۰، قطره ۱۰۰'],
    patientCounseling: ['بررسی غلظت قطره و شربت'],
    missedDose: 'در صورت نیاز مصرف شود.',
  },
};

const sampleAspirin: MedicationItem = {
  ...sampleAcetaminophen,
  id: 'med-asa',
  persianName: 'آسپرین',
  genericName: 'Aspirin',
};

const sampleWarfarin: MedicationItem = {
  ...sampleAcetaminophen,
  id: 'med-warf',
  persianName: 'وارفارین',
  genericName: 'Warfarin',
};

test('normalizeNumericInput converts Persian/Arabic digits and decimal separators', () => {
  assert.equal(normalizeNumericInput('۱۲٫۵'), '12.5');
  assert.equal(normalizeNumericInput('١٠,٧٥'), '10.75');
  assert.equal(normalizeNumericInput(' 8.2 '), '8.2');
});

test('resolvePediatricDrugKey distinguishes Amoxicillin / Clavulanate from plain Amoxicillin', () => {
  assert.equal(resolvePediatricDrugKey('Amoxicillin / Clavulanate'), 'amoxicillin-clavulanate');
  assert.equal(resolvePediatricDrugKey('Amoxicillin'), 'amoxicillin');
  assert.equal(resolvePediatricDrugKey('Acetaminophen (Paracetamol)'), 'acetaminophen');
  assert.equal(resolvePediatricDrugKey('Warfarin'), null);
});

test('calculatePediatricDose computes accurate Acetaminophen range and liquid volume for 10 kg, 1-year-old', () => {
  const result = calculatePediatricDose({
    genericName: 'Acetaminophen',
    weightInput: '۱۰',
    ageInput: '۱',
    ageUnit: 'years',
    formulationId: 'apap-syrup-120',
  });

  assert.equal(result.status, 'calculated');
  assert.equal(result.singleDose?.minMg, 100);
  assert.equal(result.singleDose?.maxMg, 150);
  assert.equal(result.singleDose?.minVolumeOrUnits, 4.1); // floor(100 * 5 / 120, 1) = 4.1 mL (never rounds up past dose)
  assert.equal(result.singleDose?.maxVolumeOrUnits, 6.2); // floor(150 * 5 / 120, 1) = 6.2 mL
  assert.equal(result.singleDose?.cappedBySingleMax, false);
  assert.equal(result.dailyDose?.maxMg, 750);
  assert.match(buildPediatricSummaryText(result), /نیازمند تأیید داروساز/);
});

test('calculatePediatricDose formats concentrated infant drops to 2 decimal places with safety alert', () => {
  const result = calculatePediatricDose({
    genericName: 'Acetaminophen',
    weightInput: '6',
    ageInput: '4',
    ageUnit: 'months',
    formulationId: 'apap-drops-100',
  });

  assert.equal(result.status, 'calculated');
  assert.equal(result.singleDose?.minMg, 60);
  assert.equal(result.singleDose?.maxMg, 90);
  assert.equal(result.singleDose?.minVolumeOrUnits, 0.6);
  assert.equal(result.singleDose?.maxVolumeOrUnits, 0.9);
  assert.ok(result.warningsFa.some((w) => w.includes('قطره غلیظ')));
});

test('calculatePediatricDose strictly caps adult ceiling for heavy adolescents', () => {
  const result = calculatePediatricDose({
    genericName: 'Acetaminophen',
    weightInput: '85',
    ageInput: '16',
    ageUnit: 'years',
  });

  assert.equal(result.status, 'calculated');
  assert.equal(result.singleDose?.maxMg, 1000);
  assert.equal(result.dailyDose?.maxMg, 4000);
  assert.equal(result.singleDose?.cappedBySingleMax, true);
  assert.equal(result.dailyDose?.cappedByDailyMax, true);
});

test('calculatePediatricDose blocks neonates (< 1 month) for all supported drugs', () => {
  const result = calculatePediatricDose({
    genericName: 'Amoxicillin',
    weightInput: '3.2',
    ageInput: '0.5',
    ageUnit: 'months',
  });

  assert.equal(result.status, 'require-review');
  assert.equal(result.singleDose, null);
  assert.equal(result.dailyDose, null);
  assert.match(result.headlineFa, /نوزادان/);
});

test('calculatePediatricDose blocks Ibuprofen below 6 months', () => {
  const result = calculatePediatricDose({
    genericName: 'Ibuprofen',
    weightInput: '6',
    ageInput: '4',
    ageUnit: 'months',
  });

  assert.equal(result.status, 'require-review');
  assert.equal(result.singleDose, null);
  assert.ok(result.warningsFa.some((w) => w.includes('زیر ۶ ماه')));
});

test('Amoxicillin / Clavulanate high-dose AOM calculates on amoxicillin component', () => {
  const result = calculatePediatricDose({
    genericName: 'Amoxicillin / Clavulanate',
    weightInput: '10',
    ageInput: '2',
    ageUnit: 'years',
    indicationId: 'aom-high',
    formulationId: 'amoxclav-643',
  });

  assert.equal(result.status, 'calculated');
  assert.equal(result.dailyDose?.minMg, 800);
  assert.equal(result.dailyDose?.maxMg, 900);
  assert.equal(result.singleDose?.minMg, 400);
  assert.equal(result.singleDose?.maxMg, 450);
  assert.ok(result.notesFa.some((n) => n.includes('جزء آموکسی‌سیلین')));
});

test('age-band drugs compute fixed age doses and gate underage children', () => {
  const cetChild = calculatePediatricDose({
    genericName: 'Cetirizine',
    weightInput: '15',
    ageInput: '3',
    ageUnit: 'years',
  });
  assert.equal(cetChild.status, 'calculated');
  assert.equal(cetChild.dailyDose?.minMg, 2.5);
  assert.equal(cetChild.dailyDose?.maxMg, 5);

  const lorUnder = calculatePediatricDose({
    genericName: 'Loratadine',
    weightInput: '10',
    ageInput: '18',
    ageUnit: 'months',
  });
  assert.equal(lorUnder.status, 'require-review');
  assert.equal(lorUnder.dailyDose, null);

  const desSchool = calculatePediatricDose({
    genericName: 'Desloratadine',
    weightInput: '25',
    ageInput: '8',
    ageUnit: 'years',
  });
  assert.equal(desSchool.status, 'calculated');
  assert.equal(desSchool.dailyDose?.minMg, 2.5);
});

test('contraindicated pediatric drugs and unknown drugs never invent a dose', () => {
  const aspirinRes = calculatePediatricDose({
    genericName: 'Aspirin',
    weightInput: '12',
    ageInput: '3',
    ageUnit: 'years',
  });
  assert.equal(aspirinRes.status, 'contraindicated');
  assert.equal(aspirinRes.singleDose, null);
  assert.ok(findPediatricDrugRule('Tramadol')?.status === 'contraindicated');

  const warfarinRes = calculatePediatricDose({
    genericName: 'Warfarin',
    weightInput: '15',
    ageInput: '4',
    ageUnit: 'years',
  });
  assert.equal(warfarinRes.status, 'require-review');
  assert.equal(warfarinRes.singleDose, null);
});

test('invalid inputs and implausible weight-age pairs are caught cleanly', () => {
  const invalidRes = calculatePediatricDose({
    genericName: 'Acetaminophen',
    weightInput: '0',
    ageInput: '25',
    ageUnit: 'years',
  });
  assert.equal(invalidRes.status, 'invalid-input');
  assert.equal(invalidRes.inputErrorsFa.length, 2);

  assert.ok(checkWeightAgePlausibility(25, 4));
  assert.ok(checkWeightAgePlausibility(6, 150));
  assert.equal(checkWeightAgePlausibility(12, 24), null);
});

test('ClinicalMonographView renders pediatric calculator states appropriately', () => {
  const apapHtml = renderToStaticMarkup(
    createElement(ClinicalMonographView, {
      medication: sampleAcetaminophen,
      allInteractions: [],
      onUpdateDosingSchedule: () => {},
      onOpenInteractionsTab: () => {},
    })
  );
  assert.match(apapHtml, /data-testid="pediatric-dosing-calculator"/);
  assert.match(apapHtml, /محاسبه‌گر تخصصی دوز اطفال/);
  assert.match(apapHtml, /وزن کودک \(کیلوگرم\)/);

  const aspirinHtml = renderToStaticMarkup(
    createElement(ClinicalMonographView, {
      medication: sampleAspirin,
      allInteractions: [],
      onUpdateDosingSchedule: () => {},
      onOpenInteractionsTab: () => {},
    })
  );
  assert.match(aspirinHtml, /data-testid="pediatric-contraindicated"/);
  assert.match(aspirinHtml, /سندرم ری/);

  const warfarinHtml = renderToStaticMarkup(
    createElement(ClinicalMonographView, {
      medication: sampleWarfarin,
      allInteractions: [],
      onUpdateDosingSchedule: () => {},
      onOpenInteractionsTab: () => {},
    })
  );
  assert.match(warfarinHtml, /data-testid="pediatric-require-review"/);
});
