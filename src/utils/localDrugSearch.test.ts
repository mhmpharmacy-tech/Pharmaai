import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMULARY_CATEGORIES, LOCAL_DRUG_FORMULARY } from '../data/localDrugFormulary';
import { cacheMedicationsInLocalDb } from './localDrugDb';
import {
  countFormularyByCategory,
  findBestLocalDrugMatch,
  inferCategoryFromClass,
  normalizeSearchText,
  searchLocalFormulary,
} from './localDrugSearch';
import {
  evaluateDuplicateTherapies,
  evaluateLocalInteractions,
  evaluateMultiDrugAlerts,
  getInteractionRuleCount,
} from './pharmacyLogic';
import { getCuratedAdrDrugIds } from '../data/formulary/adverseReactions';
import { getCuratedOrganRuleIds } from './renalHepaticDosing';
import { findMatchingFormularyDrug, findIngredientReference } from './libraryEnhancements';
import { equivalentDosageForm, classifyDosageForm, auditDosageForms } from './strictDosageForm';
import { PACKAGE_FORM_EVIDENCE, MONOGRAPH_FORM_EVIDENCE, packageFormEvidence, monographFormEvidence, effectivePackageForm, effectiveMonographForm } from './dosageFormEvidence';
import { equivalentCombination } from './combinationStrength';
import { OBSERVED_CATALOG_ADDITIONS, type ObservedCatalogAddition } from '../data/observedCatalogAdditions';

function expectIngredientReference(packageId: string, expectedId: string) {
  const pkg = OBSERVED_CATALOG_ADDITIONS.find((row) => row.id === packageId);
  assert.ok(pkg, `Missing observed package ${packageId}`);
  const reference = findIngredientReference(pkg, LOCAL_DRUG_FORMULARY);
  assert.equal(reference?.record.id, expectedId, packageId);
  assert.equal(reference?.scope, 'ingredient');
  assert.equal(reference?.clinicalDoseVerified, false);
  assert.equal(reference?.packageVerified, false);
  // These observed records lack an exact matching form, strength or ingredient
  // specification. A browse-only reference must not bypass those gates.
  assert.equal(findMatchingFormularyDrug(pkg, LOCAL_DRUG_FORMULARY), null, packageId);
}

test('LOCAL_DRUG_FORMULARY contains a comprehensive catalog (220+ unique clinical drugs) across all 8 categories', () => {
  assert.ok(
    LOCAL_DRUG_FORMULARY.length >= 220,
    `Expected at least 220 seeded drugs, got ${LOCAL_DRUG_FORMULARY.length}`
  );

  const ids = new Set<string>();
  const counts = countFormularyByCategory(LOCAL_DRUG_FORMULARY);
  assert.equal(counts.all, LOCAL_DRUG_FORMULARY.length);

  for (const cat of FORMULARY_CATEGORIES) {
    if (cat.id === 'all') continue;
    assert.ok(
      counts[cat.id] >= 15,
      `Expected at least 15 drugs in category ${cat.id}, got ${counts[cat.id]}`
    );
  }

  for (const med of LOCAL_DRUG_FORMULARY) {
    assert.ok(!ids.has(med.id), `Duplicate drug id: ${med.id}`);
    ids.add(med.id);
    assert.ok(med.persianName.trim().length > 0);
    assert.ok(med.genericName.trim().length > 0);
    assert.ok(med.dosing.adultDose.trim().length > 0);
    assert.ok(med.safety.criticalWarnings.length >= 2, `Expected >=2 warnings for ${med.id}`);
    assert.ok(med.safety.commonSideEffects.length >= 3, `Expected >=3 side effects for ${med.id}`);
    assert.ok(med.safety.monitoring.length >= 2, `Expected >=2 monitoring notes for ${med.id}`);
    assert.ok(med.usage.patientCounseling.length >= 2, `Expected >=2 counseling notes for ${med.id}`);
    assert.ok(med.usage.dosageFormsAndVariations.length > 0);
  }
});

test('normalizeSearchText unifies Arabic/Persian letters and Persian digits', () => {
  assert.equal(normalizeSearchText('كلاريترومايسين ۵۰۰'), 'کلاریترومایسین 500');
  assert.equal(normalizeSearchText('  Atorvastatin-20mg '), 'atorvastatin 20mg');
});

test('searchLocalFormulary finds both original and newly added drugs by generic, Persian, brand, and strength', () => {
  const byGeneric = searchLocalFormulary(LOCAL_DRUG_FORMULARY, 'clopidog');
  assert.equal(byGeneric.length, 1);
  assert.equal(byGeneric[0].genericName, 'Clopidogrel');

  const byBrand = searchLocalFormulary(LOCAL_DRUG_FORMULARY, 'پلاویکس');
  assert.equal(byBrand[0].genericName, 'Clopidogrel');

  const byPersianWithStrength = searchLocalFormulary(LOCAL_DRUG_FORMULARY, 'سیپروفلوکساسین ۵۰۰');
  assert.equal(byPersianWithStrength.length, 1);
  assert.equal(byPersianWithStrength[0].genericName, 'Ciprofloxacin');

  const doac = searchLocalFormulary(LOCAL_DRUG_FORMULARY, 'زارلتو');
  assert.equal(doac[0]?.genericName, 'Rivaroxaban');

  const insulin = searchLocalFormulary(LOCAL_DRUG_FORMULARY, 'لانتوس');
  assert.equal(insulin[0]?.genericName, 'Insulin Glargine');

  const inhaler = searchLocalFormulary(LOCAL_DRUG_FORMULARY, 'سیمبیکورت');
  assert.equal(inhaler[0]?.genericName, 'Budesonide / Formoterol');

  const retinoid = searchLocalFormulary(LOCAL_DRUG_FORMULARY, 'روآکوتان');
  assert.equal(retinoid[0]?.genericName, 'Isotretinoin');
});

test('searchLocalFormulary filters cleanly by therapeutic category and high-alert flag', () => {
  const antibiotics = searchLocalFormulary(LOCAL_DRUG_FORMULARY, '', 'antibiotic');
  assert.ok(antibiotics.length >= 20);
  assert.ok(antibiotics.every((d) => d.category === 'antibiotic'));

  const cardioSearch = searchLocalFormulary(LOCAL_DRUG_FORMULARY, 'warfarin', 'antibiotic');
  assert.equal(cardioSearch.length, 0);

  const highAlertAll = searchLocalFormulary(LOCAL_DRUG_FORMULARY, '', 'all', undefined, true);
  assert.ok(highAlertAll.length >= 15);
  assert.ok(highAlertAll.every((d) => d.safety.highAlert === true));
});

test('findBestLocalDrugMatch returns exact/strong match and null for unknown drugs', () => {
  const match = findBestLocalDrugMatch(LOCAL_DRUG_FORMULARY, 'پنتوپرازول ۴۰');
  assert.ok(match);
  assert.equal(match.genericName, 'Pantoprazole');

  const newMatch = findBestLocalDrugMatch(LOCAL_DRUG_FORMULARY, 'تامسولوسین');
  assert.ok(newMatch);
  assert.equal(newMatch.genericName, 'Tamsulosin');

  const miss = findBestLocalDrugMatch(LOCAL_DRUG_FORMULARY, 'UnknownExperimentalDrug999');
  assert.equal(miss, null);
});

test('inferCategoryFromClass categorizes Persian therapeutic classes accurately across all 8 categories', () => {
  assert.equal(inferCategoryFromClass('آنتی‌بیوتیک ماکرولید'), 'antibiotic');
  assert.equal(inferCategoryFromClass('ضد فشار خون (ARB)'), 'cardio');
  assert.equal(inferCategoryFromClass('مهارکننده پمپ پروتون (PPI)'), 'gi');
  assert.equal(inferCategoryFromClass('ضد دیابت خوراکی'), 'endocrine');
  assert.equal(inferCategoryFromClass('گشادکننده سریع برونش (آسم)'), 'respiratory_allergy');
  assert.equal(inferCategoryFromClass('آلفابلوکر انتخابی پروستات'), 'urology_derm_eye');
  assert.equal(inferCategoryFromClass('ضدافسردگی و ضداضطراب (SSRI)'), 'neuro_psych');
});

test('unreviewed AI data cannot enter the pharmacist formulary through legacy cache API', async () => {
  const oldCatalog = LOCAL_DRUG_FORMULARY.slice(0, 2);
  const fictional = {
    ...oldCatalog[0],
    id: 'ai-generated-nonexistent',
    genericName: 'NotARealMedication',
  };
  const result = await cacheMedicationsInLocalDb([fictional], oldCatalog);
  assert.equal(result, oldCatalog);
  assert.equal(result.some((x) => x.genericName === 'NotARealMedication'), false);
});

test('expanded Iran market drug bank reaches 254+ monographs, 172+ rules, 64+ ADR, 52+ organ rules, and Valaciclovir link', () => {
  assert.ok(LOCAL_DRUG_FORMULARY.length >= 254);
  assert.ok(getInteractionRuleCount() >= 172);
  assert.ok(getCuratedAdrDrugIds().length >= 64);
  assert.ok(getCuratedOrganRuleIds().length >= 52);

  for (const term of [
    'تلمیزارتان', 'فبوکسوستات', 'مینیرین', 'سینووکس', 'پی دی پوئتین',
    'دتروسیتول', 'سیفورام', 'اکسلون', 'ابیکسا', 'والزومیکس',
    'جانومت', 'سینوگلو', 'نوونورم', 'آلفاگان',
  ]) {
    assert.ok(
      searchLocalFormulary(LOCAL_DRUG_FORMULARY, term).length >= 1,
      `Expected searchable drug for ${term}`
    );
  }

  const byId = (id: string) => {
    const found = LOCAL_DRUG_FORMULARY.find((d) => d.id === id);
    assert.ok(found, `Missing drug id ${id}`);
    return found;
  };

  // Contraindicated / Major rules for newly added drugs
  const febuAza = evaluateLocalInteractions([byId('db-febuxostat-40'), byId('db-azathioprine-50')]);
  assert.ok(febuAza.some((r) => r.actionLevel === 'contraindicated'));

  const repaGem = evaluateLocalInteractions([byId('db-repaglinide-1'), byId('db-gemfibrozil-300')]);
  assert.ok(repaGem.some((r) => r.actionLevel === 'contraindicated'));

  const desmoFuro = evaluateLocalInteractions([byId('db-desmopressin-01'), byId('db-furosemide-40')]);
  assert.ok(desmoFuro.some((r) => r.severity === 'major'));

  const pramMeto = evaluateLocalInteractions([byId('db-pramipexole-018'), byId('db-metoclopramide-10')]);
  assert.ok(pramMeto.some((r) => r.severity === 'major'));

  const tiniWarf = evaluateLocalInteractions([byId('db-tinidazole-500'), byId('db-warfarin-5')]);
  assert.ok(tiniWarf.some((r) => r.severity === 'major'));

  const mebMetro = evaluateLocalInteractions([byId('db-mebendazole-100'), byId('db-metronidazole-250')]);
  assert.ok(mebMetro.some((r) => r.severity === 'major'));

  // Telmisartan detected in Dual RAAS and Triple Whammy
  assert.ok(evaluateDuplicateTherapies([byId('db-telmisartan-40'), byId('db-enalapril-10')]).length >= 1);
  assert.ok(
    evaluateMultiDrugAlerts([
      byId('db-telmisartan-40'),
      byId('db-furosemide-40'),
      byId('db-ibuprofen-400'),
    ]).some((a) => a.id.includes('triple-whammy'))
  );

  // British spelling provides a browse reference; the observed tablet lacks coating evidence.
  const valaPkg = OBSERVED_CATALOG_ADDITIONS.find(
    (r) => r.productType === 'دارو' && r.ingredient?.toLowerCase() === 'valaciclovir'
  );
  assert.ok(valaPkg, 'Expected Valaciclovir package in catalog');
  assert.equal(findIngredientReference(valaPkg, LOCAL_DRUG_FORMULARY)?.record.id, 'db-valacyclovir-500');
  assert.equal(findMatchingFormularyDrug(valaPkg, LOCAL_DRUG_FORMULARY), null);
  const verifiedPresentation = {...valaPkg, form: 'قرص روکش‌دار', strength: '500 mg'};
  assert.equal(findMatchingFormularyDrug(verifiedPresentation, LOCAL_DRUG_FORMULARY)?.id, 'db-valacyclovir-500');
  assert.equal(findMatchingFormularyDrug({...verifiedPresentation, strength: '1000 mg'}, LOCAL_DRUG_FORMULARY), null);
  // British spelling resolves for browsing. The observed plain-tablet label
  // does not establish the coated-tablet presentation in the monograph.
  expectIngredientReference('library-darooyab-1228210761', 'db-valacyclovir-500');
});

test('Drug Bank Wave 2 adds 30 Iran-market combos and specialty drugs, 14 DDI rules, and 20 high-alert ADR/organ profiles', () => {
  assert.ok(LOCAL_DRUG_FORMULARY.length >= 284, `Expected >=284 formulary drugs, got ${LOCAL_DRUG_FORMULARY.length}`);
  assert.ok(getInteractionRuleCount() >= 186, `Expected >=186 interaction rules, got ${getInteractionRuleCount()}`);
  assert.ok(getCuratedAdrDrugIds().length >= 84, `Expected >=84 curated ADR profiles, got ${getCuratedAdrDrugIds().length}`);
  assert.ok(getCuratedOrganRuleIds().length >= 72, `Expected >=72 curated organ rules, got ${getCuratedOrganRuleIds().length}`);

  for (const term of [
    'کاپسیتابین', 'زلودا', 'سل سپت', 'اکسجید', 'مستینون', 'سایتوتک',
    'آتاراکس', 'نالوکسان', 'کوزوپت', 'میکاردیس پلاس', 'اکسفورج اچ',
    'گلوکووانس', 'لینامت', 'گلیگزامبی', 'سینال اف', 'دیپریوان', 'سلسیوم',
  ]) {
    assert.ok(
      searchLocalFormulary(LOCAL_DRUG_FORMULARY, term).length >= 1,
      `Expected searchable drug for ${term}`
    );
  }

  const byId = (id: string) => {
    const found = LOCAL_DRUG_FORMULARY.find((d) => d.id === id);
    assert.ok(found, `Missing drug id ${id}`);
    return found;
  };

  assert.ok(
    evaluateLocalInteractions([byId('db-capecitabine-500'), byId('db-warfarin-5')]).some((r) => r.severity === 'major')
  );
  assert.ok(
    evaluateLocalInteractions([byId('db-mycophenolate-500'), byId('db-pantoprazole-40')]).some((r) => r.severity === 'major')
  );
  assert.ok(
    evaluateLocalInteractions([byId('db-hydroxyzine-25'), byId('db-amiodarone-200')]).some((r) => r.severity === 'major')
  );
  assert.ok(
    evaluateLocalInteractions([byId('db-deferasirox-500'), byId('db-ibuprofen-400')]).some((r) => r.severity === 'major')
  );
  assert.ok(
    evaluateLocalInteractions([byId('db-dorzolamide-timolol'), byId('db-verapamil-80')]).some((r) => r.severity === 'major')
  );
  assert.ok(
    evaluateLocalInteractions([byId('db-lidocaine-2'), byId('db-amiodarone-200')]).some((r) => r.severity === 'major')
  );
  assert.ok(
    evaluateLocalInteractions([byId('db-naloxone-04'), byId('db-morphine-10')]).some((r) => r.severity === 'major')
  );

  // Fixed-dose combos trigger duplicate therapy & Triple Whammy alerts
  assert.ok(
    evaluateDuplicateTherapies([byId('db-metformin-glibenclamide-500-2.5'), byId('db-glimepiride-2')]).some(
      (a) => a.classKey === 'sulfonylurea'
    )
  );
  assert.ok(
    evaluateMultiDrugAlerts([
      byId('db-losartan-hctz-50-12.5'),
      byId('db-amlodipine-5'),
      byId('db-ibuprofen-400'),
    ]).some((a) => a.id.includes('triple-whammy'))
  );

  // Ingredient references do not verify the observed commercial presentation.
  expectIngredientReference('library-darooyab-1228043833', 'db-levodopa-carbidopa-250');
  expectIngredientReference('library-darooyab-1228076978', 'db-latanoprost-eye');
  expectIngredientReference('library-darooyab-1228036576', 'db-timolol-eye-0.5');
  expectIngredientReference('library-darooyab-1228070372', 'db-chlorhexidine-012');
  expectIngredientReference('library-darukade-17548', 'db-selenium-sulfide-25');

  // Newly added high-alert ADR & organ ids exist cleanly
  const adrIds = new Set(getCuratedAdrDrugIds());
  const orgIds = new Set(getCuratedOrganRuleIds());
  for (const id of ['db-ceftriaxone-1g', 'db-methimazole-5', 'db-propylthiouracil-50', 'db-clonazepam-1', 'db-lamotrigine-50']) {
    assert.ok(adrIds.has(id), `Expected curated ADR for ${id}`);
    assert.ok(orgIds.has(id), `Expected curated organ rule for ${id}`);
  }
});

test('Drug Bank Wave 3 reaches 300 monographs, 200 interaction rules, and 100% high-alert ADR/organ coverage', () => {
  assert.ok(LOCAL_DRUG_FORMULARY.length >= 300, `Expected >=300 formulary drugs, got ${LOCAL_DRUG_FORMULARY.length}`);
  assert.ok(getInteractionRuleCount() >= 200, `Expected >=200 interaction rules, got ${getInteractionRuleCount()}`);
  assert.ok(getCuratedAdrDrugIds().length >= 129, `Expected >=129 curated ADR profiles, got ${getCuratedAdrDrugIds().length}`);
  assert.ok(getCuratedOrganRuleIds().length >= 122, `Expected >=122 curated organ rules, got ${getCuratedOrganRuleIds().length}`);

  // 100% of high-alert drugs must have BOTH curated CIOMS ADR and curated Renal/Hepatic guidance
  const adrIds = new Set(getCuratedAdrDrugIds());
  const orgIds = new Set(getCuratedOrganRuleIds());
  for (const drug of LOCAL_DRUG_FORMULARY) {
    if (!drug.safety.highAlert) continue;
    assert.ok(adrIds.has(drug.id), `High-alert drug missing curated ADR: ${drug.id}`);
    assert.ok(orgIds.has(drug.id), `High-alert drug missing curated renal/hepatic rule: ${drug.id}`);
  }

  for (const term of [
    'بودکورت', 'ماینوکسیدیل', 'بتادین', 'نرمال سالین', 'آلبومین',
    'اینتراتکت', 'دیاموکس', 'تروسوپت', 'لووستیریزین', 'پیومت',
    'نئوستیگمین', 'اسمرون', 'اتوموکستین', 'لیوتیرونین', 'تترابنازین', 'سینافکت',
  ]) {
    assert.ok(
      searchLocalFormulary(LOCAL_DRUG_FORMULARY, term).length >= 1,
      `Expected searchable drug for ${term}`
    );
  }

  const byId = (id: string) => {
    const found = LOCAL_DRUG_FORMULARY.find((d) => d.id === id);
    assert.ok(found, `Missing drug id ${id}`);
    return found;
  };

  assert.ok(
    evaluateLocalInteractions([byId('db-acetazolamide-250'), byId('db-aspirin-80')]).some((r) => r.severity === 'major')
  );
  assert.ok(
    evaluateLocalInteractions([byId('db-rocuronium-10'), byId('db-gentamicin-80')]).some((r) => r.severity === 'major')
  );
  assert.ok(
    evaluateLocalInteractions([byId('db-atomoxetine-40'), byId('db-fluoxetine-20')]).some((r) => r.severity === 'major')
  );
  assert.ok(
    evaluateLocalInteractions([byId('db-tetrabenazine-25'), byId('db-paroxetine-20')]).some((r) => r.severity === 'major')
  );
  assert.ok(
    evaluateLocalInteractions([byId('db-propofol-10'), byId('db-morphine-10')]).some((r) => r.severity === 'major')
  );

  // Route/strength conflicts remain unresolved at presentation level.
  expectIngredientReference('library-darooyab-1228194672', 'db-budesonide-inhaler');
  expectIngredientReference('library-darooyab-1228148828', 'db-mometasone-nasal');
  expectIngredientReference('library-darooyab-1228089350', 'db-coc-ld');
  expectIngredientReference('library-darooyab-1228026911', 'db-albumin-20');
  expectIngredientReference('library-darukade-29096', 'db-povidone-iodine-10');
  expectIngredientReference('library-darooyab-1228040962', 'db-normal-saline-09');
  expectIngredientReference('library-darooyab-1228028816', 'db-hyoscine-10');
  const hyoscine = OBSERVED_CATALOG_ADDITIONS.find((pkg) => pkg.id === 'library-darooyab-1228118326');
  assert.ok(hyoscine);
  // "Hyoscine" alone does not establish the butylbromide ingredient/formulation.
  assert.equal(findIngredientReference(hyoscine, LOCAL_DRUG_FORMULARY), null);
  assert.equal(findMatchingFormularyDrug(hyoscine, LOCAL_DRUG_FORMULARY), null);
});

test('ingredient references cannot verify a conflicting strength or package', () => {
  const drug = LOCAL_DRUG_FORMULARY.find(d => d.id === 'db-valacyclovir-500');
  const pkg = OBSERVED_CATALOG_ADDITIONS.find(p => ['valacyclovir','valaciclovir'].includes(p.ingredient?.toLowerCase() ?? ''));
  assert.ok(drug);
  assert.ok(pkg);
  const conflict = {...pkg, strength: '999999 mg'};
  assert.equal(findMatchingFormularyDrug(conflict, [drug]), null);
  const reference = findIngredientReference(conflict, [drug]);
  assert.equal(reference?.record.id, drug.id);
  assert.equal(reference?.scope, 'ingredient');
  assert.equal(reference?.clinicalDoseVerified, false);
  assert.equal(reference?.packageVerified, false);
});

test('electrolyte ingredient references preserve the active cation', () => {
  const template = LOCAL_DRUG_FORMULARY.find((drug) => drug.id === 'db-normal-saline-09');
  const pkg = OBSERVED_CATALOG_ADDITIONS.find((row) => row.id === 'library-darooyab-1228040962');
  assert.ok(template);
  assert.ok(pkg);
  // Synthetic records isolate ingredient indexing from presentation matching.
  const ingredients = ['Sodium Chloride', 'Potassium Chloride', 'Calcium Chloride', 'Magnesium Sulfate'];
  const records = ingredients.map((genericName) => ({ ...template, id: genericName, genericName }));
  for (const ingredient of ingredients) {
    const observed: ObservedCatalogAddition = { ...pkg, ingredient };
    assert.equal(findIngredientReference(observed, records)?.record.id, ingredient);
    assert.equal(findIngredientReference(observed, records.filter((record) => record.genericName !== ingredient)), null);
  }
});

test('strict presentation candidates require matching ingredient, known form and equivalent strength', () => {
  const amlodipine = LOCAL_DRUG_FORMULARY.find((drug) => drug.id === 'db-amlodipine-5');
  const pkg = OBSERVED_CATALOG_ADDITIONS.find((row) => row.id === 'library-darooyab-1228210761');
  assert.ok(amlodipine);
  assert.ok(pkg);
  const observed = { ...pkg, ingredient: 'Amlodipine', form: 'قرص', strength: '0.005 g' };
  assert.equal(findMatchingFormularyDrug(observed, LOCAL_DRUG_FORMULARY)?.id, amlodipine.id);
  for (const conflict of [
    { strength: '10 mg' }, { strength: '' }, { form: 'کپسول' }, { form: '' }, { ingredient: 'Amlodipine ER' },
  ]) {
    assert.equal(findMatchingFormularyDrug({ ...observed, ...conflict }, LOCAL_DRUG_FORMULARY), null);
  }
});

test('ingredient references cannot verify a conflicting strength or package', () => {
  const drug = LOCAL_DRUG_FORMULARY.find(d => d.id === 'db-valacyclovir-500');
  const pkg = OBSERVED_CATALOG_ADDITIONS.find(p => ['valacyclovir','valaciclovir'].includes(p.ingredient?.toLowerCase() ?? ''));
  assert.ok(drug);
  assert.ok(pkg);
  const conflict = {...pkg, strength: '999999 mg'};
  assert.equal(findMatchingFormularyDrug(conflict, [drug]), null);
  const reference = findIngredientReference(conflict, [drug]);
  assert.equal(reference?.record.id, drug.id);
  assert.equal(reference?.scope, 'ingredient');
  assert.equal(reference?.clinicalDoseVerified, false);
  assert.equal(reference?.packageVerified, false);
});


test('strict form and ingredient matching preserves exact presentation and electrolyte identity', () => {
  assert.equal(equivalentDosageForm('قرص روکش‌دار','coated tablet'), true);
  assert.equal(equivalentDosageForm('قرص روکش‌دار','قرص'), false);
  assert.equal(equivalentDosageForm('قرص روکش‌دار','قرص انتریک کوتد'), false);
  assert.equal(equivalentDosageForm('آمپول','آمپول'), false);
  assert.equal(equivalentDosageForm('اسپری استنشاقی','metered dose inhaler'), false);
  assert.equal(equivalentDosageForm('کپسول نرم','کپسول'), false);
  const saline = LOCAL_DRUG_FORMULARY.find(d => d.id === 'db-normal-saline-09');
  const hyoscine = LOCAL_DRUG_FORMULARY.find(d => d.id === 'db-hyoscine-10');
  const pkg = OBSERVED_CATALOG_ADDITIONS.find(r => r.ingredient === 'Hyoscine N-Butyl Bromide');
  assert.ok(saline && hyoscine && pkg);
  assert.equal(findIngredientReference({...pkg, ingredient: 'Potassium Chloride'}, [saline]), null);
  assert.equal(findIngredientReference({...pkg, ingredient: 'Sodium Chloride Inf'}, [saline])?.record.id, saline.id);
  assert.equal(findMatchingFormularyDrug({...pkg, ingredient:'Sodium Chloride Inf', strength:'0.45%', form:saline.dosageForm}, [saline]), null);
  assert.equal(findIngredientReference({...pkg, ingredient:'Scopolamine'}, [hyoscine]), null);
  assert.equal(findMatchingFormularyDrug({...pkg, ingredient:'Hyoscine N-Butyl Bromide', form:'قرص روکش‌دار', strength:'10 mg'}, [hyoscine])?.id, hyoscine.id);
});

test('combination strength is keyed by ingredient, not position or combined totals', () => {
  const a = [{ingredientId:'a', strength:'500 mg'}, {ingredientId:'b', strength:'125 mg'}];
  assert.equal(equivalentCombination(a, [{ingredientId:'b', strength:'0.125 g'}, {ingredientId:'a', strength:'0.5 g'}]), true);
  assert.equal(equivalentCombination(a, [{ingredientId:'a', strength:'125 mg'}, {ingredientId:'b', strength:'500 mg'}]), false);
  assert.equal(equivalentCombination(a, [{ingredientId:'a', strength:'500 mg'}, {ingredientId:'a', strength:'125 mg'}]), false);
  assert.equal(equivalentCombination(a, [{ingredientId:'a', strength:'500 mg'}, {ingredientId:'c', strength:'125 mg'}]), false);
});

test('all current package and monograph dosage-form labels are classified without weakening strict matching', () => {
  const packages = OBSERVED_CATALOG_ADDITIONS.filter(p=>p.productType==='دارو').map(p=>p.form);
  const monographs = LOCAL_DRUG_FORMULARY.map(d=>d.dosageForm);
  for (const rows of [packages, monographs]) {
    const audit = auditDosageForms(rows);
    assert.equal(audit.classified, rows.length);
    assert.equal(audit.unclassified, 0);
    assert.equal(audit.known + audit.multiple + audit.underspecified, rows.length);
    for(const form of rows) {
      assert.equal(equivalentDosageForm(form,form), classifyDosageForm(form).kind==='exact', form);
    }
  }
  assert.equal(classifyDosageForm('قرص / آمپول').kind,'multiple');
  assert.equal(classifyDosageForm('محلول تزریقی').kind,'underspecified');
  assert.equal(classifyDosageForm('شیاف').kind,'underspecified');
  assert.equal(classifyDosageForm('unknown future product').kind,'unclassified');
  assert.equal(equivalentDosageForm('قرص / آمپول','قرص'),false);
  assert.equal(equivalentDosageForm('محلول تزریقی','محلول وریدی'),false);
  assert.equal(equivalentDosageForm('شیاف','شیاف مقعدی'),false);
  assert.equal(equivalentDosageForm('کپسول آهسته رهش','کپسول پیوسته رهش'),true);
  assert.equal(equivalentDosageForm('کپسول حاوی گرانول های انتریک کوتد','کپسول'),false);
  assert.equal(equivalentDosageForm('محلول استنشاقی','محلول نبولایزر'),false);
});

test('source-specific presentation evidence is current, exact, and cannot spill over to changed records', () => {
  for(const e of PACKAGE_FORM_EVIDENCE) {
    const row=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id===e.id);
    assert.ok(row,e.id);
    assert.equal(packageFormEvidence(row)?.form,e.form,e.id);
    assert.equal(classifyDosageForm(effectivePackageForm(row)).kind,'exact',e.id);
    assert.equal(packageFormEvidence({...row,id:row.id+'-other'}),undefined);
    assert.equal(packageFormEvidence({...row,strength:'123456 mg'}),undefined);
    assert.equal(packageFormEvidence({...row,sourceUrl:'https://example.invalid'}),undefined);
  }
  for(const e of MONOGRAPH_FORM_EVIDENCE) {
    const row=LOCAL_DRUG_FORMULARY.find(d=>d.id===e.id);
    assert.ok(row,e.id);
    assert.equal(monographFormEvidence(row)?.form,e.form,e.id);
    assert.equal(classifyDosageForm(effectiveMonographForm(row)).kind,'exact',e.id);
    assert.equal(monographFormEvidence({...row,strength:'123456 mg'}),undefined);
  }
  const frenolyn=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id==='library-darooyab-1228201295');
  assert.ok(frenolyn);
  assert.equal(effectivePackageForm(frenolyn),'dry powder inhaler');
  assert.equal(equivalentDosageForm(effectivePackageForm(frenolyn),'metered dose inhaler'),false);
  assert.equal(equivalentDosageForm('oral or vaginal softgel capsule','softgel capsule'),false);
  assert.equal(equivalentDosageForm('intravenous or intramuscular powder for injection','intravenous powder for solution'),false);
  const m=LOCAL_DRUG_FORMULARY.find(d=>d.id==='db-dexamethasone-05');
  assert.ok(m);
  assert.equal(effectiveMonographForm(m),'tablet');
  assert.equal(equivalentDosageForm(effectiveMonographForm(m),'intravenous solution'),false);
});
