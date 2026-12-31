import type { DrugDiseaseInteraction, MedicationItem, PatientCondition } from '../types/pharmacy';
import { normalizeDrugName, medicationIdentity, medicationMatchesKeywords } from './pharmacyLogic';

export interface PatientConditionOption {
  value: PatientCondition;
  labelFa: string;
  labelEn: string;
}

export const PEDIATRIC_OPTIONS: PatientConditionOption[] = [
  { value: 'under-six-months', labelFa: 'کمتر از ۶ ماه', labelEn: 'Under 6 months' },
  { value: 'under-two', labelFa: 'کمتر از ۲ سال (سن را تأیید کنید)', labelEn: 'Under 2 years (confirm age)' },
  { value: 'six-to-23-months', labelFa: '۶ تا ۲۳ ماه', labelEn: '6–23 months' },
  { value: 'two-to-five', labelFa: '۲ تا ۵ سال', labelEn: 'Ages 2–5' },
  { value: 'two-to-eleven', labelFa: '۲ تا ۱۱ سال (سن را تأیید کنید)', labelEn: 'Ages 2–11 (confirm age)' },
  { value: 'six-to-eleven', labelFa: '۶ تا ۱۱ سال', labelEn: 'Ages 6–11' },
  { value: 'teen-post-tonsil', labelFa: '۱۲ تا ۱۷ سال، برای درد پس از جراحی لوزه یا لوزه سوم', labelEn: 'Ages 12–17, pain after tonsillectomy or adenoidectomy' },
  { value: 'teen-general', labelFa: '۱۲ تا ۱۷ سال، سایر موارد', labelEn: 'Ages 12–17, other indications' },
];

export const AGE_OPTIONS: PatientConditionOption[] = [
  ...PEDIATRIC_OPTIONS,
  { value: 'older-adult', labelFa: 'سالمند ۶۵ سال و بالاتر', labelEn: 'Older adult (65+)' },
];

const isAge = (value: PatientCondition) => AGE_OPTIONS.some(option => option.value === value);

export const DIET_OPTIONS: PatientConditionOption[] = [
  { value: 'grapefruit', labelFa: 'گریپ‌فروت یا آب آن', labelEn: 'Grapefruit or its juice' },
  { value: 'high-tyramine', labelFa: 'مصرف زیاد خوراکی‌های پر‌تیرامین مانند پنیر کهنه', labelEn: 'Large amounts of tyramine-rich foods such as aged cheese' },
  { value: 'st-johns-wort', labelFa: 'گل راعی (علف چای، هایپریکوم)', labelEn: 'St John’s wort (Hypericum)' },
];

export const PATIENT_CONDITION_OPTIONS: PatientConditionOption[] = [
  { value: 'breastfeeding', labelFa: 'شیردهی', labelEn: 'Breastfeeding' },
  { value: 'pregnancy', labelFa: 'بارداری فعلی', labelEn: 'Current pregnancy' },
  { value: 'epilepsy', labelFa: 'صرع', labelEn: 'Epilepsy' },
  { value: 'eating-disorder-history', labelFa: 'سابقه یا تشخیص فعلی پرخوری عصبی یا بی‌اشتهایی عصبی', labelEn: 'Current or prior bulimia or anorexia nervosa' },
  { value: 'hyperkalemia', labelFa: 'پتاسیم خون بالا (فعلی)', labelEn: 'Current hyperkalemia' },
  { value: 'addison', labelFa: 'بیماری آدیسون', labelEn: 'Addison’s disease' },
  { value: 'ischemic-cad', labelFa: 'بیماری ایسکمیک کرونر یا سابقه سکته قلبی', labelEn: 'Ischemic coronary disease or prior MI' },
  { value: 'stroke-tia', labelFa: 'سابقه سکته مغزی یا حمله ایسکمیک گذرا', labelEn: 'Prior stroke or TIA' },
  { value: 'peripheral-vascular', labelFa: 'بیماری عروق محیطی', labelEn: 'Peripheral vascular disease' },
  { value: 'pheochromocytoma', labelFa: 'فئوکروموسیتوم', labelEn: 'Pheochromocytoma' },
  { value: 'gi-obstruction', labelFa: 'انسداد مکانیکی یا سوراخ‌شدگی دستگاه گوارش', labelEn: 'Mechanical GI obstruction or perforation' },
  { value: 'chronic-kidney-disease', labelFa: 'بیماری مزمن کلیه', labelEn: 'Chronic kidney disease' },
  { value: 'egfr-30-to-under-45', labelFa: 'eGFR از ۳۰ تا کمتر از ۴۵ (mL/min/1.73m²)', labelEn: 'eGFR 30 to <45 mL/min/1.73m²' },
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
  sourceUrl?: string;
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

const screeningOptions = [...PATIENT_CONDITION_OPTIONS, ...DIET_OPTIONS, ...AGE_OPTIONS];

export function togglePatientCondition(current: PatientCondition[], value: PatientCondition): PatientCondition[] {
  if (current.includes(value)) return current.filter(c => c !== value);
  if (isAge(value)) return [...current.filter(c => !isAge(c)), value];
  const opposite = value === 'advanced-kidney-disease' ? 'egfr-30-to-under-45'
    : value === 'egfr-30-to-under-45' ? 'advanced-kidney-disease' : undefined;
  return [...current.filter(c => c !== opposite), value];
}

export function restoreConditions(raw: unknown): PatientCondition[] {
  if (!Array.isArray(raw)) return [];
  const restored = [...new Set(raw.filter((value): value is PatientCondition =>
    value === LEGACY_GI || screeningOptions.some(option => option.value === value)
  ))];
  // Prefer the youngest reported band if an imported history conflicts.
  const youngest = AGE_OPTIONS.find(option => restored.includes(option.value));
  return restored.filter(c => (!isAge(c) || c === youngest?.value) &&
    !(c === 'egfr-30-to-under-45' && restored.includes('advanced-kidney-disease')));
}

const BUPROPION = {
  medicationTerms: ['bupropion', 'بوپروپیون', 'بوپروپیون هیدروکلراید', 'wellbutrin', 'ولبوترین'],
  sourceRef: 'DailyMed · WELLBUTRIN XL §4',
  sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a435da9d-f6e8-4ddc-897d-8cd2bf777b21',
};
const SPIRONOLACTONE = {
  medicationTerms: ['spironolactone', 'اسپیرونولاکتون', 'آلداکتون', 'aldactone'],
  sourceRef: 'DailyMed · ALDACTONE §4',
  sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=0fed2822-3a03-4b64-9857-c682fcd462bc',
};
const SUMATRIPTAN = {
  medicationTerms: ['sumatriptan', 'سوماتریپتان', 'سوماتریپتان سوکسینات', 'imitrex', 'ایمیترکس'],
  sourceRef: 'DailyMed · IMITREX §4',
  sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=584abe73-8290-4484-ff8e-5890831c095e',
};
const METOCLOPRAMIDE = {
  medicationTerms: ['metoclopramide', 'متوکلوپرامید', 'متوکلپرامید', 'reglan', 'پلازیل'],
  sourceRef: 'DailyMed · REGLAN §4',
  sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=de55c133-eb08-4a35-91a2-5dc093027397',
};

// Each interval is taken from section 8.2 of the linked oral product label.
// An omitted interval does not establish when nursing can safely resume.
const lactationLabels = [
  { terms: ['isotretinoin', 'absorica', 'ایزوترتینوئین', 'ایزوترتینویین', 'راکوتان', 'roaccutane', 'accutane'], label: 'ABSORICA', setId: '3ef0cff8-19c1-4441-b780-fca6c7ee1615', interval: 'حداقل ۸ روز' },
  { terms: ['leflunomide', 'arava', 'لفلونوماید', 'لفلونومید', 'آراوا'], label: 'ARAVA', setId: '320f63f2-fac3-4aee-aff8-85724e00ef52' },
  { terms: ['losartan', 'cozaar', 'لوزارتان', 'لوسارتان'], label: 'COZAAR', setId: '9949448f-c3b9-44ee-94ed-c1aca8c90f39' },
  { terms: ['valsartan', 'diovan', 'والزارتان', 'والسارتان', 'entresto', 'exforge'], label: 'DIOVAN', setId: '5ddba454-f3e6-43c2-a7a6-58365d297213' },
  { terms: ['irbesartan', 'avapro', 'ایربسارتان', 'اربسارتان'], label: 'AVAPRO', setId: '7885b2a8-be4e-48ab-8113-4e6ab791eb98' },
  { terms: ['candesartan', 'atacand', 'کاندسارتان', 'کندسارتان'], label: 'ATACAND', setId: '94a59260-d2b6-464a-b5b9-bbc599e57e10' },
  { terms: ['atorvastatin', 'lipitor', 'آتورواستاتین'], label: 'LIPITOR', setId: 'a60cc18b-0631-4cf0-b021-9f52224ece65' },
  { terms: ['codeine', 'کدئین', 'کدیین'], label: 'CODEINE', setId: '62a8b12a-e078-daa1-e063-6294a90a3a28' },
  { terms: ['tramadol', 'ترامادول'], label: 'TRAMADOL', setId: 'aea56ff9-94ac-47a8-8f15-8790d538973b' },
  { terms: ['capecitabine', 'xeloda', 'کپسیتابین', 'کاپسیتابین'], label: 'XELODA', setId: 'e702d84d-7162-4751-bf37-d724cc7e45a5', interval: '۱ هفته' },
  { terms: ['letrozole', 'femara', 'لتروزول'], label: 'FEMARA', setId: '82b77d74-085f-45ac-a7dd-1f5c038bf406', interval: 'حداقل ۳ هفته' },
  { terms: ['imatinib', 'gleevec', 'ایماتینیب'], label: 'GLEEVEC', setId: '211ef2da-2868-4a77-8055-1cb2cd78e24b', interval: '۱ ماه' },
  { terms: ['palbociclib', 'ibrance', 'پالبوسیکلیب'], label: 'IBRANCE', setId: '89a142d5-7e61-48bf-9e77-e2cd124c4792', interval: '۳ هفته' },
];

const lactationRules = lactationLabels.map<DrugDiseaseRule>(({ terms, label, setId, interval }) => {
  const opioid = label === 'CODEINE' || label === 'TRAMADOL';
  const individualized = label === 'COZAAR';
  return {
    id: 'breastfeeding-' + terms[0], condition: 'breastfeeding', medicationTerms: terms,
    severity: 'major', actionLevel: individualized ? 'monitor' : 'avoid',
    mechanism: 'احتمال مواجهه شیرخوار با دارو یا متابولیت آن از طریق شیر مادر',
    clinicalEffect: opioid ? 'خطر خواب‌آلودگی شدید و کاهش تنفس شیرخوار.' : 'احتمال بروز عوارض در شیرخوار.',
    management: individualized
      ? 'پزشک باید با توجه به نیاز مادر به لوزارتان، درباره تغییر درمان یا قطع شیردهی تصمیم بگیرد.'
      : 'طبق برچسب دارو، شیردهی در طول درمان' + (interval ? ' و تا ' + interval + ' پس از آخرین دوز' : '') +
        ' توصیه نمی‌شود. برای تغذیه جایگزین و زمان شروع مجدد شیردهی با پزشک هماهنگ کنید.' +
        (opioid ? ' در صورت تنفس کند یا دشواری در بیدار کردن شیرخوار فوراً با اورژانس تماس بگیرید.' : ''),
    sourceRef: 'DailyMed · ' + label + ' §8.2',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=' + setId,
  };
});

const sitagliptinRenal = {
  medicationTerms: ['sitagliptin', 'سیتاگلیپتین', 'سیتا گلیپتین', 'januvia', 'جانوویا'],
  mechanism: 'کاهش دفع کلیوی سیتاگلیپتین',
  clinicalEffect: 'با کاهش عملکرد کلیه، مواجهه با سیتاگلیپتین افزایش می‌یابد.',
  sourceRef: 'DailyMed · JANUVIA §2.2',
  sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f85a48d0-0407-4c50-b0fa-7673a160bf01',
};

const pediatricOpioids = [
  { label: 'Codeine sulfate', terms: ['codeine', 'کدئین', 'کدیین'], setId: '62a8b12a-e078-daa1-e063-6294a90a3a28' },
  { label: 'Tramadol', terms: ['tramadol', 'ترامادول', 'ultram'], setId: 'aea56ff9-94ac-47a8-8f15-8790d538973b' },
];

const pediatricRules = PEDIATRIC_OPTIONS.filter(o => o.value !== 'teen-general').flatMap(({ value }) =>
  pediatricOpioids.map<DrugDiseaseRule>(({ label, terms, setId }) => ({
    id: 'pediatric-' + value + '-' + terms[0], condition: value, medicationTerms: terms,
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'مهار مرکز تنفس توسط اپیوئیدها',
    clinicalEffect: 'خطر کاهش تنفس و مرگ کودک.',
    management: (value === 'teen-post-tonsil'
      ? 'مصرف برای درد پس از جراحی لوزه یا لوزه سوم در افراد زیر ۱۸ سال ممنوع است.'
      : 'مصرف در کودکان زیر ۱۲ سال ممنوع است.') +
      ' برای جایگزین با پزشک تماس بگیرید. در صورت کندی تنفس یا دشواری بیدار کردن کودک فوراً با اورژانس تماس بگیرید.',
    sourceRef: 'DailyMed · ' + label + ' §4',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=' + setId,
  }))
);

const ageLabels = {
  eszopiclone: { terms: ['eszopiclone', 'اسزوپیکلون', 'ازوپیکلون', 'lunesta'], label: 'LUNESTA', setId: '3821f4b7-a3c8-4920-ba80-18aa96532c09' },
  suvorexant: { terms: ['suvorexant', 'سوورکسانت', 'سوورکسنت', 'belsomra'], label: 'BELSOMRA', setId: 'e5b72731-1acb-45b7-9c13-290ad12d3951' },
  daridorexant: { terms: ['daridorexant', 'داریدورکسانت', 'داریدورکسنت', 'quviviq'], label: 'QUVIVIQ', setId: '3a2d1503-b816-40c9-9fac-7e03c5a3bcef' },
  gabapentin: { terms: ['gabapentin', 'گاباپنتین', 'نورونتین', 'neurontin'], label: 'NEURONTIN', setId: '97935fd9-1d4a-43b6-a5d9-de994591187b' },
  pregabalin: { terms: ['pregabalin', 'پرگابالین', 'لیریکا', 'lyrica'], label: 'LYRICA', setId: 'd4734e7d-5079-455e-8ff5-8f4539c998a9' },
  duloxetine: { terms: ['duloxetine', 'دولوکستین', 'سیمبالتا', 'cymbalta'], label: 'CYMBALTA', setId: '00acd9e9-b26a-4626-949e-112ecd2f27e6' },
  zolpidem: { terms: ['zolpidem', 'زولپیدم', 'ambien'], label: 'Ambien CR', setId: '2d934da3-bd77-4470-e063-6294a90a64f5' },
  metoclopramide: { terms: METOCLOPRAMIDE.medicationTerms, label: 'Reglan', setId: 'de55c133-eb08-4a35-91a2-5dc093027397' },
  alprazolam: { terms: ['alprazolam', 'آلپرازولام', 'الپرازولام', 'xanax', 'زاناکس'], label: 'Xanax', setId: 'bb5cf72e-3a41-41a8-9a38-80f974eca33f' },
  diazepam: { terms: ['diazepam', 'دیازپام', 'valium', 'والیوم'], label: 'Valium', setId: '260e2041-2bb3-482f-850e-b5d47a7bdbe6' },
};

function ageRule(condition: PatientCondition, drug: typeof pediatricOpioids[number],
  actionLevel: DrugDiseaseRule['actionLevel'], mechanism: string, clinicalEffect: string, management: string,
  severity: DrugDiseaseRule['severity'] = 'moderate'): DrugDiseaseRule {
  return {
    id: 'age-' + condition + '-' + drug.terms[0], condition, medicationTerms: drug.terms,
    severity,
    actionLevel, mechanism, clinicalEffect, management,
    sourceRef: 'DailyMed · ' + drug.label + (condition === 'older-adult' ? ' §8.5' : ' §8.4'),
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=' + drug.setId,
  };
}

const infantBands: PatientCondition[] = ['under-six-months', 'under-two', 'six-to-23-months'];
const lomotilBands: PatientCondition[] = [...infantBands, 'two-to-five', 'two-to-eleven'];

export const DRUG_DISEASE_RULES: DrugDiseaseRule[] = [
  ...(['under-six-months', 'under-two'] as const).map<DrugDiseaseRule>(condition => ({
    id: 'dicyclomine-' + condition, condition, medicationTerms: ['dicyclomine', 'dicycloverine', 'bentyl', 'دی سیکلومین', 'دیسیکلومین'],
    severity: 'major', actionLevel: condition === 'under-two' ? 'monitor' : 'contraindicated',
    mechanism: 'اثر آنتی‌کولینرژیک', clinicalEffect: 'خطر عوارض شدید از جمله اختلال تنفس در شیرخوار.',
    management: 'سن دقیق را بررسی کنید. مصرف دی‌سیکلومین در شیرخوار زیر ۶ ماه ممنوع است.',
    sourceRef: 'DailyMed · Dicyclomine §4',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=da82cb46-7b4b-1ef5-e053-2a95a90ad10d',
  })),
  ...lomotilBands.map<DrugDiseaseRule>(condition => ({
    id: 'lomotil-' + condition, condition, medicationTerms: ['lomotil', 'لوموتیل', 'diphenoxylate', 'دیفنوکسیلات'],
    severity: 'major', actionLevel: condition === 'two-to-eleven' ? 'monitor' : 'contraindicated',
    mechanism: 'مهار سیستم عصبی مرکزی', clinicalEffect: 'خطر افت هوشیاری و سرکوب تنفس.',
    management: 'سن و ترکیب فرآورده را بررسی کنید. مصرف دیفنوکسیلات همراه آتروپین در کودکان زیر ۶ سال ممنوع است.',
    sourceRef: 'DailyMed · Lomotil contraindications',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f170584a-1072-4fd7-b1dc-6756703483b9',
  })),
  ...infantBands.map<DrugDiseaseRule>(value => ({
    id: 'pediatric-linaclotide-' + value, condition: value, medicationTerms: ['linaclotide', 'لیناکلوتاید', 'لیناکلوتید', 'linzess'],
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'افزایش ترشح مایع در روده', clinicalEffect: 'خطر کم‌آبی شدید در کودک زیر دو سال.',
    management: 'مصرف لیناکلوتاید در سن کمتر از دو سال ممنوع است. در صورت مصرف فوراً با مرکز مسمومیت تماس بگیرید.',
    sourceRef: 'DailyMed · Linzess §4',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=09beda19-56d6-4a56-afdc-9a77b70b2ef3',
  })),
  ...pediatricOpioids.map(drug => ageRule('teen-general', drug, 'monitor',
    'مهار تنفس', 'ایمنی و اثربخشی در کودکان اثبات نشده است. خطر کاهش تنفس وجود دارد.',
    'پیش از مصرف، پزشک باید عوامل خطر تنفسی را بررسی کند. برای درد پس از جراحی لوزه یا لوزه سوم مصرف ممنوع است.', 'major')),
  ageRule('older-adult', ageLabels.eszopiclone, 'adjust', 'کاهش سرعت دفع',
    'افزایش مواجهه و احتمال خواب‌آلودگی روز بعد.', 'نیاز به کاهش دوز را با پزشک بررسی کنید.'),
  ageRule('older-adult', ageLabels.suvorexant, 'monitor', 'کاهش هوشیاری',
    'احتمال خواب‌آلودگی و زمین‌خوردن.', 'خطر سقوط و مصرف سایر داروهای آرام‌بخش را بررسی کنید.'),
  ageRule('older-adult', ageLabels.daridorexant, 'monitor', 'کاهش هوشیاری',
    'احتمال خستگی و سقوط.', 'خطر زمین‌خوردن را بررسی کنید. سن به‌تنهایی نیاز به تغییر دوز ایجاد نمی‌کند.'),
  ageRule('older-adult', ageLabels.gabapentin, 'adjust', 'کاهش دفع کلیوی',
    'احتمال عدم تعادل و ورم اندام‌ها.', 'پزشک عملکرد کلیه و تناسب دوز گاباپنتین را بررسی کند.'),
  ageRule('older-adult', ageLabels.pregabalin, 'monitor', 'عوارض عصبی',
    'افزایش احتمال سرگیجه، گیجی و اختلال تعادل.', 'وضعیت تعادل، خطر سقوط و عملکرد کلیه را بررسی کنید.'),
  ageRule('older-adult', ageLabels.duloxetine, 'monitor', 'احتمال اختلال تنظیم آب و سدیم',
    'افزایش خطر کاهش سدیم خون.', 'در صورت گیجی، ضعف یا اختلال تعادل، ارزیابی پزشکی و بررسی سدیم لازم است.'),
  ...PEDIATRIC_OPTIONS.flatMap(({ value }) => [
    ageRule(value, ageLabels.eszopiclone, 'monitor', 'اثر خواب‌آور مرکزی',
      'ایمنی و اثربخشی در کودکان ثابت نشده است.', 'پیش از مصرف، علت تجویز و گزینه‌های جایگزین را با پزشک کودک بررسی کنید.'),
    ageRule(value, ageLabels.suvorexant, 'monitor', 'اثر خواب‌آور مرکزی',
      'ایمنی و اثربخشی در کودکان ثابت نشده است.', 'پیش از مصرف، علت تجویز و گزینه‌های جایگزین را با پزشک کودک بررسی کنید.'),
    ageRule(value, ageLabels.daridorexant, 'monitor', 'اثر خواب‌آور مرکزی',
      'ایمنی و اثربخشی در کودکان ثابت نشده است.', 'پیش از مصرف، علت تجویز و گزینه‌های جایگزین را با پزشک کودک بررسی کنید.'),
    ageRule(value, ageLabels.metoclopramide, 'avoid', 'مهار گیرنده دوپامین',
      'خطر اختلال حرکتی و حرکات غیرارادی، و در نوزادان خطر متهموگلوبینمی.',
      'برچسب رگلان مصرف در کودکان را توصیه نمی‌کند. جایگزین را با پزشک بررسی کنید.'),
    ageRule(value, ageLabels.zolpidem, 'avoid', 'اثر خواب‌آور مرکزی',
      'ایمنی و اثربخشی زیر ۱۸ سال اثبات نشده است.',
      'برچسب آمبین آهسته‌رهش مصرف در کودکان را توصیه نمی‌کند. فرآورده و نیاز درمانی را با پزشک بررسی کنید.'),
    ageRule(value, ageLabels.alprazolam, 'monitor', 'اثر آرام‌بخش مرکزی',
      'ایمنی و اثربخشی آلپرازولام در کودکان اثبات نشده است.',
      'مصرف را با پزشک کودک بررسی کنید. داروی مصرفی را ناگهانی قطع نکنید.'),
  ]),
  ageRule('older-adult', ageLabels.metoclopramide, 'adjust', 'کاهش دفع کلیوی',
    'احتمال حساسیت بیشتر و بروز حرکات غیرارادی دیررس.',
    'پزشک عملکرد کلیه، مدت درمان و نیاز به کاهش دوز را بررسی کند.'),
  ageRule('older-adult', ageLabels.zolpidem, 'adjust', 'حساسیت بیشتر به اثر خواب‌آور',
    'سرگیجه و اختلال تعادل می‌تواند خطر زمین‌خوردن را افزایش دهد.',
    'نوع رهش و دوز مناسب سالمند را با پزشک بررسی کنید.'),
  ageRule('older-adult', ageLabels.alprazolam, 'adjust', 'کاهش پاکسازی آلپرازولام',
    'افزایش سطح دارو و خواب‌آلودگی محتمل است.',
    'دوز شروع کمتر و افزایش تدریجی را با پزشک بررسی کنید. دارو را ناگهانی قطع نکنید.'),
  ageRule('older-adult', ageLabels.diazepam, 'monitor', 'تجمع دیازپام و متابولیت فعال در مصرف طولانی',
    'خطر خواب‌آلودگی طولانی و اختلال تعادل، به‌ویژه در اختلال کلیه.',
    'عملکرد کلیه، مدت مصرف و خطر سقوط را با پزشک مرور کنید. دارو را ناگهانی قطع نکنید.'),
  ...pediatricRules,
  ...infantBands.map<DrugDiseaseRule>(value => ({
    id: 'pediatric-promethazine-' + value, condition: value, medicationTerms: ['promethazine', 'پرومتازین', 'phenergan'],
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'مهار تنفس', clinicalEffect: 'خطر کاهش تنفس مرگ‌بار در کودک زیر دو سال.',
    management: 'مصرف پرومتازین خوراکی زیر دو سال ممنوع است. در صورت مصرف فوراً با مرکز مسمومیت یا اورژانس تماس بگیرید.',
    sourceRef: 'DailyMed · Promethazine contraindications',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d9cb1a44-d646-d9e9-e053-2995a90a24ff',
  })),
  {
    id: 'diet-grapefruit-simvastatin', condition: 'grapefruit', medicationTerms: ['simvastatin', 'سیمواستاتین', 'زوکور', 'zocor'],
    severity: 'major', actionLevel: 'avoid', systemicOnly: true,
    mechanism: 'مهار CYP3A4 روده‌ای', clinicalEffect: 'افزایش سطح سیمواستاتین و خطر آسیب شدید عضلانی.',
    management: 'هنگام مصرف سیمواستاتین از آب گریپ‌فروت پرهیز کنید.',
    sourceRef: 'DailyMed · ZOCOR',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8f55d5de-5a4f-4a39-8c84-c53976dd6af9',
  },
  {
    id: 'diet-grapefruit-tacrolimus', condition: 'grapefruit', medicationTerms: ['tacrolimus', 'تاکرولیموس', 'پروگراف', 'prograf'],
    severity: 'major', actionLevel: 'avoid', systemicOnly: true,
    mechanism: 'مهار CYP3A4 روده‌ای', clinicalEffect: 'افزایش سطح تاکرولیموس و خطر سمیت کلیوی.',
    management: 'در مصرف خوراکی از گریپ‌فروت و آب آن پرهیز کنید. در صورت مصرف هم‌زمان برای بررسی سطح دارو با تیم درمان تماس بگیرید.',
    sourceRef: 'DailyMed · PROGRAF',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=7f667de1-9dfa-4bd6-8ba0-15ee2d78873b',
  },
  {
    id: 'diet-grapefruit-lurasidone', condition: 'grapefruit', medicationTerms: ['lurasidone', 'لوراسیدون', 'لاتودا', 'latuda'],
    severity: 'moderate', actionLevel: 'avoid', systemicOnly: true,
    mechanism: 'مهار CYP3A4 روده‌ای', clinicalEffect: 'افزایش سطح لوراسیدون و احتمال عوارض.',
    management: 'حین درمان از گریپ‌فروت و آب آن پرهیز کنید.',
    sourceRef: 'DailyMed · LATUDA',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=afad3051-9df2-4c54-9684-e8262a133af8',
  },
  {
    id: 'diet-grapefruit-buspirone', condition: 'grapefruit', medicationTerms: ['buspirone', 'بوسپیرون', 'بوسپار', 'buspar'],
    severity: 'moderate', actionLevel: 'monitor', systemicOnly: true,
    mechanism: 'مهار CYP3A4 روده‌ای', clinicalEffect: 'مصرف مقدار زیاد آب گریپ‌فروت می‌تواند سطح بوسپیرون را افزایش دهد.',
    management: 'مقدار مصرف را بررسی کنید و از نوشیدن مقدار زیاد آب گریپ‌فروت بپرهیزید.',
    sourceRef: 'DailyMed · BUSPIRONE',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=160f52d2-2e08-4969-80c3-c653767652f0',
  },
  {
    id: 'diet-high-tyramine-linezolid', condition: 'high-tyramine', medicationTerms: ['linezolid', 'لینزولید', 'لاینزولید', 'zyvox'],
    severity: 'major', actionLevel: 'avoid', systemicOnly: true,
    mechanism: 'مهار مونوآمین اکسیداز و افزایش پاسخ به تیرامین', clinicalEffect: 'احتمال افزایش شدید فشار خون.',
    management: 'حین مصرف لینزولید از مقادیر زیاد غذاها و نوشیدنی‌های پر‌تیرامین پرهیز کنید.',
    sourceRef: 'DailyMed · ZYVOX',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=3e5e9975-6f36-42e4-ab46-0e75dda83592',
  },
  {
    id: 'diet-st-johns-wort-apixaban', condition: 'st-johns-wort', medicationTerms: ['apixaban', 'آپیکسابان', 'اپیکسابان', 'الیکوییس', 'eliquis'],
    severity: 'major', actionLevel: 'avoid', systemicOnly: true,
    mechanism: 'القای CYP3A4', clinicalEffect: 'کاهش اثر ضدانعقادی آپیکسابان و افزایش خطر لخته.',
    management: 'از مصرف هم‌زمان گل راعی پرهیز کنید. برای بررسی درمان با پزشک تماس بگیرید و ضدانعقاد را خودسرانه قطع نکنید.',
    sourceRef: 'DailyMed · ELIQUIS',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=7be1f4c1-bb2f-4ded-ae9a-515d2a22f93e',
  },
  {
    id: 'diet-st-johns-wort-lurasidone', condition: 'st-johns-wort', medicationTerms: ['lurasidone', 'لوراسیدون', 'لاتودا', 'latuda'],
    severity: 'major', actionLevel: 'contraindicated', systemicOnly: true,
    mechanism: 'القای CYP3A4', clinicalEffect: 'کاهش سطح و اثر لوراسیدون.',
    management: 'مصرف هم‌زمان گل راعی با لوراسیدون ممنوع است. برای بازبینی فوری درمان با پزشک یا داروساز تماس بگیرید.',
    sourceRef: 'DailyMed · LATUDA',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=afad3051-9df2-4c54-9684-e8262a133af8',
  },
  {
    id: 'renal-moderate-metformin', condition: 'egfr-30-to-under-45', medicationTerms: ['metformin', 'متفورمین'],
    severity: 'moderate', actionLevel: 'adjust',
    mechanism: 'کاهش دفع کلیوی متفورمین', clinicalEffect: 'احتمال تجمع دارو و اسیدوز لاکتیک.',
    management: 'شروع متفورمین در این بازه توصیه نمی‌شود. در مصرف قبلی، پزشک باید سود و خطر ادامه درمان را ارزیابی کند.',
    sourceRef: 'DailyMed · Metformin §2.4',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=103080cb-6381-44f6-8a31-1fc81e7c890f',
  },
  {
    ...sitagliptinRenal, id: 'renal-moderate-sitagliptin', condition: 'egfr-30-to-under-45',
    severity: 'moderate', actionLevel: 'adjust',
    management: 'دوز سیتاگلیپتین باید برای بازه ۳۰ تا کمتر از ۴۵ توسط پزشک بررسی شود. در ترکیب ثابت، برچسب همان فرآورده را بررسی کنید.',
  },
  {
    ...sitagliptinRenal, id: 'renal-advanced-sitagliptin', condition: 'advanced-kidney-disease',
    severity: 'major', actionLevel: 'adjust',
    management: 'در eGFR زیر ۳۰ یا دیالیز، تنظیم دوز سیتاگلیپتین ضروری است. در ترکیب ثابت، محدودیت سایر اجزا را نیز بررسی کنید.',
  },
  ...lactationRules,
  {
    id: 'pregnancy-irbesartan', condition: 'pregnancy', medicationTerms: ['irbesartan', 'avapro', 'ایربسارتان', 'اربسارتان'],
    severity: 'major', actionLevel: 'avoid',
    mechanism: 'مهار سامانه رنین–آنژیوتانسین جنین', clinicalEffect: 'خطر آسیب کلیه جنین، کاهش مایع آمنیوتیک و مرگ، به‌ویژه در سه‌ماهه دوم و سوم.',
    management: 'با تشخیص بارداری، برای قطع هرچه سریع‌تر دارو و انتخاب جایگزین فوراً با پزشک تماس بگیرید.',
    sourceRef: 'DailyMed · AVAPRO Boxed warning',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=7885b2a8-be4e-48ab-8113-4e6ab791eb98',
  },
  {
    id: 'pregnancy-candesartan', condition: 'pregnancy', medicationTerms: ['candesartan', 'atacand', 'کاندسارتان', 'کندسارتان'],
    severity: 'major', actionLevel: 'avoid',
    mechanism: 'مهار سامانه رنین–آنژیوتانسین جنین', clinicalEffect: 'خطر آسیب کلیه جنین، کاهش مایع آمنیوتیک و مرگ، به‌ویژه در سه‌ماهه دوم و سوم.',
    management: 'با تشخیص بارداری، برای قطع هرچه سریع‌تر دارو و انتخاب جایگزین فوراً با پزشک تماس بگیرید.',
    sourceRef: 'DailyMed · ATACAND Boxed warning',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=94a59260-d2b6-464a-b5b9-bbc599e57e10',
  },
  {
    id: 'pregnancy-isotretinoin', condition: 'pregnancy', medicationTerms: ['isotretinoin', 'absorica', 'ایزوترتینوئین', 'ایزوترتینویین', 'راکوتان', 'roaccutane', 'accutane'],
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'اثر تراتوژن رتینوئید خوراکی', clinicalEffect: 'خطر بالای ناهنجاری شدید جنین حتی با مصرف کوتاه‌مدت.',
    management: 'مصرف خوراکی در بارداری ممنوع است. در صورت بارداری مصرف را فوراً قطع کنید و برای ارزیابی مواجهه با پزشک تماس بگیرید.',
    sourceRef: 'DailyMed · ABSORICA §4',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=3ef0cff8-19c1-4441-b780-fca6c7ee1615',
  },
  {
    id: 'pregnancy-leflunomide', condition: 'pregnancy', medicationTerms: ['leflunomide', 'arava', 'لفلونوماید', 'لفلونومید', 'آراوا'],
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'ماندگاری طولانی متابولیت فعال', clinicalEffect: 'خطر آسیب جنینی.',
    management: 'مصرف در بارداری ممنوع است. فوراً با پزشک برای قطع دارو و شروع فرایند دفع تسریع‌شده تماس بگیرید.',
    sourceRef: 'DailyMed · ARAVA §4',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=320f63f2-fac3-4aee-aff8-85724e00ef52',
  },
  {
    id: 'pregnancy-finasteride', condition: 'pregnancy', medicationTerms: ['finasteride', 'propecia', 'فیناستراید', 'فیناسترید', 'پروپشیا', 'proscar'],
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'مهار تبدیل تستوسترون به دی‌هیدروتستوسترون', clinicalEffect: 'خطر اختلال تکامل اندام تناسلی جنین پسر.',
    management: 'مصرف در بارداری ممنوع است. از تماس با قرص شکسته یا خردشده پرهیز و در صورت مواجهه با پزشک تماس بگیرید.',
    sourceRef: 'DailyMed · PROPECIA §4',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=6f904709-65aa-44ce-b144-b4c8a0416e36',
  },
  {
    id: 'pregnancy-losartan', condition: 'pregnancy', medicationTerms: ['losartan', 'cozaar', 'لوزارتان', 'لوسارتان'],
    severity: 'major', actionLevel: 'avoid',
    mechanism: 'مهار سامانه رنین–آنژیوتانسین جنین', clinicalEffect: 'خطر آسیب کلیه جنین، کاهش مایع آمنیوتیک و مرگ، به‌ویژه در سه‌ماهه دوم و سوم.',
    management: 'با تشخیص بارداری، برای قطع هرچه سریع‌تر دارو و انتخاب جایگزین فوراً با پزشک تماس بگیرید.',
    sourceRef: 'DailyMed · COZAAR Boxed warning',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=9949448f-c3b9-44ee-94ed-c1aca8c90f39',
  },
  {
    id: 'pregnancy-valsartan', condition: 'pregnancy', medicationTerms: ['valsartan', 'diovan', 'والزارتان', 'والسارتان', 'entresto', 'exforge'],
    severity: 'major', actionLevel: 'avoid',
    mechanism: 'مهار سامانه رنین–آنژیوتانسین جنین', clinicalEffect: 'خطر آسیب کلیه جنین، کاهش مایع آمنیوتیک و مرگ، به‌ویژه در سه‌ماهه دوم و سوم.',
    management: 'با تشخیص بارداری، برای قطع هرچه سریع‌تر دارو و انتخاب جایگزین فوراً با پزشک تماس بگیرید.',
    sourceRef: 'DailyMed · DIOVAN Boxed warning',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5ddba454-f3e6-43c2-a7a6-58365d297213',
  },
  {
    id: 'pregnancy-lisinopril', condition: 'pregnancy', medicationTerms: ['lisinopril', 'zestril', 'لیزینوپریل', 'لیسینوپریل', 'prinivil'],
    severity: 'major', actionLevel: 'avoid',
    mechanism: 'مهار سامانه رنین–آنژیوتانسین جنین', clinicalEffect: 'خطر آسیب کلیه جنین، کاهش مایع آمنیوتیک و مرگ، به‌ویژه در سه‌ماهه دوم و سوم.',
    management: 'با تشخیص بارداری، برای قطع هرچه سریع‌تر دارو و انتخاب جایگزین فوراً با پزشک تماس بگیرید.',
    sourceRef: 'DailyMed · ZESTRIL Boxed warning',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=838c2d78-d2d8-4981-9ec9-e50ef9e1a5d8',
  },
  {
    ...BUPROPION, id: 'condition-epilepsy-bupropion', condition: 'epilepsy',
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'کاهش آستانه تشنج', clinicalEffect: 'افزایش خطر تشنج.',
    management: 'طبق برچسب دارو مصرف در این وضعیت ممنوع است. پیش از مصرف با پزشک یا داروساز تماس بگیرید.',
  },
  {
    ...BUPROPION, id: 'condition-eating-disorder-history-bupropion', condition: 'eating-disorder-history',
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'کاهش آستانه تشنج', clinicalEffect: 'افزایش خطر تشنج.',
    management: 'طبق برچسب دارو مصرف در این وضعیت ممنوع است. پیش از مصرف با پزشک یا داروساز تماس بگیرید.',
  },
  {
    ...SPIRONOLACTONE, id: 'condition-hyperkalemia-spironolactone', condition: 'hyperkalemia',
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'مهار اثر آلدوسترون و کاهش دفع پتاسیم', clinicalEffect: 'خطر افزایش خطرناک پتاسیم و اختلال ریتم قلب.',
    management: 'طبق برچسب دارو مصرف در این وضعیت ممنوع است. پیش از مصرف با پزشک یا داروساز تماس بگیرید.',
  },
  {
    ...SPIRONOLACTONE, id: 'condition-addison-spironolactone', condition: 'addison',
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'مهار اثر آلدوسترون و کاهش دفع پتاسیم', clinicalEffect: 'خطر افزایش خطرناک پتاسیم و اختلال ریتم قلب.',
    management: 'طبق برچسب دارو مصرف در این وضعیت ممنوع است. پیش از مصرف با پزشک یا داروساز تماس بگیرید.',
  },
  {
    ...SUMATRIPTAN, id: 'condition-ischemic-cad-sumatriptan', condition: 'ischemic-cad',
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'تحریک گیرنده‌های سروتونینی و انقباض عروق', clinicalEffect: 'خطر ایسکمی یا افزایش شدید فشار خون.',
    management: 'طبق برچسب دارو مصرف در این وضعیت ممنوع است. پیش از مصرف با پزشک یا داروساز تماس بگیرید.',
  },
  {
    ...SUMATRIPTAN, id: 'condition-stroke-tia-sumatriptan', condition: 'stroke-tia',
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'تحریک گیرنده‌های سروتونینی و انقباض عروق', clinicalEffect: 'خطر ایسکمی یا افزایش شدید فشار خون.',
    management: 'طبق برچسب دارو مصرف در این وضعیت ممنوع است. پیش از مصرف با پزشک یا داروساز تماس بگیرید.',
  },
  {
    ...SUMATRIPTAN, id: 'condition-peripheral-vascular-sumatriptan', condition: 'peripheral-vascular',
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'تحریک گیرنده‌های سروتونینی و انقباض عروق', clinicalEffect: 'خطر ایسکمی یا افزایش شدید فشار خون.',
    management: 'طبق برچسب دارو مصرف در این وضعیت ممنوع است. پیش از مصرف با پزشک یا داروساز تماس بگیرید.',
  },
  {
    ...SUMATRIPTAN, id: 'condition-uncontrolled-hypertension-sumatriptan', condition: 'uncontrolled-hypertension',
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'تحریک گیرنده‌های سروتونینی و انقباض عروق', clinicalEffect: 'خطر ایسکمی یا افزایش شدید فشار خون.',
    management: 'طبق برچسب دارو مصرف در این وضعیت ممنوع است. پیش از مصرف با پزشک یا داروساز تماس بگیرید.',
  },
  {
    ...METOCLOPRAMIDE, id: 'condition-epilepsy-metoclopramide', condition: 'epilepsy',
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'مهار گیرنده دوپامین', clinicalEffect: 'احتمال افزایش دفعات و شدت تشنج.',
    management: 'طبق برچسب دارو مصرف در این وضعیت ممنوع است. پیش از مصرف با پزشک یا داروساز تماس بگیرید.',
  },
  {
    ...METOCLOPRAMIDE, id: 'condition-gi-obstruction-metoclopramide', condition: 'gi-obstruction',
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'تحریک حرکات گوارشی', clinicalEffect: 'خطر تشدید عوارض گوارشی در خونریزی، انسداد یا سوراخ‌شدگی.',
    management: 'ارزیابی فوری پزشکی لازم است. طبق برچسب دارو مصرف در این وضعیت ممنوع است. پیش از مصرف با پزشک یا داروساز تماس بگیرید.',
  },
  {
    ...METOCLOPRAMIDE, id: 'condition-active-gi-bleeding-metoclopramide', condition: 'active-gi-bleeding',
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'تحریک حرکات گوارشی', clinicalEffect: 'خطر تشدید عوارض گوارشی در خونریزی، انسداد یا سوراخ‌شدگی.',
    management: 'ارزیابی فوری پزشکی لازم است. طبق برچسب دارو مصرف در این وضعیت ممنوع است. پیش از مصرف با پزشک یا داروساز تماس بگیرید.',
  },
  {
    ...METOCLOPRAMIDE, id: 'condition-pheochromocytoma-metoclopramide', condition: 'pheochromocytoma',
    severity: 'major', actionLevel: 'contraindicated',
    mechanism: 'احتمال آزادسازی کاتکولامین‌ها', clinicalEffect: 'خطر بحران فشار خون.',
    management: 'طبق برچسب دارو مصرف در این وضعیت ممنوع است. پیش از مصرف با پزشک یا داروساز تماس بگیرید.',
  },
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
    id: 'renal-moderate-systemic-nsaid', condition: 'egfr-30-to-under-45', medicationTerms: SYSTEMIC_NSAIDS,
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
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=103080cb-6381-44f6-8a31-1fc81e7c890f',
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
  const local = /(?:^|\s)(?:topical|موضعی|کرم|پماد|ژل|چشمی|لوسیون|شامپو|cream|ointment|gel|eye ?drops?|ophthalmic|lotion|shampoo)(?:\s|$)/.test(dosage);
  const systemic = /(?:^|\s)(?:خوراکی|قرص|کپسول|شربت|oral|tablets?|capsules?|syrup|تزریقی|آمپول|تزریق|injection|infusion|subcutaneous|intravenous|intramuscular|iv|im)(?:\s|$)/.test(dosage);
  if (local === systemic) return 'review';
  return local ? 'local' : 'systemic';
}

export function evaluateDrugDiseaseInteractions(
  medications: MedicationItem[],
  conditions: PatientCondition[]
): DrugDiseaseInteraction[] {
  if (medications.length === 0 || conditions.length === 0) return [];
  const selectedConditions = new Set(restoreConditions(conditions));
  const results: DrugDiseaseInteraction[] = [];
  const seen = new Map<string, DrugDiseaseInteraction>();

  for (const rule of DRUG_DISEASE_RULES) {
    if (!selectedConditions.has(rule.condition)) continue;
    if (rule.condition === 'chronic-kidney-disease' &&
      (selectedConditions.has('advanced-kidney-disease') || selectedConditions.has('egfr-30-to-under-45'))) continue;
    if (rule.condition === LEGACY_GI && (selectedConditions.has('active-gi-bleeding') ||
      (rule.systemicOnly && selectedConditions.has('active-peptic-ulcer')))) continue;
    const conditionOption = rule.condition === LEGACY_GI ? legacyGI : screeningOptions.find((option) => option.value === rule.condition)!;
    for (const medication of medications) {
      const oralLabel = rule.condition === 'pregnancy' || rule.condition === 'breastfeeding' || isAge(rule.condition);
      const route = rule.systemicOnly || oralLabel ? diseaseRuleRoute(medication) : undefined;
      if (rule.systemicOnly && route === 'local') continue;
      if (!medicationMatchesKeywords(medication, rule.medicationTerms)) continue;
      // These labels describe oral products. Keep a separate
      // review for local formulations so they cannot mask an oral finding.
      const localReview = oralLabel && route === 'local';
      const medicationKey = medicationIdentity(medication) + (localReview ? '-local' : '');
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
        actionLevel: localReview ? 'monitor' : rule.actionLevel,
        mechanism: rule.mechanism,
        clinicalEffect: localReview ? 'برچسب مرجع مربوط به فرآورده خوراکی است. خطر فرآورده موضعی باید جداگانه ارزیابی شود.' : rule.clinicalEffect,
        management: localReview ? 'پیش از مصرف، برچسب فرآورده موضعی و خطر مواجهه را با پزشک بررسی کنید.' : rule.management,
        sourceRef: rule.sourceRef,
        sourceUrl: rule.sourceUrl,
        formulationReviewRequired: route === 'review',
      };
      seen.set(resultKey, finding);
      results.push(finding);
    }
  }

  return results;
}
