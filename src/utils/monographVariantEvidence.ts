import type {FormularyDrugRecord} from '../data/localDrugFormulary';
import {classifyDosageForm, equivalentDosageForm} from './strictDosageForm';
import {effectiveMonographForm} from './dosageFormEvidence';

/** Exact same-strength presentation inventory. A multi-form monograph is not a single form.
 * Cross-route, release-sensitive and otherwise non-interchangeable variants remain browse-only.
 * Neither mode confers clinical dose verification. */
export interface MonographVariantEvidence {
  id:string; genericName:string; strength:string; observedForm:string;
  forms:readonly string[]; strictReference:boolean; evidencePath:string; reviewBasis:string; evidenceUrl?:string;
}
export const MONOGRAPH_VARIANT_EVIDENCE:readonly MonographVariantEvidence[] = [
  {
    "id": "db-nitroglycerin-04",
    "genericName": "Nitroglycerin",
    "strength": "0.4 mg",
    "observedForm": "قرص / پرل زیرزبانی",
    "forms": [
      "sublingual tablet",
      "sublingual softgel capsule"
    ],
    "strictReference": false,
    "evidencePath": "src/data/localDrugFormulary.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-ibuprofen-400",
    "genericName": "Ibuprofen",
    "strength": "400 mg",
    "observedForm": "کپسول نرم ژلاتینی / قرص",
    "forms": [
      "tablet",
      "softgel capsule"
    ],
    "strictReference": true,
    "evidencePath": "src/data/sampleCases.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-doxycycline-100",
    "genericName": "Doxycycline",
    "strength": "100 mg",
    "observedForm": "کپسول / قرص",
    "forms": [
      "capsule",
      "coated tablet"
    ],
    "strictReference": true,
    "evidencePath": "src/data/formulary/antiInfectiveDrugs.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-nitrofurantoin-100",
    "genericName": "Nitrofurantoin",
    "strength": "100 mg",
    "observedForm": "کپسول / قرص",
    "forms": [
      "tablet",
      "capsule"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/antiInfectiveDrugs.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-ondansetron-4",
    "genericName": "Ondansetron",
    "strength": "4 mg",
    "observedForm": "قرص / قرص بازشونده در دهان (ODT)",
    "forms": [
      "tablet",
      "orodispersible tablet"
    ],
    "strictReference": true,
    "evidencePath": "src/data/formulary/endocrineGiDrugs.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-loperamide-2",
    "genericName": "Loperamide",
    "strength": "2 mg",
    "observedForm": "قرص / کپسول",
    "forms": [
      "tablet",
      "capsule"
    ],
    "strictReference": true,
    "evidencePath": "src/data/formulary/endocrineGiDrugs.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-bisacodyl-5",
    "genericName": "Bisacodyl",
    "strength": "5 mg",
    "observedForm": "قرص انتریک‌کوتد / شیاف",
    "forms": [
      "enteric coated tablet",
      "rectal suppository"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/endocrineGiDrugs.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-carbamazepine-200",
    "genericName": "Carbamazepine",
    "strength": "200 mg",
    "observedForm": "قرص ساده / آهسته‌رهش",
    "forms": [
      "tablet",
      "controlled release tablet"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/painNeuroDrugs.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-oxymetazoline-005",
    "genericName": "Oxymetazoline",
    "strength": "0.05%",
    "observedForm": "قطره / اسپری بینی ضداحتقان",
    "forms": [
      "nasal drops",
      "nasal spray"
    ],
    "strictReference": true,
    "evidencePath": "src/data/formulary/respUroDermDrugs.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-hydrocortisone-1",
    "genericName": "Hydrocortisone Topical",
    "strength": "1%",
    "observedForm": "پماد / کرم موضعی",
    "forms": [
      "topical cream",
      "topical ointment"
    ],
    "strictReference": true,
    "evidencePath": "src/data/formulary/respUroDermDrugs.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-adapalene-0.1",
    "genericName": "Adapalene",
    "strength": "0.1%",
    "observedForm": "ژل / کرم موضعی",
    "forms": [
      "topical gel",
      "topical cream"
    ],
    "strictReference": true,
    "evidencePath": "src/data/formulary/essentialExpansionC.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-rizatriptan-10",
    "genericName": "Rizatriptan",
    "strength": "10 mg",
    "observedForm": "قرص خوراکی / بازشونده در دهان",
    "forms": [
      "tablet",
      "orodispersible tablet"
    ],
    "strictReference": true,
    "evidencePath": "src/data/formulary/essentialExpansionD.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-tolterodine-2",
    "genericName": "Tolterodine",
    "strength": "2 mg",
    "observedForm": "قرص روکش‌دار / کپسول آهسته‌رهش",
    "forms": [
      "coated tablet",
      "extended release capsule"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/iranMarketExpansionB.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-ketoconazole-topical",
    "genericName": "Ketoconazole",
    "strength": "2%",
    "observedForm": "شامپو / کرم موضعی (فرم خوراکی پرخطر کبدی)",
    "forms": [
      "shampoo",
      "topical cream"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/iranMarketExpansionB.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-clobetasol-005",
    "genericName": "Clobetasol",
    "strength": "0.05%",
    "observedForm": "کرم / پماد / لوسیون موضعی",
    "forms": [
      "topical cream",
      "topical ointment",
      "topical lotion"
    ],
    "strictReference": true,
    "evidencePath": "src/data/formulary/iranMarketExpansionB.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-tretinoin-topical",
    "genericName": "Tretinoin (Topical)",
    "strength": "0.05%",
    "observedForm": "کرم / ژل موضعی",
    "forms": [
      "topical cream",
      "topical gel"
    ],
    "strictReference": true,
    "evidencePath": "src/data/formulary/iranMarketExpansionC.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-selenium-sulfide-25",
    "genericName": "Selenium Sulfide",
    "strength": "2.5%",
    "observedForm": "شامپو / لوسیون موضعی",
    "forms": [
      "shampoo",
      "topical suspension"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/iranMarketExpansionC.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-minoxidil-5",
    "genericName": "Minoxidil",
    "strength": "5%",
    "observedForm": "محلول / فوم موضعی پوست سر",
    "forms": [
      "topical solution",
      "topical foam"
    ],
    "strictReference": true,
    "evidencePath": "src/data/formulary/iranMarketExpansionD.ts",
    "reviewBasis": "Strength-specific original dosageFormsAndVariations; variants are different presentations, not interchangeable doses."
  },
  {
    "id": "db-insulin-nph",
    "genericName": "Insulin NPH",
    "strength": "100 IU/mL",
    "observedForm": "ویال یا قلم تزریقی (سوسپانسیون کدر)",
    "forms": [
      "subcutaneous suspension in vial",
      "subcutaneous suspension in prefilled pen"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/essentialExpansionA.ts",
    "reviewBasis": "Original strength-specific presentations; distinct delivery systems or routes; browse-only.",
    "evidenceUrl": "https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f6edd793-440b-40c2-96b5-c16133b7a921"
  },
  {
    "id": "db-progesterone-200",
    "genericName": "Progesterone",
    "strength": "200 mg",
    "observedForm": "کپسول نرم خوراکی/واژینال یا شیاف",
    "forms": [
      "oral or vaginal softgel capsule",
      "rectal or vaginal suppository"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/iranMarketExpansionA.ts",
    "reviewBasis": "Original strength-specific presentations; distinct delivery systems or routes; browse-only."
  },
  {
    "id": "db-nystatin-100000",
    "genericName": "Nystatin",
    "strength": "100,000 IU/mL",
    "observedForm": "قطره / سوسپانسیون خوراکی / کرم و پماد موضعی",
    "forms": [
      "oral suspension",
      "oral suspension drops"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/iranMarketExpansionB.ts",
    "reviewBasis": "Original strength-specific presentations; distinct delivery systems or routes; browse-only.",
    "evidenceUrl": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8211a0ef-98a8-4136-986c-23c306db1159"
  }
];
const index=new Map(MONOGRAPH_VARIANT_EVIDENCE.map(e=>[e.id,e]));
export function monographVariantEvidence(row:FormularyDrugRecord):MonographVariantEvidence|undefined {
  const e=index.get(row.id);
  if(!e || row.genericName!==e.genericName || row.strength!==e.strength || row.dosageForm!==e.observedForm) return undefined;
  if(classifyDosageForm(effectiveMonographForm(row)).kind==='exact' || e.forms.length<2 ||
     new Set(e.forms).size!==e.forms.length || !e.forms.every(f=>classifyDosageForm(f).kind==='exact')) return undefined;
  return e;
}
export function monographPresentationMatches(row:FormularyDrugRecord,form:string):boolean {
  if(equivalentDosageForm(effectiveMonographForm(row),form)) return true;
  const evidence=monographVariantEvidence(row);
  return !!evidence?.strictReference && evidence.forms.some(f=>equivalentDosageForm(f,form));
}
