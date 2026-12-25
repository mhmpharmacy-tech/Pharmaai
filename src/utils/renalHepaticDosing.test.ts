import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOCAL_DRUG_FORMULARY } from '../data/localDrugFormulary';
import {
  calculateCrCl,
  getCuratedOrganRuleIds,
  getOrganAdjustmentGuidance,
} from './renalHepaticDosing';
import { RenalHepaticCalculator } from '../components/RenalHepaticCalculator';
import { ClinicalMonographView } from '../components/ClinicalMonographView';

test('calculateCrCl computes accurate Cockcroft-Gault values for male, female, Persian digits, and obesity AdjBW', () => {
  // Male, age 60, weight 72 kg, SCr 1.0 mg/dL -> ((140-60)*72)/(72*1) = 80
  const male = calculateCrCl({ ageInput: '۶۰', weightInput: '۷۲', scrInput: '۱.۰', sex: 'male' });
  assert.equal(male.status, 'ok');
  assert.equal(male.crcl, 80);
  assert.equal(male.stage, 'mild');

  // Female -> 80 * 0.85 = 68
  const female = calculateCrCl({ ageInput: '60', weightInput: '72', scrInput: '1.0', sex: 'female' });
  assert.equal(female.status, 'ok');
  assert.equal(female.crcl, 68);

  // Obese male with height 170cm (IBW = 50 + 2.3*(66.93-60) ≈ 65.94 kg; >1.2x IBW at 110 kg -> AdjBW ≈ 83.56 kg)
  const obese = calculateCrCl({
    ageInput: '50',
    weightInput: '110',
    scrInput: '1.0',
    heightInput: '170',
    sex: 'male',
  });
  assert.equal(obese.status, 'ok');
  assert.equal(obese.weightBasis, 'adjusted');
  assert.ok(obese.crcl! < obese.actualCrCl!);

  // Pediatric block
  const child = calculateCrCl({ ageInput: '10', weightInput: '30', scrInput: '0.6', sex: 'male' });
  assert.equal(child.status, 'invalid');
  assert.match(child.error!, /Schwartz/);

  // Elderly low SCr caveat
  const elderly = calculateCrCl({ ageInput: '78', weightInput: '60', scrInput: '0.6', sex: 'female' });
  assert.equal(elderly.status, 'ok');
  assert.ok(elderly.warnings.some((w) => w.includes('سالمندان')));
});

test('all curated renal/hepatic rule IDs exist in LOCAL_DRUG_FORMULARY and respond accurately to CrCl/Child-Pugh', () => {
  const byId = new Map(LOCAL_DRUG_FORMULARY.map((d) => [d.id, d]));
  const ids = getCuratedOrganRuleIds();
  assert.ok(ids.length >= 35);

  for (const id of ids) {
    assert.ok(byId.has(id), `Missing curated organ rule ID: ${id}`);
  }

  const metformin = byId.get('db-metformin-500er')!;
  assert.equal(getOrganAdjustmentGuidance(metformin, 25, 'none').renal.status, 'avoid');
  assert.equal(getOrganAdjustmentGuidance(metformin, 38, 'none').renal.status, 'adjust');
  assert.equal(getOrganAdjustmentGuidance(metformin, 80, 'B').hepatic.status, 'avoid');

  const nitro = byId.get('db-nitrofurantoin-100')!;
  assert.equal(getOrganAdjustmentGuidance(nitro, 22, 'none').renal.status, 'avoid');

  const acet = byId.get('db-acetaminophen-500')!;
  assert.equal(getOrganAdjustmentGuidance(acet, 70, 'B').hepatic.status, 'adjust');
  assert.match(getOrganAdjustmentGuidance(acet, 70, 'B').hepatic.guidance, /۲ گرم/);

  // Fallback drug without curated table must NOT invent dose cuts
  const fallback = LOCAL_DRUG_FORMULARY.find((d) => !ids.includes(d.id))!;
  const fbGuide = getOrganAdjustmentGuidance(fallback, 25, 'C');
  assert.equal(fbGuide.renal.status, 'review');
  assert.equal(fbGuide.hepatic.status, 'review');
});

test('RenalHepaticCalculator and ClinicalMonographView render cleanly', () => {
  const metformin = LOCAL_DRUG_FORMULARY.find((d) => d.id === 'db-metformin-500er')!;
  const html = renderToStaticMarkup(createElement(RenalHepaticCalculator, { medication: metformin }));
  assert.match(html, /Cockcroft-Gault/);
  assert.match(html, /Child-Pugh/);
  assert.match(html, /کراتینین سرم/);

  const monoHtml = renderToStaticMarkup(
    createElement(ClinicalMonographView, {
      medication: metformin,
      allInteractions: [],
      onUpdateDosingSchedule: () => {},
      onOpenInteractionsTab: () => {},
    })
  );
  assert.match(monoHtml, /renal-hepatic-calculator/);
  assert.ok(monoHtml.indexOf('renal-hepatic-calculator') < monoHtml.indexOf('pediatric-dosing-calculator'));
});
