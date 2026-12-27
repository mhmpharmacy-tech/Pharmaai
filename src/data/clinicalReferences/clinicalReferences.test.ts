import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ClinicalGuidesView } from '../../components/ClinicalGuidesView';
import { EVIDENCE_REFERENCES } from '../clinicalEvidence';
import { LOCAL_INTERACTION_RULES } from '../../utils/interactionRules';
import { calculatePediatricDose, resolvePediatricDrugKey } from '../../utils/pediatricDosing';
import { evaluateLocalInteractions } from '../../utils/pharmacyLogic';
import type { MedicationItem } from '../../types/pharmacy';
import {
  GLUCOCORTICOID_PREPARATIONS,
  convertGlucocorticoidDose,
} from './glucocorticoidEquivalence';
import { IRAN_INHALERS, searchIranInhalers } from './iranInhalers';
import {
  ARTIFICIAL_TEAR_POLYMERS,
  EYE_DROP_STEPS_23,
  EYE_OINTMENT_STEPS_11,
  LIPID_TEAR_BRANDS,
  OPHTHALMIC_PRESERVATIVES,
  OPHTHALMIC_SAFETY_ALERTS,
  OPHTHALMIC_SHELF_LIFE,
} from './ophthalmicGuide';
import {
  AGE_BAND_SYRUP_TABLE,
  AMOX_COAMOX_TABLE,
  MEDFACTS_ADMINISTRATION_TIPS,
  OSELTAMIVIR_TABLE,
  PEDIATRIC_QUICK_FORMULAS,
} from './pediatricQuickTable';

function mockMed(id: string, genericName: string, persianName = genericName): MedicationItem {
  return {
    id,
    persianName,
    genericName,
    strength: '',
    dosageForm: 'tablet',
    therapeuticClass: 'test',
    sourceType: 'manual',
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
    },
    usage: {
      withFood: '',
      timing: '',
      dosageFormsAndVariations: [],
      patientCounseling: [],
      missedDose: '',
    },
  };
}

test('glucocorticoid equivalence contains all 9 UpToDate 2013 preparations and converts accurately', () => {
  assert.equal(GLUCOCORTICOID_PREPARATIONS.length, 9);

  const hydroToPred = convertGlucocorticoidDose('hydrocortisone', 'prednisolone', '20');
  assert.equal(hydroToPred.status, 'converted');
  assert.equal(hydroToPred.equivalentDoseMg, 5);
  assert.equal(hydroToPred.hydrocortisoneEquivalentMg, 20);

  const methylToDex = convertGlucocorticoidDose('methylprednisolone', 'dexamethasone', '4');
  assert.equal(methylToDex.status, 'converted');
  assert.equal(methylToDex.equivalentDoseMg, 0.75);

  const persianDigits = convertGlucocorticoidDose('hydrocortisone', 'prednisone', '۲۰');
  assert.equal(persianDigits.status, 'converted');
  assert.equal(persianDigits.equivalentDoseMg, 5);

  const fludroTarget = convertGlucocorticoidDose('prednisolone', 'fludrocortisone', '5');
  assert.equal(fludroTarget.status, 'review-required');
  assert.equal(fludroTarget.equivalentDoseMg, null);

  const fludroSource = convertGlucocorticoidDose('fludrocortisone', 'hydrocortisone', '0.1');
  assert.equal(fludroSource.status, 'review-required');

  assert.equal(convertGlucocorticoidDose('hydrocortisone', 'prednisolone', '0').status, 'invalid-input');
  assert.equal(convertGlucocorticoidDose('hydrocortisone', 'prednisolone', '-5').status, 'invalid-input');
  assert.equal(convertGlucocorticoidDose('hydrocortisone', 'prednisolone', 'abc').status, 'invalid-input');
});

test('ophthalmic guide preserves complete Rakhshani rev 01 datasets and critical safety alerts', () => {
  assert.equal(EYE_DROP_STEPS_23.length, 23);
  assert.equal(EYE_OINTMENT_STEPS_11.length, 11);
  assert.equal(ARTIFICIAL_TEAR_POLYMERS.length, 15);
  assert.equal(OPHTHALMIC_SHELF_LIFE.length, 3);
  assert.equal(OPHTHALMIC_PRESERVATIVES.length, 6);
  assert.ok(LIPID_TEAR_BRANDS.length >= 9);

  assert.ok(OPHTHALMIC_SAFETY_ALERTS.some((a) => a.id === 'oph-tetracaine-welding' && a.severity === 'critical'));
  assert.ok(OPHTHALMIC_SAFETY_ALERTS.some((a) => a.id === 'oph-chemical-burn' && a.severity === 'critical'));
});

test('Iran inhalers directory covers all 5 categories and filters accurately', () => {
  assert.equal(IRAN_INHALERS.length, 24);

  const symbicort = searchIranInhalers('Symbicort');
  assert.equal(symbicort.length, 1);
  assert.equal(symbicort[0].genericEn, 'Formoterol + Budesonide');

  const rolenium = searchIranInhalers('Rolenium');
  assert.equal(rolenium.length, 1);
  assert.equal(rolenium[0].genericEn, 'Salmeterol + Fluticasone');

  const avamys = searchIranInhalers('Avamys');
  assert.equal(avamys.length, 1);
  assert.equal(avamys[0].genericEn, 'Fluticasone furoate');

  const nasalOnly = searchIranInhalers('', 'corticosteroid', 'Nasal');
  assert.ok(nasalOnly.length >= 2);
});

test('pediatric quick reference and newly added dosing rules maintain modern safety gates', () => {
  assert.equal(AMOX_COAMOX_TABLE.length, 5);
  assert.ok(AMOX_COAMOX_TABLE.some((r) => r.formulationFa.includes('643')));
  assert.equal(PEDIATRIC_QUICK_FORMULAS.length, 28);
  assert.equal(AGE_BAND_SYRUP_TABLE.length, 16);
  assert.equal(OSELTAMIVIR_TABLE.length, 6);
  assert.equal(MEDFACTS_ADMINISTRATION_TIPS.length, 7);

  // Confirm newly added drugs resolve in pediatric calculator
  for (const name of [
    'erythromycin',
    'clindamycin',
    'tmp-smx',
    'nitrofurantoin',
    'hydroxyzine',
    'domperidone',
    'oseltamivir',
  ]) {
    assert.equal(resolvePediatricDrugKey(name), name);
  }

  // Ibuprofen concentrated drops (40 mg/mL) available
  const ibuDrops = calculatePediatricDose({
    genericName: 'ibuprofen',
    weightInput: 10,
    ageInput: 2,
    ageUnit: 'years',
    formulationId: 'ibu-drops-40',
  });
  assert.equal(ibuDrops.status, 'calculated');
  assert.equal(ibuDrops.selectedFormulation?.id, 'ibu-drops-40');

  // Dextromethorphan remains strictly contraindicated
  const dxm = calculatePediatricDose({
    genericName: 'dextromethorphan',
    weightInput: 15,
    ageInput: 4,
    ageUnit: 'years',
  });
  assert.equal(dxm.status, 'contraindicated');

  // Neonates (< 1 month) remain gated as require-review
  const neonate = calculatePediatricDose({
    genericName: 'erythromycin',
    weightInput: 3.5,
    ageInput: 0.5,
    ageUnit: 'months',
  });
  assert.equal(neonate.status, 'require-review');
});

test('MedFacts 2004 rules propagate sourceRef through evaluateLocalInteractions', () => {
  const mfRules = LOCAL_INTERACTION_RULES.filter((r) => r.sourceRef === 'MedFacts 2004');
  assert.ok(mfRules.length >= 30, `Expected >= 30 MedFacts 2004 rules, found ${mfRules.length}`);

  const diltCarba = evaluateLocalInteractions([
    mockMed('1', 'diltiazem', 'دیلتیازم'),
    mockMed('2', 'carbamazepine', 'کاربامازپین'),
  ]);
  assert.ok(diltCarba.some((i) => i.sourceRef === 'MedFacts 2004'));

  const flucAlp = evaluateLocalInteractions([
    mockMed('1', 'fluconazole', 'فلوکونازول'),
    mockMed('2', 'alprazolam', 'آلپرازولام'),
  ]);
  assert.ok(flucAlp.some((i) => i.sourceRef === 'MedFacts 2004'));

  const warfarinVitK = evaluateLocalInteractions([
    mockMed('1', 'warfarin', 'وارفارین'),
    mockMed('2', 'vitamin k', 'ویتامین K'),
  ]);
  assert.ok(warfarinVitK.some((i) => i.sourceRef === 'MedFacts 2004'));

  // All 5 new evidence reference IDs are registered
  for (const refId of [
    'ref-rakhshani-ophthalmic-1405',
    'ref-uptodate-glucocorticoid-2013',
    'ref-abedi-pediatric-5th',
    'ref-iran-inhalers-guide',
    'ref-medfacts-2004',
  ] as const) {
    assert.ok(EVIDENCE_REFERENCES[refId], `Missing evidence reference ${refId}`);
  }
});

test('ClinicalGuidesView renders all 5 guide tabs cleanly via SSR', () => {
  const tabs = ['glucocorticoids', 'ophthalmic', 'inhalers', 'pediatric', 'medfacts'] as const;
  for (const tab of tabs) {
    const html = renderToStaticMarkup(React.createElement(ClinicalGuidesView, { initialTab: tab }));
    assert.ok(html.length > 500, `Tab ${tab} rendered unexpectedly empty HTML`);
  }
});
