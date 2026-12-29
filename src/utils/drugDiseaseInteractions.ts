import type { DrugDiseaseInteraction, MedicationItem, PatientCondition } from '../types/pharmacy';
import { normalizeDrugName, medicationIdentity, medicationMatchesKeywords } from './pharmacyLogic';

export interface PatientConditionOption {
  value: PatientCondition;
  labelFa: string;
  labelEn: string;
}

export const PATIENT_CONDITION_OPTIONS: PatientConditionOption[] = [
  { value: 'chronic-kidney-disease', labelFa: 'بیماری مزمن کلیه', labelEn: 'Chronic kidney disease' },
  { value: 'advanced-kidney-disease', labelFa: 'نارسایی پیشرفته کلیه (eGFR کمتر از ۳۰ یا دیالیز)', labelEn: 'Advanced kidney disease (eGFR below 30 or dialysis)' },
  { value: 'hepatic-disease', labelFa: 'بیماری کبدی', labelEn: 'Liver disease' },
  { value: 'active-peptic-ulcer', labelFa: 'زخم فعال گوارشی', labelEn: 'Active peptic ulcer' },
  { value: 'active-gi-bleeding', labelFa: 'خونریزی فعال گوارشی', labelEn: 'Active GI bleeding' },
  { value: 'asthma', labelFa: 'آسم', labelEn: 'Asthma' },
  { value: 'uncontrolled-hypertension', labelFa: 'فشار خون کنترل‌نشده', labelEn: 'Uncontrolled hypertension' },
  { value: 'heart-failure', labelFa: 'نارسایی قلبی', labelEn: 'Heart failure' },
];

interface DrugDiseaseRule {
  id: string;
  condition: PatientCondition;
  medicationTerms: string[];
  severity: DrugDiseaseInteraction['severity'];
  actionLevel: DrugDiseaseInteraction['actionLevel'];
  mechanism: string;
  clinicalEffect: string;
  management: string;
  sourceRef: string;
  systemicOnly?: boolean;
}

const SYSTEMIC_NSAIDS = [
  'ibuprofen', 'ایبوپروفن', 'naproxen', 'ناپروکسن', 'diclofenac', 'دیکلوفناک',
  'mefenamic acid', 'مفنامیک', 'celecoxib', 'سلکوکسیب', 'indomethacin', 'ایندومتاسین',
  'meloxicam', 'ملوکسیکام', 'piroxicam', 'پیروکسیکام', 'ketorolac', 'کتورولاک', 'کتوورولاک',
];
const GI_BLEEDING_RISK_TERMS = [...SYSTEMIC_NSAIDS, 'aspirin', 'asa', 'acetylsalicylic acid', 'acetyl salicylic acid', 'آسپرین', 'آسپیرین'];
const ANTICOAGULANT_TERMS = [
  'warfarin', 'وارفارین', 'apixaban', 'آپیکسابان', 'rivaroxaban', 'ریواروکسابان',
  'dabigatran', 'دابیگاتران', 'edoxaban', 'ادوکسابان', 'enoxaparin', 'انوگزاپارین',
];

/**
 * Conservative disease-specific checks. These rules raise review prompts and
 * never infer disease severity, lab values, or a patient-specific dose.
 */
export const LEGACY_GI = 'active-gi-ulcer-or-bleeding';
export const GI_REVIEW_FA = 'در سابقهٔ قبلی زخم یا خونریزی گوارشی به‌صورت مشترک ثبت شده است. وضعیت فعلی را بررسی و گزینه‌های مربوط را انتخاب کنید. خونریزی فعال نیازمند ارزیابی فوری پزشکی است.';

const legacyGI: PatientConditionOption = {
  value: LEGACY_GI, labelFa: 'زخم یا خونریزی گوارشی (نیازمند تأیید)', labelEn: 'GI ulcer or bleeding (needs confirmation)',
};

export function restoreConditions(raw: unknown): PatientCondition[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((value): value is PatientCondition =>
    value === LEGACY_GI || PATIENT_CONDITION_OPTIONS.some(option => option.value === value)
  ))];
}

export const DRUG_DISEASE_RULES: DrugDiseaseRule[] = [
  {
    id: 'legacy-gi-bleeding-review', condition: LEGACY_GI,
    medicationTerms: ANTICOAGULANT_TERMS,
    severity: 'major', actionLevel: 'monitor',
    mechanism: 'در صورت وجود خونریزی، درمان ضدانعقادی می‌تواند کنترل آن را دشوار کند.',
    clinicalEffect: 'وضعیت خونریزی مشخص نیست. پیش از تصمیم‌گیری فوراً بررسی شود.',
    management: 'در صورت خونریزی فعال ارزیابی فوری پزشکی ضروری است. داروی تجویزی را خودسرانه تغییر ندهید.',
    sourceRef: 'ref-fda-labels-anticoag',
  },
  {
    id: 'legacy-gi-nsaid-review', condition: LEGACY_GI, medicationTerms: GI_BLEEDING_RISK_TERMS,
    severity: 'major', actionLevel: 'monitor', systemicOnly: true,
    mechanism: 'آسپرین و سایر NSAIDها می‌توانند خطر خونریزی گوارشی را افزایش دهند.',
    clinicalEffect: 'وجود زخم یا خونریزی فعال باید تأیید شود.',
    management: 'پیش از مصرف با درمانگر بررسی شود. داروی تجویزی را خودسرانه تغییر ندهید.',
    sourceRef: 'ref-fda-labels-gi-pain',
  },

  {
    id: 'condition-ckd-systemic-nsaid', condition: 'chronic-kidney-disease', medicationTerms: SYSTEMIC_NSAIDS,
    severity: 'moderate', actionLevel: 'monitor', systemicOnly: true,
    mechanism: 'NSAIDها می‌توانند جریان خون کلیه را کاهش دهند و عملکرد کلیوی را بدتر کنند.',
    clinicalEffect: 'احتمال افت بیشتر عملکرد کلیه، احتباس مایع و افزایش فشار خون؛ ریسک به دوز، مدت مصرف و مرحله بیماری وابسته است.',
    management: 'از مصرف خودسرانه NSAID سیستمیک پرهیز شود؛ eGFR، مدت مصرف و گزینه جایگزین با پزشک/داروساز بررسی شود.',
    sourceRef: 'ref-fda-labels-gi-pain',
  },
  {
    id: 'condition-advanced-ckd-systemic-nsaid', condition: 'advanced-kidney-disease', medicationTerms: SYSTEMIC_NSAIDS,
    severity: 'major', actionLevel: 'avoid', systemicOnly: true,
    mechanism: 'در نارسایی پیشرفته کلیه، مهار پروستاگلاندین توسط NSAID می‌تواند پرفیوژن کلیه را بیشتر کاهش دهد.',
    clinicalEffect: 'افزایش خطر افت عملکرد کلیه و عوارض احتباس مایع؛ این هشدار برای eGFR کمتر از ۳۰ یا دیالیز تعریف شده است.',
    management: 'از NSAID سیستمیک پرهیز شود مگر با تصمیم درمانگر؛ گزینه ضددرد و مرحله دقیق کلیه بازبینی شود.',
    sourceRef: 'ref-fda-labels-gi-pain',
  },
  {
    id: 'condition-ckd-metformin', condition: 'chronic-kidney-disease', medicationTerms: ['metformin', 'متفورمین'],
    severity: 'moderate', actionLevel: 'adjust',
    mechanism: 'کاهش دفع کلیوی متفورمین می‌تواند مواجهه دارویی را افزایش دهد.',
    clinicalEffect: 'در اختلال شدید کلیه خطر اسیدوز لاکتیک بیشتر می‌شود؛ تشخیص CKD به‌تنهایی مرحله یا eGFR را مشخص نمی‌کند.',
    management: 'eGFR و برچسب فرآورده بررسی شود؛ شروع یا ادامه درمان در eGFR پایین نیازمند تصمیم پزشک است.',
    sourceRef: 'dailymed2026-metformin-er',
  },
  {
    id: 'condition-advanced-ckd-metformin', condition: 'advanced-kidney-disease', medicationTerms: ['metformin', 'متفورمین'],
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'در eGFR کمتر از ۳۰ mL/min/1.73m²، کاهش دفع کلیوی می‌تواند تجمع متفورمین را افزایش دهد.',
    clinicalEffect: 'برچسب متفورمین در eGFR کمتر از ۳۰ شروع یا ادامه مصرف را منع می‌کند.',
    management: 'عملکرد کلیه و برچسب فرآورده تأیید شود؛ ادامه یا شروع درمان در این محدوده انجام نشود و با پزشک درباره گزینه جایگزین هماهنگ شود.',
    sourceRef: 'dailymed2026-metformin-er',
  },
  {
    id: 'condition-liver-metformin', condition: 'hepatic-disease', medicationTerms: ['metformin', 'متفورمین'],
    severity: 'moderate', actionLevel: 'monitor',
    mechanism: 'بیماری مهم کبدی می‌تواند پاکسازی لاکتات را مختل کند.',
    clinicalEffect: 'در اختلال شدید کبدی، خطر اسیدوز لاکتیک مرتبط با متفورمین افزایش می‌یابد.',
    management: 'شدت بیماری کبدی و سایر عوامل خطر با پزشک بررسی شود؛ این هشدار به‌تنهایی تشخیص منع مصرف قطعی نیست.',
    sourceRef: 'dailymed2026-metformin-er',
  },
  {
    id: 'condition-active-gi-ulcer-systemic-nsaid', condition: 'active-peptic-ulcer', medicationTerms: GI_BLEEDING_RISK_TERMS,
    severity: 'major', actionLevel: 'avoid', systemicOnly: true,
    mechanism: 'مهار پروستاگلاندین‌های محافظ مخاط و اثر بر عملکرد پلاکتی توسط NSAIDها.',
    clinicalEffect: 'افزایش خطر تشدید زخم و خونریزی گوارشی فعال.',
    management: 'NSAID سیستمیک تا ارزیابی پزشک مصرف نشود؛ در صورت خونریزی فعال ارزیابی فوری پزشکی لازم است.',
    sourceRef: 'ref-fda-labels-gi-pain',
  },
  {
    id: 'condition-active-gi-bleeding-systemic-nsaid', condition: 'active-gi-bleeding', medicationTerms: GI_BLEEDING_RISK_TERMS,
    severity: 'major', actionLevel: 'avoid', systemicOnly: true,
    mechanism: 'NSAIDها و آسپرین می‌توانند خونریزی را تشدید کنند؛ NSAIDها همچنین مخاط گوارش را آسیب‌پذیر می‌کنند.',
    clinicalEffect: 'خطر ادامه یا تشدید خونریزی فعال گوارشی.',
    management: 'خونریزی فعال نیازمند ارزیابی فوری پزشکی است؛ داروهای ضدپلاکت یا ضدانعقاد تجویزی را بدون دستور درمانگر خودسرانه قطع یا تغییر ندهید.',
    sourceRef: 'ref-fda-labels-gi-pain',
  },
  {
    id: 'condition-active-gi-bleeding-anticoagulant', condition: 'active-gi-bleeding', medicationTerms: ANTICOAGULANT_TERMS,
    severity: 'major', actionLevel: 'avoid',
    mechanism: 'اثر ضدانعقادی وارفارین، DOACها یا انوکساپارین می‌تواند کنترل خونریزی فعال را دشوار کند.',
    clinicalEffect: 'خونریزی فعال در مصرف‌کننده ضدانعقاد می‌تواند تهدیدکننده حیات باشد و نیازمند ارزیابی فوری است.',
    management: 'ارزیابی فوری پزشکی لازم است؛ دوز ضدانعقاد را بدون دستور تیم درمان قطع یا تغییر ندهید.',
    sourceRef: 'ref-fda-labels-anticoag',
  },
  {
    id: 'condition-asthma-nonselective-beta-blocker', condition: 'asthma',
    medicationTerms: ['propranolol', 'پروپرانولول', 'nadolol', 'نادولول', 'timolol', 'تیمولول'],
    severity: 'moderate', actionLevel: 'avoid',
    mechanism: 'مهار گیرنده‌های بتا می‌تواند باعث تنگی برونش شود و پاسخ به آگونیست بتا-۲ را کاهش دهد.',
    clinicalEffect: 'احتمال تشدید خس‌خس یا برونکواسپاسم؛ خطر با نوع دارو و شدت آسم متفاوت است.',
    management: 'انتخاب بتابلوکر و پایش تنفسی با پزشک بررسی شود؛ قطره چشمی تیمولول نیز می‌تواند جذب سیستمیک داشته باشد.',
    sourceRef: 'ref-gina-asthma',
  },
  {
    id: 'condition-uncontrolled-htn-decongestant', condition: 'uncontrolled-hypertension',
    medicationTerms: ['pseudoephedrine', 'پسودوافدرین', 'phenylephrine', 'فنیل‌افرین', 'فنیل افرین'],
    severity: 'moderate', actionLevel: 'avoid', systemicOnly: true,
    mechanism: 'اثر سمپاتومیمتیک ضداحتقان‌ها می‌تواند مقاومت عروقی را افزایش دهد.',
    clinicalEffect: 'احتمال افزایش فشار خون یا تپش قلب، به‌ویژه در مصرف سیستمیک و فشار خون کنترل‌نشده.',
    management: 'پیش از مصرف ضداحتقان سیستمیک فشار خون و گزینه‌های موضعی/غیردارویی با پزشک یا داروساز بررسی شود.',
    sourceRef: 'ref-fda-labels-cardio',
  },
  {
    id: 'condition-heart-failure-systemic-nsaid', condition: 'heart-failure', medicationTerms: SYSTEMIC_NSAIDS,
    severity: 'moderate', actionLevel: 'avoid', systemicOnly: true,
    mechanism: 'NSAIDها می‌توانند احتباس سدیم و آب ایجاد کنند و پاسخ به دیورتیک را کاهش دهند.',
    clinicalEffect: 'احتمال بدترشدن احتقان و نارسایی قلبی؛ شدت خطر با وضعیت بیمار و مدت مصرف تغییر می‌کند.',
    management: 'از مصرف خودسرانه NSAID سیستمیک پرهیز شود؛ علائم احتقان و برنامه دارویی با تیم درمان بررسی شود.',
    sourceRef: 'ref-fda-labels-cardio',
  },
];

function medicationLabel(medication: MedicationItem): string {
  return medication.persianName && medication.genericName
    ? `${medication.persianName} (${medication.genericName})`
    : medication.genericName || medication.persianName || medication.brandName || '';
}

function diseaseRuleRoute(medication: MedicationItem): 'local' | 'systemic' | 'review' {
  const form = normalizeDrugName(medication.dosageForm || '').replace(/،/g, ' ');
  // Soft gels are capsules, not topical gels. Keep conflicting routes for review.
  const dosage = form.replace(/\bsoft ?gels?\b/g, 'capsule').replace(/سافت ?ژل/g, 'کپسول');
  const local = /(?:^|\s)(?:کرم|پماد|ژل|چشمی|لوسیون|شامپو|cream|ointment|gel|eye ?drops?|ophthalmic|lotion|shampoo)(?:\s|$)/.test(dosage);
  const systemic = /(?:^|\s)(?:خوراکی|قرص|کپسول|شربت|oral|tablets?|capsules?|syrup|تزریقی|آمپول|تزریق|injection|infusion|subcutaneous|intravenous|intramuscular|iv|im)(?:\s|$)/.test(dosage);
  if (local === systemic) return 'review';
  return local ? 'local' : 'systemic';
}

export function evaluateDrugDiseaseInteractions(
  medications: MedicationItem[],
  conditions: PatientCondition[]
): DrugDiseaseInteraction[] {
  if (medications.length === 0 || conditions.length === 0) return [];
  const selectedConditions = new Set(conditions);
  const results: DrugDiseaseInteraction[] = [];
  const seen = new Map<string, DrugDiseaseInteraction>();

  for (const rule of DRUG_DISEASE_RULES) {
    if (!selectedConditions.has(rule.condition)) continue;
    if (rule.condition === 'chronic-kidney-disease' && selectedConditions.has('advanced-kidney-disease')) continue;
    if (rule.condition === LEGACY_GI && (selectedConditions.has('active-gi-bleeding') ||
      (rule.systemicOnly && selectedConditions.has('active-peptic-ulcer')))) continue;
    const conditionOption = rule.condition === LEGACY_GI ? legacyGI : PATIENT_CONDITION_OPTIONS.find((option) => option.value === rule.condition)!;
    for (const medication of medications) {
      const route = rule.systemicOnly ? diseaseRuleRoute(medication) : undefined;
      if (route === 'local') continue;
      if (!medicationMatchesKeywords(medication, rule.medicationTerms)) continue;
      const medicationKey = medicationIdentity(medication);
      const resultKey = `${rule.id}:${medicationKey}`;
      const existing = seen.get(resultKey);
      if (existing) {
        if (route === 'review') existing.formulationReviewRequired = true;
        continue;
      }
      const finding: DrugDiseaseInteraction = {
        id: `${rule.id}-${medicationKey}`,
        medication: medicationLabel(medication),
        condition: rule.condition,
        conditionLabelFa: conditionOption.labelFa,
        conditionLabelEn: conditionOption.labelEn,
        severity: rule.severity,
        actionLevel: rule.actionLevel,
        mechanism: rule.mechanism,
        clinicalEffect: rule.clinicalEffect,
        management: rule.management,
        sourceRef: rule.sourceRef,
        formulationReviewRequired: route === 'review',
      };
      seen.set(resultKey, finding);
      results.push(finding);
    }
  }

  return results;
}
