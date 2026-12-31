import test from 'node:test';
import assert from 'node:assert/strict';
import type { DrugInteraction, InteractionRuleEvidence, MedicationItem } from '../types/pharmacy';
import { LOCAL_INTERACTION_RULES, type LocalInteractionRule } from './interactionRules';
import { evaluateDuplicateTherapies, evaluateMultiDrugAlerts } from './pharmacyLogic';
import { evaluateDrugDiseaseInteractions, togglePatientCondition, restoreConditions } from './drugDiseaseInteractions';
import {
  updateActiveSession, evaluateLocalInteractions, getInteractionScreeningCoverage, getInteractionsForMedication,
  getInteractionRuleCitationCoverage,
  filterInteractionsByActionLevel, mergeInteractions, sortInteractionsByActionUrgency, sortInteractionsBySeverity,
} from './pharmacyLogic';

function med(genericName: string, persianName = '', strength = ''): MedicationItem {
  return {
    id: `${genericName}-${persianName}-${strength}`, genericName, persianName, strength,
    dosageForm: '', therapeuticClass: '', sourceType: 'manual',
    dosing: { adultDose: '', pediatricDose: '', maxDailyDose: '', renalHepaticAdjustment: '' },
    safety: { criticalWarnings: [], pregnancyLactation: '', commonSideEffects: [], monitoring: [] },
    usage: { withFood: '', timing: '', dosageFormsAndVariations: [], patientCounseling: [], missedDose: '' },
  };
}

function finding(overrides: Partial<DrugInteraction> = {}): DrugInteraction {
  return {
    id: 'rule-a-pair', ruleId: 'rule-a', drugA: 'وارفارین (Warfarin)', drugB: 'آسپرین (Aspirin)',
    severity: 'major', actionLevel: 'monitor', mechanism: 'mechanism A', clinicalEffect: 'effect A',
    management: 'management A', source: 'clinical-rule', sourceRef: 'reference A', ...overrides,
  };
}

test('local findings have stable rule identity regardless of basket order or repeated strengths', () => {
  const a = med('Warfarin', 'وارفارین', '5 mg');
  const b = med('Aspirin', 'آسپرین', '80 mg');
  const original = evaluateLocalInteractions([a, b]);
  assert.ok(original.length > 0);
  assert.deepEqual(original.map((r: DrugInteraction) => r.id).sort(), evaluateLocalInteractions([b, a]).map((r: DrugInteraction) => r.id).sort());
  assert.deepEqual(original.map((r: DrugInteraction) => r.id).sort(), evaluateLocalInteractions([a, b, { ...a, strength: '2 mg' }]).map((r: DrugInteraction) => r.id).sort());
  assert.ok(original.every((r: DrugInteraction) => LOCAL_INTERACTION_RULES.some((rule: LocalInteractionRule) => rule.id === r.ruleId)));
});

test('Persian-only names identify separate pairs without empty-generic collisions', () => {
  const results = evaluateLocalInteractions([med('', 'وارفارین'), med('', 'آسپرین'), med('', 'ایبوپروفن')]);
  assert.ok(results.some((r: DrugInteraction) => r.ruleId === 'rule-warfarin-aspirin'));
  assert.ok(results.some((r: DrugInteraction) => r.ruleId === 'rule-warfarin-nsaid'));
  assert.equal(new Set(results.map((r: DrugInteraction) => r.id)).size, results.length);
});

test('combination ingredients and Arabic spelling match, substring lookalikes do not', () => {
  assert.ok(evaluateLocalInteractions([med('Losartan / Hydrochlorothiazide'), med('Ibuprofen')]).some((r: DrugInteraction) => r.ruleId === 'rule-arb-acei-nsaid'));
  assert.ok(evaluateLocalInteractions([med('', 'وارفارين'), med('', 'آسپرین')]).length > 0);
  assert.equal(evaluateLocalInteractions([med('warfarinlike'), med('aspirinlike')]).length, 0);
  assert.equal(evaluateLocalInteractions([med(''), med('')]).length, 0);
});

test('brand-only medication names resolve to exact active ingredients for interaction screening', () => {
  const coumadin = { ...med('', '', '5 mg'), brandName: 'Coumadin' };
  const cipro = { ...med('', '', '500 mg'), brandName: 'Cipro' };
  assert.ok(evaluateLocalInteractions([coumadin, cipro]).some((r) => r.ruleId === 'rule-warfarin-antibiotics'));

  const norvasc = { ...med('', '', '5 mg'), brandName: 'Norvasc' };
  const klacid = { ...med('', '', '500 mg'), brandName: 'Klacid' };
  assert.ok(evaluateLocalInteractions([norvasc, klacid]).some((r) => r.ruleId === 'rule-clarithromycin-amlodipine'));

  const lookalike = { ...med('', '', '5 mg'), brandName: 'NotCoumadin' };
  assert.equal(evaluateLocalInteractions([lookalike, cipro]).length, 0);
});

test('known brand and generic names produce stable local interaction identities', () => {
  const genericPair = evaluateLocalInteractions([med('Warfarin'), med('Aspirin')]);
  const brandPair = evaluateLocalInteractions([
    { ...med('', '', '5 mg'), brandName: 'Coumadin' },
    med('Aspirin'),
  ]);

  assert.deepEqual(brandPair.map((item) => item.id), genericPair.map((item) => item.id));
});

test('combination brand aliases expose each known active ingredient', () => {
  const combination = { ...med('', '', '50/12.5 mg'), brandName: 'Hyzaar' };
  const potassiumRaiser = med('Spironolactone');
  assert.ok(evaluateLocalInteractions([combination, potassiumRaiser]).some((r) => r.ruleId === 'rule-spironolactone-arb-acei'));
});

test('drug-disease screening flags CKD, active GI bleed and asthma risks with disease-specific guidance', () => {
  const ckd = evaluateDrugDiseaseInteractions([med('Ibuprofen')], ['chronic-kidney-disease']);
  const giBleed = evaluateDrugDiseaseInteractions([med('Naproxen')], ['active-gi-bleeding']);
  const asthma = evaluateDrugDiseaseInteractions([med('Propranolol')], ['asthma']);

  assert.equal(ckd[0]?.id, 'condition-ckd-systemic-nsaid-ibuprofen');
  assert.equal(ckd[0]?.severity, 'moderate');
  assert.match(ckd[0]?.management ?? '', /eGFR/);
  assert.equal(giBleed[0]?.actionLevel, 'avoid');
  assert.equal(asthma[0]?.conditionLabelEn, 'Asthma');
  assert.equal(asthma[0]?.sourceRef, 'ref-gina-asthma');
});

test('advanced CKD has a separate metformin threshold and active bleeding covers anticoagulants', () => {
  const advancedMetformin = evaluateDrugDiseaseInteractions([med('Metformin')], ['chronic-kidney-disease', 'advanced-kidney-disease']);
  const advancedNsaid = evaluateDrugDiseaseInteractions([med('Ibuprofen')], ['advanced-kidney-disease']);
  const bleedAndAnticoagulant = evaluateDrugDiseaseInteractions([med('Apixaban')], ['active-gi-bleeding']);
  const ulcerAndAspirin = evaluateDrugDiseaseInteractions([med('Aspirin')], ['active-peptic-ulcer']);
  const heartFailureNsaid = evaluateDrugDiseaseInteractions([med('Diclofenac')], ['heart-failure']);

  assert.equal(advancedMetformin.length, 1, 'advanced CKD should replace the less specific CKD finding');
  assert.equal(advancedMetformin[0]?.actionLevel, 'contraindicated');
  assert.match(advancedMetformin[0]?.clinicalEffect ?? '', /۳۰/);
  assert.equal(advancedNsaid[0]?.severity, 'major');
  assert.equal(bleedAndAnticoagulant[0]?.sourceRef, 'ref-fda-labels-anticoag');
  assert.equal(ulcerAndAspirin[0]?.actionLevel, 'avoid');
  assert.equal(heartFailureNsaid[0]?.severity, 'moderate');
});

test('drug-disease screening is conservative for CKD stage and excludes topical NSAIDs', () => {
  const topicalDiclofenac = { ...med('Diclofenac'), dosageForm: 'gel' };
  const metformin = evaluateDrugDiseaseInteractions([med('Metformin')], ['chronic-kidney-disease']);

  assert.equal(evaluateDrugDiseaseInteractions([topicalDiclofenac], ['chronic-kidney-disease']).length, 0);
  assert.equal(metformin.length, 1);
  assert.equal(metformin[0]?.actionLevel, 'adjust');
  assert.match(metformin[0]?.clinicalEffect ?? '', /eGFR/);
  assert.deepEqual(evaluateDrugDiseaseInteractions([med('Unknown medicine')], ['asthma']), []);
  assert.deepEqual(evaluateDrugDiseaseInteractions([med('Metformin')], []), []);
  assert.equal(
    evaluateDrugDiseaseInteractions([med('Metformin'), { ...med('', '', '500 mg'), brandName: 'Glucophage' }], ['chronic-kidney-disease']).length,
    1,
    'generic and known brand duplicate rows should report once',
  );
});

test('systemic-only disease warnings exclude eye drops and mark missing route evidence', () => {
  const unspecifiedRoute = evaluateDrugDiseaseInteractions([med('Ibuprofen')], ['chronic-kidney-disease']);
  const oralNsaid = evaluateDrugDiseaseInteractions([{ ...med('Ibuprofen'), dosageForm: 'قرص خوراکی' }], ['chronic-kidney-disease']);
  const eyeDropPhenylephrine = evaluateDrugDiseaseInteractions(
    [{ ...med('Phenylephrine'), dosageForm: 'قطره چشمی' }],
    ['uncontrolled-hypertension']
  );

  assert.equal(unspecifiedRoute[0]?.formulationReviewRequired, true);
  assert.equal(oralNsaid[0]?.formulationReviewRequired, false);
  assert.deepEqual(eyeDropPhenylephrine, []);
});

test('repeated identical ingredients are handled as duplicate therapy rather than self interaction', () => {
  assert.equal(evaluateLocalInteractions([med('Amiodarone', '', '100 mg'), med('Amiodarone', '', '200 mg')]).length, 0);
});

test('merging retains every local mechanism, management, citation and strongest action', () => {
  const a = finding();
  const b = finding({ id: 'rule-b-pair', ruleId: 'rule-b', severity: 'moderate', actionLevel: 'contraindicated', mechanism: 'mechanism B', clinicalEffect: 'effect B', management: 'management B', sourceRef: 'reference B' });
  const merged = mergeInteractions([], [a, b]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].severity, 'major');
  assert.equal(merged[0].actionLevel, 'contraindicated');
  assert.deepEqual(merged[0].ruleEvidence?.map((r: InteractionRuleEvidence) => r.ruleId), ['rule-a', 'rule-b']);
  for (const field of ['mechanism', 'clinicalEffect', 'management', 'sourceRef'] as const) {
    assert.ok(merged[0][field]?.includes(a[field]!));
    assert.ok(merged[0][field]?.includes(b[field]!));
  }
  assert.equal(a.ruleEvidence, undefined, 'inputs remain unchanged');
});

test('merging is idempotent when saved session summaries are combined with local findings', () => {
  const rules = [finding(), finding({ id: 'rule-b-pair', ruleId: 'rule-b', mechanism: 'mechanism B', management: 'management B' })];
  const first = mergeInteractions([], rules);
  assert.deepEqual(mergeInteractions(first, rules), first);
  assert.deepEqual(mergeInteractions(first, first), first);
});

test('overlapping real rules survive the same merge used by the prescription workspace', () => {
  const local = evaluateLocalInteractions([med('Losartan / Hydrochlorothiazide'), med('Ibuprofen')]);
  assert.ok(local.length > 1, 'fixture must exercise overlapping clinical rules');
  const merged = mergeInteractions([], local);
  assert.equal(merged.length, 1);
  assert.deepEqual(new Set(merged[0].ruleEvidence?.map((r: InteractionRuleEvidence) => r.ruleId)), new Set(local.map((r: DrugInteraction) => r.ruleId)));
  assert.ok(local.every((r: DrugInteraction) => merged[0].management.includes(r.management)));
});

test('exact bilingual aliases deduplicate reversed Persian and English AI pairs', () => {
  for (const [drugA, drugB] of [['Aspirin', 'Warfarin'], ['آسپرین', 'وارفارین']]) {
    const ai = finding({ id: 'ai', ruleId: undefined, drugA, drugB, source: 'ai', severity: 'minor' });
    const result = mergeInteractions([ai], [finding()]);
    assert.equal(result.length, 1);
    assert.equal(result[0].source, 'clinical-rule');
    assert.deepEqual(result[0].sources, ['clinical-rule', 'ai']);
    assert.equal(result[0].severity, 'major');
  }
});

test('different generic ingredients sharing a Persian display label remain distinct', () => {
  const results = mergeInteractions([], [
    finding({ drugA: 'داروی نمونه (Warfarin)' }),
    finding({ id: 'other', drugA: 'داروی نمونه (Clopidogrel)' }),
  ]);
  assert.equal(results.length, 2);
});

test('active interaction action filters preserve severity order', () => {
  const interactions = [
    finding({ id: 'monitor', severity: 'moderate', actionLevel: 'monitor' }),
    finding({ id: 'contraindicated', severity: 'minor', actionLevel: 'contraindicated' }),
    finding({ id: 'unclassified', severity: 'major', actionLevel: undefined }),
  ];
  assert.deepEqual(filterInteractionsByActionLevel(interactions, 'all').map((item) => item.id), ['unclassified', 'monitor', 'contraindicated']);
  assert.deepEqual(filterInteractionsByActionLevel(interactions, 'monitor').map((item) => item.id), ['monitor']);
  assert.deepEqual(filterInteractionsByActionLevel(interactions, 'contraindicated').map((item) => item.id), ['contraindicated']);
});

test('action urgency sorting prioritizes contraindications, then severity, without mutating input', () => {
  const interactions = [
    finding({ id: 'moderate-monitor', severity: 'moderate', actionLevel: 'monitor' }),
    finding({ id: 'minor-contraindicated', severity: 'minor', actionLevel: 'contraindicated' }),
    finding({ id: 'major-adjust', severity: 'major', actionLevel: 'adjust' }),
    finding({ id: 'major-no-action', severity: 'major', actionLevel: undefined }),
  ];
  const sorted = sortInteractionsByActionUrgency(interactions);
  assert.deepEqual(sorted.map((item) => item.id), [
    'minor-contraindicated', 'major-adjust', 'moderate-monitor', 'major-no-action',
  ]);
  assert.equal(interactions[0].id, 'moderate-monitor');
});

test('medication detail filtering respects ingredient boundaries', () => {
  const results = [finding(), finding({ id: 'lookalike', drugA: 'Warfarinlike', drugB: 'Unknown' })];
  assert.deepEqual(getInteractionsForMedication(med('Warfarin'), results).map((r: DrugInteraction) => r.id), ['rule-a-pair']);
});

test('coverage distinguishes missing rules without declaring safety for known drugs', () => {
  const unknownBase = med('unlisted ingredient');
  const unknown = { ...unknownBase, safety: { ...unknownBase.safety, highAlert: true } };
  const coverage = getInteractionScreeningCoverage([med('Warfarin'), unknown]);
  assert.equal(coverage.status, 'limited-screening');
  assert.equal(coverage.matchedMedicationCount, 1);
  assert.deepEqual(coverage.unmatchedMedications, [unknown]);
  assert.deepEqual(coverage.unmatchedHighAlertMedications, [unknown]);
  assert.equal(getInteractionScreeningCoverage([]).status, 'insufficient-medications');
  assert.equal(getInteractionScreeningCoverage([med('Warfarin')]).status, 'insufficient-medications');
  assert.equal(getInteractionScreeningCoverage([med('Warfarin'), med('Aspirin')]).status, 'limited-screening');
});

test('equal-severity findings put contraindications before monitoring', () => {
  const input = [finding(), finding({ id: 'contra', actionLevel: 'contraindicated' })];
  assert.equal(sortInteractionsBySeverity(input)[0].id, 'contra');
  assert.equal(input[0].id, 'rule-a-pair');
});

test('rule library has unique identifiers and nonempty actionable content', () => {
  assert.equal(new Set(LOCAL_INTERACTION_RULES.map((r: LocalInteractionRule) => r.id)).size, LOCAL_INTERACTION_RULES.length);
  for (const rule of LOCAL_INTERACTION_RULES) {
    assert.ok(rule.groupA.length && rule.groupB.length, rule.id);
    assert.ok(rule.groupA.every((s: string) => s.trim()) && rule.groupB.every((s: string) => s.trim()), rule.id);
    assert.ok(rule.mechanism.trim() && rule.clinicalEffect.trim() && rule.management.trim(), rule.id);
    assert.ok(['contraindicated', 'avoid', 'adjust', 'monitor', 'info'].includes(rule.actionLevel), rule.id);
  }
});

test('rule citation coverage accounts for cited and uncited rules', () => {
  const coverage = getInteractionRuleCitationCoverage();
  assert.equal(coverage.totalRules, LOCAL_INTERACTION_RULES.length);
  assert.equal(coverage.rulesWithSourceRef + coverage.rulesWithoutSourceRef, coverage.totalRules);
  assert.deepEqual(coverage.sourceRefs, [...new Set(LOCAL_INTERACTION_RULES.flatMap((rule) => rule.sourceRef ? [rule.sourceRef] : []))]);
});

test('reopened prescriptions with identical drugs keep independent conditions', () => {
  const row = { id: 'new', title: '', timestamp: '', sourceType: 'manual' as const,
    medications: [med('Metformin')], interactions: [] };
  const history = [row, { ...row, id: 'old' }];
  const updated = updateActiveSession(history, 'old', session => ({ ...session, patientConditions: ['asthma'] }));
  assert.equal(updated[0], row);
  assert.deepEqual(updated[1].patientConditions, ['asthma']);
  for (const id of [null, 'deleted']) {
    assert.equal(updateActiveSession(history, id, () => assert.fail()), history);
  }
  const duplicates = [row, row];
  assert.equal(updateActiveSession(duplicates, row.id, () => assert.fail()), duplicates);
});

test('renal triad detects two products and excludes topical NSAIDs', () => {
  const combo = { ...med(''), brandName: 'Hyzaar' };
  const nsaid = { ...med('Diclofenac'), dosageForm: 'tablet' };
  const [alert] = evaluateMultiDrugAlerts([combo, nsaid]);
  assert.equal(alert.id, 'multi-triple-whammy-aki');
  assert.deepEqual(alert.involvedMedications, ['Hyzaar', 'Diclofenac']);
  assert.deepEqual(evaluateMultiDrugAlerts([combo, { ...nsaid, dosageForm: 'gel' }]), []);
  assert.deepEqual(evaluateMultiDrugAlerts([med('Losartan'), nsaid]), []);
});

test('CNS load counts active ingredients across products, aliases and languages', () => {
  const xanax = { ...med(''), brandName: 'Xanax' };
  assert.deepEqual(evaluateMultiDrugAlerts([xanax, med('Alprazolam'), med('Tramadol')]), []);
  assert.equal(evaluateMultiDrugAlerts([xanax, med('', 'ترامادول'), med('', 'گاباپنتین')])[0].id, 'multi-cns-depressant-triad');
  assert.equal(evaluateMultiDrugAlerts([med('Acetaminophen / Codeine / Gabapentin'), xanax]).length, 1);
});

test('duplicate therapy distinguishes same-strength brands and Persian-only entries', () => {
  const lipitor = { ...med('', '', '10 mg'), id: 'a', brandName: 'Lipitor' };
  const crestor = { ...lipitor, id: 'b', brandName: 'Crestor' };
  const [alert] = evaluateDuplicateTherapies([lipitor, crestor, lipitor]);
  assert.deepEqual(alert.medicationIds, ['a', 'b']);
  assert.deepEqual(alert.medications, ['Lipitor 10 mg', 'Crestor 10 mg']);
  assert.deepEqual(evaluateDuplicateTherapies([lipitor, { ...lipitor, id: 'c', strength: '۱۰ mg' }]), []);
  const persian = [med('', 'آتورواستاتین', '۱۰'), med('', 'سیمواستاتین', '۱۰')];
  assert.equal(evaluateDuplicateTherapies(persian).length, 1);
});

test('disease rules distinguish local forms, soft gels and uncertain route evidence', () => {
  const drug = (dosageForm: string) => ({ ...med('Ibuprofen'), dosageForm });
  const screen = (...forms: string[]) => evaluateDrugDiseaseInteractions(forms.map(drug), ['chronic-kidney-disease']);
  for (const form of ['eye drops', 'ophthalmic solution', 'قطرهٔ چشمي', 'gel']) {
    assert.deepEqual(screen(form), [], form);
  }
  for (const form of ['soft gel', 'سافت‌ژل', 'قرص خوراكي', 'IV infusion']) {
    assert.equal(screen(form)[0]?.formulationReviewRequired, false, form);
  }
  for (const forms of [['vial'], ['ویال'], ['gel / oral'], ['tablet', ''], ['', 'tablet']]) {
    const findings = screen(...forms);
    assert.equal(findings.length, 1);
    assert.equal(findings[0].formulationReviewRequired, true);
  }
  const timolol = { ...med('Timolol'), dosageForm: 'ophthalmic eye drops' };
  assert.equal(evaluateDrugDiseaseInteractions([timolol], ['asthma']).length, 1);
});

test('brand-only disease screening recognizes Advil and Inderal with token boundaries', () => {
  const brand = (brandName: string) => ({ ...med(''), brandName, dosageForm: 'tablet' });
  for (const name of ['Advil', 'ادویل', 'آدویل']) {
    assert.equal(evaluateDrugDiseaseInteractions([brand(name)], ['chronic-kidney-disease']).length, 1);
  }
  for (const name of ['Inderal LA', 'ایندرال']) {
    assert.equal(evaluateDrugDiseaseInteractions([brand(name)], ['asthma']).length, 1);
  }
  assert.deepEqual(evaluateDrugDiseaseInteractions([brand('Advilish'), brand('Inderalike')], ['asthma', 'heart-failure']), []);
});

test('GI screening distinguishes mesalamine shorthand from separate aspirin ingredients', () => {
  const check = (name: string) => evaluateDrugDiseaseInteractions([med(name)], ['active-gi-bleeding']);
  for (const value of ['5-ASA', 'Mesalamine (۵-ASA)', '5 ASA']) assert.deepEqual(check(value), []);
  for (const value of ['ASA', '5-ASA + ASA', 'acetylsalicylic acid', 'آسپیرین']) {
    assert.equal(check(value).length, 1);
  }
});

test('NSAID brands respect formulation in heart failure screening', () => {
  const check = (brandName: string, dosageForm: string) =>
    evaluateDrugDiseaseInteractions([{ ...med(''), brandName, dosageForm }], ['heart-failure']);
  for (const brand of ['Motrin', 'Brufen', 'ژلوفن', 'Aleve', 'Voltaren']) {
    assert.equal(check(brand, 'tablet').length, 1);
  }
  assert.deepEqual(check('Voltaren', 'gel'), []);
});

test('pregnancy distinguishes contraindications, fetal toxicity warnings and local exposure', () => {
  const screen = (...items: MedicationItem[]) => evaluateDrugDiseaseInteractions(items, ['pregnancy']);
  for (const name of ['Absorica', 'لفلونوماید', 'Propecia']) {
    const [alert] = screen(med(name));
    assert.equal(alert.actionLevel, 'contraindicated');
    assert.equal(alert.formulationReviewRequired, true);
    assert.ok(alert.sourceUrl?.includes('dailymed.nlm.nih.gov'));
  }
  for (const name of ['Hyzaar', 'Sacubitril / Valsartan', 'Zestril']) {
    const [alert] = screen({ ...med(name), dosageForm: 'tablet' });
    assert.equal(alert.actionLevel, 'avoid');
    assert.equal(alert.severity, 'major');
    assert.equal(alert.formulationReviewRequired, false);
  }
  const oral = { ...med('Finasteride'), dosageForm: 'tablet' };
  const local = { ...oral, dosageForm: 'topical solution' };
  assert.deepEqual(screen(local, oral).map(a => a.actionLevel), ['monitor', 'contraindicated']);
  assert.deepEqual(evaluateDrugDiseaseInteractions([oral], ['asthma']), []);
});

test('lactation preserves label-specific intervals and separate pregnancy advice', () => {
  const screen = (name: string) => evaluateDrugDiseaseInteractions([med(name)], ['breastfeeding'])[0];
  for (const [name, interval] of Object.entries({
    Absorica: 'حداقل ۸ روز', Xeloda: '۱ هفته', Femara: 'حداقل ۳ هفته',
    Ibrance: '۳ هفته', Gleevec: '۱ ماه',
  })) {
    const alert = screen(name);
    assert.ok(alert.management.includes(interval + ' پس از آخرین دوز'));
    assert.equal(alert.actionLevel, 'avoid');
    assert.ok(alert.sourceRef.endsWith('§8.2'));
  }
  assert.equal(screen('Cozaar').actionLevel, 'monitor');
  assert.ok(!screen('Lipitor').management.includes('آخرین دوز'));
  assert.ok(screen('Acetaminophen + Codeine').management.includes('اورژانس'));
  const both = evaluateDrugDiseaseInteractions([med('Atacand')], ['pregnancy', 'breastfeeding']);
  assert.deepEqual(both.map(a => a.condition).sort(), ['breastfeeding', 'pregnancy']);
  const local = evaluateDrugDiseaseInteractions([{ ...med('Isotretinoin'), dosageForm: 'gel' }], ['breastfeeding']);
  assert.equal(local[0].actionLevel, 'monitor');
  assert.doesNotMatch(local[0].management, /بارداری|۸ روز/);
});

test('renal bands survive history restore and select distinct combination alerts', () => {
  const mid = 'egfr-30-to-under-45';
  const low = 'advanced-kidney-disease';
  assert.deepEqual(togglePatientCondition(['asthma', low], mid), ['asthma', mid]);
  assert.deepEqual(togglePatientCondition([mid], low), [low]);
  assert.deepEqual(restoreConditions([low, mid]), [low]);
  assert.deepEqual(restoreConditions([mid, mid]), [mid]);
  const drugs = [med('Janumet XR')];
  const alerts = evaluateDrugDiseaseInteractions(drugs, ['chronic-kidney-disease', mid]);
  assert.equal(alerts.length, 2);
  assert.ok(alerts.every(a => a.condition === mid && a.actionLevel === 'adjust' && a.sourceUrl));
  assert.ok(alerts.some(a => a.management.includes('شروع متفورمین')));
  const severe = evaluateDrugDiseaseInteractions(drugs, [mid, low]);
  assert.deepEqual(severe.map(a => a.actionLevel).sort(), ['adjust', 'contraindicated']);
  assert.equal(evaluateDrugDiseaseInteractions([med('Ibuprofen')], [mid, 'chronic-kidney-disease']).length, 1);
});

test('pediatric contraindications respect age, surgical context, combinations and restored history', () => {
  const drugs = [med('Paracetamol + Codeine'), med('Tramadol'), med('Promethazine')];
  const infant = restoreConditions(['two-to-eleven', 'under-two', 'asthma']);
  assert.deepEqual(infant, ['under-two', 'asthma']);
  const alerts = evaluateDrugDiseaseInteractions(drugs, infant);
  assert.equal(alerts.length, 3);
  assert.ok(alerts.every(a => a.actionLevel === 'contraindicated' && a.sourceUrl));
  const child = togglePatientCondition(infant, 'two-to-eleven');
  assert.deepEqual(child, ['asthma', 'two-to-eleven']);
  assert.equal(evaluateDrugDiseaseInteractions(drugs, child).length, 2);
  const teen = togglePatientCondition(child, 'teen-post-tonsil');
  const postOp = evaluateDrugDiseaseInteractions(drugs, teen);
  assert.equal(postOp.length, 2);
  assert.ok(postOp.every(a => a.management.includes('جراحی لوزه')));
  assert.deepEqual(evaluateDrugDiseaseInteractions(drugs, togglePatientCondition(teen, 'teen-post-tonsil')), []);
});

test('age screening separates teen precautions, infant contraindications and older adult reviews', () => {
  const opioid = med('Codeine');
  assert.equal(evaluateDrugDiseaseInteractions([opioid], ['teen-general'])[0].actionLevel, 'monitor');
  assert.equal(evaluateDrugDiseaseInteractions([opioid], ['teen-post-tonsil'])[0].actionLevel, 'contraindicated');
  assert.equal(evaluateDrugDiseaseInteractions([med('Linzess')], ['under-two'])[0].actionLevel, 'contraindicated');
  assert.deepEqual(evaluateDrugDiseaseInteractions([med('Linzess')], ['two-to-eleven']), []);
  const older = togglePatientCondition(['asthma', 'teen-general'], 'older-adult');
  assert.deepEqual(older, ['asthma', 'older-adult']);
  assert.deepEqual(togglePatientCondition(older, 'under-two'), ['asthma', 'under-two']);
  const drugs = ['Xanax', 'Diazepam', 'Ambien CR', 'Reglan'].map(name => med(name));
  const alerts = evaluateDrugDiseaseInteractions(drugs, older);
  assert.equal(alerts.length, 4);
  assert.ok(alerts.every(a => a.sourceRef.endsWith('§8.5') && a.sourceUrl && a.actionLevel !== 'contraindicated'));
  assert.equal(evaluateDrugDiseaseInteractions([med('Reglan')], ['teen-general'])[0].actionLevel, 'avoid');
});

test('precise child bands preserve broader rules and avoid definitive legacy age guesses', () => {
  const screen = (drug: string, age: string) =>
    evaluateDrugDiseaseInteractions([med(drug)], restoreConditions([age]));
  for (const [drug, below, above, legacy] of [
    ['Bentyl', 'under-six-months', 'six-to-23-months', 'under-two'],
    ['Lomotil', 'two-to-five', 'six-to-eleven', 'two-to-eleven'],
  ]) {
    assert.equal(screen(drug, below)[0].actionLevel, 'contraindicated');
    assert.equal(screen(drug, legacy)[0].actionLevel, 'monitor');
    assert.deepEqual(screen(drug, above), []);
  }
  for (const age of ['under-six-months', 'six-to-23-months', 'two-to-five', 'six-to-eleven']) {
    assert.equal(screen('Codeine', age)[0].actionLevel, 'contraindicated');
    assert.equal(screen('Belsomra', age)[0].actionLevel, 'monitor');
  }
  assert.deepEqual(togglePatientCondition(['two-to-eleven', 'asthma'], 'two-to-five'), ['asthma', 'two-to-five']);
  const older = ['Neurontin', 'Lyrica', 'Cymbalta', 'Lunesta', 'Quviviq', 'Belsomra'].flatMap(name => screen(name, 'older-adult'));
  assert.equal(older.length, 6);
  assert.equal(new Set(older.map(a => a.sourceUrl)).size, 6);
  assert.ok(older.every(a => a.sourceRef.includes('§8.5') && a.actionLevel !== 'contraindicated'));
});
