import type {FormularyDrugRecord} from '../data/localDrugFormulary';
import {classifyDosageForm, equivalentDosageForm} from './strictDosageForm';
import {effectiveMonographForm,monographFormEvidence} from './dosageFormEvidence';

/** Exact same-strength presentation inventory. A multi-form monograph is not a single form.
 * Cross-route, release-sensitive and otherwise non-interchangeable variants remain browse-only.
 * Neither mode confers clinical dose verification. */
export interface MonographVariantEvidence {
  id:string; genericName:string; strength:string; observedForm:string;
  forms:readonly string[]; strictReference:boolean; evidencePath:string; reviewBasis:string; evidenceUrl?:string; evidenceUrls?:readonly string[];
  presentations?:readonly {form:string;strength:string;ingredient?:string}[];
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
  },
  {
    "id": "db-tramadol-50",
    "genericName": "Tramadol",
    "strength": "50 mg",
    "observedForm": "قرص / کپسول",
    "forms": [
      "tablet",
      "capsule"
    ],
    "evidenceUrls": [
      "https://www.daroosazi.com/drugs/tramadol/",
      "https://pillix.ir/medicine/med-m7hp"
    ],
    "strictReference": false,
    "evidencePath": "src/data/localDrugFormulary.ts",
    "reviewBasis": "Documented reference presentations; separate routes, ingredients, release and device. Browse-only; not a clinical match or complete regulatory inventory."
  },
  {
    "id": "db-clotrimazole-1",
    "genericName": "Clotrimazole",
    "strength": "1% / 2%",
    "observedForm": "کرم موضعی و واژینال / قرص واژینال",
    "forms": [
      "topical cream",
      "vaginal cream",
      "vaginal tablet"
    ],
    "presentations": [
      {
        "form": "topical cream",
        "strength": "1%"
      },
      {
        "form": "vaginal cream",
        "strength": "1%"
      },
      {
        "form": "vaginal cream",
        "strength": "2%"
      },
      {
        "form": "vaginal tablet",
        "strength": "100 mg"
      },
      {
        "form": "vaginal tablet",
        "strength": "500 mg"
      }
    ],
    "evidenceUrls": [
      "https://www.medicines.org.uk/emc/product/102509/smpc",
      "https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=7ca79361-6608-4eda-ba5b-16c28eb6c019&type=display",
      "https://www.medicines.org.uk/emc/medicine/4019/spc",
      "https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=56c6754f-8e41-4b71-9b23-c885b24beee9&type=display",
      "https://pillix.ir/medicine/med-us8t"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/antiInfectiveDrugs.ts",
    "reviewBasis": "Documented reference presentations; separate routes, ingredients, release and device. Browse-only; not a clinical match or complete regulatory inventory."
  },
  {
    "id": "db-esomeprazole-40",
    "genericName": "Esomeprazole",
    "strength": "40 mg",
    "observedForm": "کپسول / قرص انتریک‌کوتد",
    "forms": [
      "delayed release capsule",
      "enteric coated tablet"
    ],
    "evidenceUrls": [
      "https://www.medicines.org.uk/emc/medicine/24696/spc",
      "https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=adaf210b-9a04-42f0-8887-2e1252efd1e2&type=display"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/endocrineGiDrugs.ts",
    "reviewBasis": "Documented reference presentations; separate routes, ingredients, release and device. Browse-only; not a clinical match or complete regulatory inventory."
  },
  {
    "id": "db-artificial-tears",
    "genericName": "Artificial Tears (Hypromellose / Carboxymethylcellulose)",
    "strength": "0.3% - 0.5%",
    "observedForm": "قطره چشمی (بطری یا تک‌دوز بدون نگهدارنده)",
    "forms": [
      "ophthalmic drops",
      "single dose ophthalmic drops"
    ],
    "presentations": [
      {
        "form": "ophthalmic drops",
        "strength": "0.3%",
        "ingredient": "Hypromellose"
      },
      {
        "form": "single dose ophthalmic drops",
        "strength": "0.5%",
        "ingredient": "Carboxymethylcellulose sodium"
      }
    ],
    "evidenceUrls": [
      "https://www.medicines.org.uk/emc/product/3537/pil",
      "https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=9f57f9b5-e974-0365-e053-2a95a90adbbd&type=display"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/respUroDermDrugs.ts",
    "reviewBasis": "Documented reference presentations; separate routes, ingredients, release and device. Browse-only; not a clinical match or complete regulatory inventory."
  },
  {
    "id": "db-insulin-regular",
    "genericName": "Insulin Regular",
    "strength": "100 IU/mL",
    "observedForm": "ویال یا قلم تزریقی (محلول شفاف)",
    "forms": [
      "intravenous or subcutaneous solution in vial",
      "subcutaneous solution in prefilled pen"
    ],
    "evidenceUrls": [
      "https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=aee7f1f3-612c-4027-8ce9-4fd1f41eed71"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/essentialExpansionA.ts",
    "reviewBasis": "Documented reference presentations; separate routes, ingredients, release and device. Browse-only; not a clinical match or complete regulatory inventory."
  },
  {
    "id": "db-morphine-10",
    "genericName": "Morphine Sulfate",
    "strength": "10 mg",
    "observedForm": "قرص / آمپول",
    "forms": [
      "tablet",
      "extended release tablet"
    ],
    "evidenceUrls": [
      "https://medicalguidelines.msf.org/sites/default/files/pdf/guideline-339-en.pdf",
      "https://www.medicines.org.uk/emc/product/7666/smpc"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/essentialExpansionB.ts",
    "reviewBasis": "Documented reference presentations; separate routes, ingredients, release and device. Browse-only; not a clinical match or complete regulatory inventory."
  },
  {
    "id": "db-vitamin-b12-1000",
    "genericName": "Vitamin B12 (Cyanocobalamin)",
    "strength": "1000 mcg",
    "observedForm": "آمپول عضلانی / قرص زیرزبانی و خوراکی",
    "forms": [
      "tablet",
      "sublingual tablet"
    ],
    "evidenceUrls": [
      "https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=271fc413-47c9-4901-9102-ab5ae042262e",
      "https://pilula.co.il/en/Vitamin-B12-1000-mcg-100-Sublingual-Lozenges-Altman"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/essentialExpansionB.ts",
    "reviewBasis": "Documented reference presentations; separate routes, ingredients, release and device. Browse-only; not a clinical match or complete regulatory inventory."
  },
  {
    "id": "db-lidocaine-2",
    "genericName": "Lidocaine",
    "strength": "2%",
    "observedForm": "آمپول / ویال / ژل موضعی",
    "forms": [
      "local or regional anesthetic injection solution",
      "topical gel"
    ],
    "evidenceUrls": [
      "https://www.dailymed.nlm.nih.gov/dailymed/getFile.cfm?setid=3b2dd84e-cee8-4e58-d494-395a65a353a0&type=pdf",
      "https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=95351883-ec37-f94a-e053-2995a90aa36a"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/iranMarketExpansionC.ts",
    "reviewBasis": "Documented reference presentations; separate routes, ingredients, release and device. Browse-only; not a clinical match or complete regulatory inventory."
  },
  {
    "id": "db-budesonide-inhaler",
    "genericName": "Budesonide",
    "strength": "200 mcg/dose",
    "observedForm": "اسپری استنشاقی / اسپری بینی",
    "forms": [
      "metered dose inhaler",
      "dry powder inhaler"
    ],
    "evidenceUrls": [
      "https://medikamente.basg.gv.at/documents/1-25785__DOTC_GEBR_INFO.pdf",
      "https://www.medicines.org.uk/emc/product/242/smpc"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/iranMarketExpansionD.ts",
    "reviewBasis": "Documented reference presentations; separate routes, ingredients, release and device. Browse-only; not a clinical match or complete regulatory inventory."
  },
  {
    "id": "db-normal-saline-09",
    "genericName": "Sodium Chloride",
    "strength": "0.9%",
    "observedForm": "محلول تزریقی / انفوزیون وریدی",
    "forms": [
      "parenteral diluent solution",
      "intravenous infusion solution"
    ],
    "evidenceUrls": [
      "https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=97007188-43fe-416c-a87b-6ccc4d9ae2ec&type=display",
      "https://www.daroosazi.com/drugs/sodium-chloride-inf/"
    ],
    "strictReference": false,
    "evidencePath": "src/data/formulary/iranMarketExpansionD.ts",
    "reviewBasis": "Documented reference presentations; separate routes, ingredients, release and device. Browse-only; not a clinical match or complete regulatory inventory."
  }
];
const index=new Map(MONOGRAPH_VARIANT_EVIDENCE.map(e=>[e.id,e]));
export function monographVariantEvidence(row:FormularyDrugRecord):MonographVariantEvidence|undefined {
  const e=index.get(row.id);
  if(!e || row.genericName!==e.genericName || row.strength!==e.strength || row.dosageForm!==e.observedForm) return undefined;
  if(classifyDosageForm(effectiveMonographForm(row)).kind==='exact' || e.forms.length<2 ||
     new Set(e.forms).size!==e.forms.length || !e.forms.every(f=>classifyDosageForm(f).kind==='exact')) return undefined;
  if(e.presentations && (e.strictReference || e.presentations.length<2 ||
    !e.presentations.every(p=>p.strength.trim() && e.forms.includes(p.form)) ||
    !e.forms.every(f=>e.presentations!.some(p=>p.form===f)))) return undefined;
  return e;
}
export function monographPresentationMatches(row:FormularyDrugRecord,form:string):boolean {
  if(monographFormEvidence(row)?.strictReference===false) return false;
  if(equivalentDosageForm(effectiveMonographForm(row),form)) return true;
  const evidence=monographVariantEvidence(row);
  return !!evidence?.strictReference && evidence.forms.some(f=>equivalentDosageForm(f,form));
}
