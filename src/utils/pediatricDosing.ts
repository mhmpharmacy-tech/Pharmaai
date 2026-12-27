/**
 * Deterministic pediatric dosing calculator for pharmacist decision support.
 *
 * Clinical safety boundaries:
 * - Zero AI/LLM calls. Every calculation uses explicit, audited formulas.
 * - Missing, implausible, or neonatal (< 1 month) inputs NEVER produce a dose.
 * - Drugs without a curated pediatric rule return `require-review` (UNKNOWN/REQUIRE_REVIEW).
 * - High-risk contraindicated pediatric drugs never output a calculated dose.
 * - Single-dose and daily-dose calculations are strictly capped at maximum ceilings.
 * - Output is provisional calculation support only — requires pharmacist verification
 *   against current product labeling, clinical indication, and organ function.
 */

export type AgeUnit = 'months' | 'years';

export type AgeBandId =
  | 'neonate'
  | 'infant'
  | 'young-child'
  | 'school-age'
  | 'adolescent';

export interface AgeBandInfo {
  id: AgeBandId;
  labelFa: string;
  rangeFa: string;
}

export interface LiquidOrUnitFormulation {
  id: string;
  labelFa: string;
  type: 'liquid' | 'solid';
  /** For liquids: mg per `perMl` mL. For solids: mg per unit (tablet/capsule). */
  mgAmount: number;
  perMl?: number;
  unitLabelFa: string;
  isConcentratedDrops?: boolean;
}

export interface WeightBasedIndication {
  id: string;
  labelFa: string;
  mode: 'weight-per-dose' | 'weight-per-day';
  minMgPerKg: number;
  maxMgPerKg: number;
  dosesPerDayMin: number;
  dosesPerDayMax: number;
  intervalLabelFa: string;
  maxSingleMg: number;
  maxDailyMg: number;
  minAgeMonths: number;
  maxAgeMonths?: number;
  underAgeWarningFa: string;
  clinicalNotesFa: string[];
  referenceLabelFa: string;
}

export interface AgeBandStep {
  minAgeMonths: number;
  maxAgeMonths?: number;
  minDailyMg: number;
  maxDailyMg: number;
  intervalLabelFa: string;
  noteFa?: string;
}

export interface AgeBandIndication {
  id: string;
  labelFa: string;
  mode: 'age-band';
  minAgeMonths: number;
  underAgeWarningFa: string;
  steps: AgeBandStep[];
  clinicalNotesFa: string[];
  referenceLabelFa: string;
}

export type PediatricIndicationRule = WeightBasedIndication | AgeBandIndication;

export interface SupportedPediatricDrugRule {
  drugKey: string;
  status: 'supported';
  displayNameFa: string;
  displayNameEn: string;
  /** Optional clarification when dosing uses a single active component (e.g., amoxicillin). */
  componentNoteFa?: string;
  indications: PediatricIndicationRule[];
  formulations: LiquidOrUnitFormulation[];
  generalWarningsFa: string[];
}

export interface ContraindicatedPediatricDrugRule {
  drugKey: string;
  status: 'contraindicated';
  displayNameFa: string;
  displayNameEn: string;
  headlineFa: string;
  reasonFa: string;
  exceptionsFa: string;
  referenceLabelFa: string;
}

export type PediatricDrugRule =
  | SupportedPediatricDrugRule
  | ContraindicatedPediatricDrugRule;

export interface PediatricCalculationInput {
  genericName: string;
  weightInput: string | number;
  ageInput: string | number;
  ageUnit: AgeUnit;
  indicationId?: string;
  formulationId?: string;
}

export type PediatricCalculationStatus =
  | 'calculated'
  | 'contraindicated'
  | 'require-review'
  | 'invalid-input';

export interface CalculatedDoseRange {
  minMg: number;
  maxMg: number;
  minVolumeOrUnits?: number;
  maxVolumeOrUnits?: number;
  unitLabelFa?: string;
  cappedBySingleMax: boolean;
  cappedByDailyMax: boolean;
}

export interface PediatricCalculationResult {
  status: PediatricCalculationStatus;
  rule: PediatricDrugRule | null;
  selectedIndication: PediatricIndicationRule | null;
  selectedFormulation: LiquidOrUnitFormulation | null;
  ageMonths: number | null;
  weightKg: number | null;
  ageBand: AgeBandInfo | null;
  singleDose: CalculatedDoseRange | null;
  dailyDose: CalculatedDoseRange | null;
  intervalLabelFa: string | null;
  headlineFa: string;
  warningsFa: string[];
  notesFa: string[];
  referenceLabelFa: string | null;
  inputErrorsFa: string[];
}

export const MIN_WEIGHT_KG = 0.5;
export const MAX_WEIGHT_KG = 120;
export const MAX_AGE_MONTHS = 216; // 18 years

/**
 * Curated pediatric dosing rules. Note that each entry is explicitly scoped
 * to a specific indication and carries conservative ceiling limits.
 */
export const PEDIATRIC_DRUG_RULES: PediatricDrugRule[] = [
  {
    drugKey: 'acetaminophen',
    status: 'supported',
    displayNameFa: 'استامینوفن (پاراستامول)',
    displayNameEn: 'Acetaminophen (Paracetamol)',
    indications: [
      {
        id: 'fever-pain',
        labelFa: 'تب و درد معمول',
        mode: 'weight-per-dose',
        minMgPerKg: 10,
        maxMgPerKg: 15,
        dosesPerDayMin: 4,
        dosesPerDayMax: 5,
        intervalLabelFa: 'هر ۴ تا ۶ ساعت (حداکثر ۵ نوبت در ۲۴ ساعت)',
        maxSingleMg: 1000,
        maxDailyMg: 4000,
        minAgeMonths: 3,
        underAgeWarningFa:
          'در شیرخواران زیر ۳ ماه، تب می‌تواند نشانه عفونت جدی باشد و دوز استامینوفن بدون ارزیابی فوری پزشک تعیین نمی‌شود (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'حداکثر دوز روزانه وزنی ۷۵ میلی‌گرم/کیلوگرم/روز (و مطلقاً حداکثر ۴۰۰۰ میلی‌گرم/روز) است.',
          'تمامی فرآورده‌های ترکیبی سرماخوردگی حاوی استامینوفن باید در مجموع دوز روزانه محاسبه شوند.',
        ],
        referenceLabelFa: 'Nelson Essentials of Pediatrics (8th, 2019) / برچسب استاندارد دارویی — نیازمند تطبیق داروساز',
      },
    ],
    formulations: [
      {
        id: 'apap-syrup-120',
        labelFa: 'شربت / سوسپانسیون ۱۲۰ میلی‌گرم در ۵ سی‌سی (24 mg/mL)',
        type: 'liquid',
        mgAmount: 120,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'apap-syrup-160',
        labelFa: 'شربت / سوسپانسیون ۱۶۰ میلی‌گرم در ۵ سی‌سی (32 mg/mL)',
        type: 'liquid',
        mgAmount: 160,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'apap-drops-100',
        labelFa: 'قطره خوراکی اطفال ۱۰۰ میلی‌گرم در ۱ سی‌سی (100 mg/mL)',
        type: 'liquid',
        mgAmount: 100,
        perMl: 1,
        unitLabelFa: 'سی‌سی (mL)',
        isConcentratedDrops: true,
      },
      {
        id: 'apap-syrup-250',
        labelFa: 'شربت ۲۵۰ میلی‌گرم در ۵ سی‌سی (50 mg/mL)',
        type: 'liquid',
        mgAmount: 250,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'apap-tab-325',
        labelFa: 'قرص ۳۲۵ میلی‌گرم',
        type: 'solid',
        mgAmount: 325,
        unitLabelFa: 'قرص',
      },
      {
        id: 'apap-tab-500',
        labelFa: 'قرص ۵۰۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 500,
        unitLabelFa: 'قرص',
      },
    ],
    generalWarningsFa: [
      'پیش از اندازه‌گیری، غلظت دقیق روی بطری (به‌ویژه تفاوت قطره ۱۰۰ mg/mL با شربت ۱۲۰ mg/5 mL) کنترل شود.',
      'در بیماری کبدی یا سوءتغذیه شدید، کاهش دوز یا ارزیابی تخصصی لازم است.',
    ],
  },
  {
    drugKey: 'ibuprofen',
    status: 'supported',
    displayNameFa: 'ایبوپروفن',
    displayNameEn: 'Ibuprofen',
    indications: [
      {
        id: 'fever-pain',
        labelFa: 'تب و درد معمول',
        mode: 'weight-per-dose',
        minMgPerKg: 5,
        maxMgPerKg: 10,
        dosesPerDayMin: 3,
        dosesPerDayMax: 4,
        intervalLabelFa: 'هر ۶ تا ۸ ساعت (حداکثر ۴ نوبت در ۲۴ ساعت)',
        maxSingleMg: 400,
        maxDailyMg: 1200,
        minAgeMonths: 6,
        underAgeWarningFa:
          'مصرف ایبوپروفن در شیرخواران زیر ۶ ماه به‌دلیل خطر آسیب کلیوی و عوارض گوارشی توصیه نمی‌شود و نیازمند ارزیابی مستقل پزشک است (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'حداکثر دوز وزنی روزانه ۴۰ میلی‌گرم/کیلوگرم/روز (و در این ابزار با سقف محافظه‌کارانه بدون نسخه ۱۲۰۰ میلی‌گرم/روز محدود شده است).',
          'بهتر است همراه غذا یا شیر مصرف شود.',
        ],
        referenceLabelFa: 'Nelson Essentials of Pediatrics (8th, 2019) — نیازمند تطبیق با برچسب روز',
      },
    ],
    formulations: [
      {
        id: 'ibu-susp-100',
        labelFa: 'سوسپانسیون ۱۰۰ میلی‌گرم در ۵ سی‌سی (20 mg/mL)',
        type: 'liquid',
        mgAmount: 100,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'ibu-susp-200',
        labelFa: 'سوسپانسیون ۲۰۰ میلی‌گرم در ۵ سی‌سی (40 mg/mL)',
        type: 'liquid',
        mgAmount: 200,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'ibu-tab-200',
        labelFa: 'قرص ۲۰۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 200,
        unitLabelFa: 'قرص',
      },
      {
        id: 'ibu-drops-40',
        labelFa: 'قطره خوراکی اطفال ۴۰ میلی‌گرم در ۱ سی‌سی (40 mg/mL)',
        type: 'liquid',
        mgAmount: 40,
        perMl: 1,
        unitLabelFa: 'سی‌سی (mL)',
        isConcentratedDrops: true,
      },
      {
        id: 'ibu-tab-400',
        labelFa: 'قرص ۴۰۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 400,
        unitLabelFa: 'قرص',
      },
    ],
    generalWarningsFa: [
      'در کودک دچار کم‌آبی (دهیدراتاسیون)، استفراغ مداوم، بیماری کلیوی یا آبله‌مرغان از مصرف خودداری و با پزشک هماهنگ شود.',
      'هم‌زمان با سایر داروهای ضدالتهاب غیراستروئیدی (NSAIDs) مصرف نشود.',
    ],
  },
  {
    drugKey: 'amoxicillin-clavulanate',
    status: 'supported',
    displayNameFa: 'آموکسی‌سیلین / کلاوولانات (کوآموکسی‌کلاو)',
    displayNameEn: 'Amoxicillin / Clavulanate',
    componentNoteFa:
      'تمامی محاسبات این دارو بر اساس «جزء آموکسی‌سیلین» انجام می‌شود.',
    indications: [
      {
        id: 'standard',
        labelFa: 'عفونت‌های معمول (دوز استاندارد)',
        mode: 'weight-per-day',
        minMgPerKg: 25,
        maxMgPerKg: 45,
        dosesPerDayMin: 2,
        dosesPerDayMax: 2,
        intervalLabelFa: 'منقسم هر ۱۲ ساعت (۲ نوبت در روز)',
        maxSingleMg: 875,
        maxDailyMg: 1750,
        minAgeMonths: 3,
        underAgeWarningFa:
          'در شیرخواران زیر ۳ ماه، محاسبه و انتخاب نسبت فرمولاسیون آموکسی‌سیلین/کلاوولانات نیازمند ارزیابی تخصصی پزشک است (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'دوز بر پایه جزء آموکسی‌سیلین محاسبه شده است.',
          'برای کاهش اسهال و تهوع همراه غذا مصرف شود.',
        ],
        referenceLabelFa: 'Nelson Essentials of Pediatrics (8th, 2019) — نیازمند تطبیق با نسبت فرآورده ایران',
      },
      {
        id: 'aom-high',
        labelFa: 'اوتیت میانی حاد / سینوزیت (دوز بالا)',
        mode: 'weight-per-day',
        minMgPerKg: 80,
        maxMgPerKg: 90,
        dosesPerDayMin: 2,
        dosesPerDayMax: 2,
        intervalLabelFa: 'منقسم هر ۱۲ ساعت (۲ نوبت در روز)',
        maxSingleMg: 1000,
        maxDailyMg: 2000,
        minAgeMonths: 3,
        underAgeWarningFa:
          'دوز بالای کوآموکسی‌کلاو در زیر ۳ ماه نیازمند تجویز و پایش مستقیم پزشک متخصص است (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'برای جلوگیری از دریافت بیش‌ازحد کلاوولانات و اسهال شدید، از فرآورده‌های با نسبت بالاتر آموکسی‌سیلین (مانند نسبت ۱۴:۱ یا ۷:۱) استفاده شود.',
          'این دوز مختص اوتیت میانی حاد/سینوزیت باکتریال تأییدشده است، نه همه عفونت‌ها.',
        ],
        referenceLabelFa: 'Nelson Essentials of Pediatrics (8th, 2019, Ch. 105)',
      },
    ],
    formulations: [
      {
        id: 'amoxclav-228',
        labelFa: 'سوسپانسیون ۲۲۸.۵ (۲۰۰ میلی‌گرم آموکسی‌سیلین در ۵ سی‌سی)',
        type: 'liquid',
        mgAmount: 200,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'amoxclav-457',
        labelFa: 'سوسپانسیون ۴۵۷ (۴۰۰ میلی‌گرم آموکسی‌سیلین در ۵ سی‌سی)',
        type: 'liquid',
        mgAmount: 400,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'amoxclav-643',
        labelFa: 'سوسپانسیون ۶۴۳ (۶۰۰ میلی‌گرم آموکسی‌سیلین در ۵ سی‌سی — ES)',
        type: 'liquid',
        mgAmount: 600,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'amoxclav-156',
        labelFa: 'سوسپانسیون ۱۵۶ (۱۲۵ میلی‌گرم آموکسی‌سیلین در ۵ سی‌سی)',
        type: 'liquid',
        mgAmount: 125,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
    ],
    generalWarningsFa: [
      'پیش از تجویز و تحویل، سابقه حساسیت به پنی‌سیلین/بتالاکتام بررسی شود.',
      'فرمولاسیون‌های مختلف کوآموکسی‌کلاو به دلیل نسبت متفاوت کلاوولانات قابل جایگزینی حجم‌به‌حجم نیستند.',
    ],
  },
  {
    drugKey: 'amoxicillin',
    status: 'supported',
    displayNameFa: 'آموکسی‌سیلین',
    displayNameEn: 'Amoxicillin',
    indications: [
      {
        id: 'standard',
        labelFa: 'عفونت‌های معمول (دوز استاندارد)',
        mode: 'weight-per-day',
        minMgPerKg: 40,
        maxMgPerKg: 50,
        dosesPerDayMin: 2,
        dosesPerDayMax: 3,
        intervalLabelFa: 'منقسم هر ۸ تا ۱۲ ساعت (۲ تا ۳ نوبت در روز)',
        maxSingleMg: 500,
        maxDailyMg: 1500,
        minAgeMonths: 1,
        underAgeWarningFa:
          'در نوزادان زیر ۱ ماه، رژیم آموکسی‌سیلین نیازمند پروتکل تخصصی نوزادان است (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'در فارنژیت استرپتوکوکی یا برخی عفونت‌ها ممکن است رژیم تک‌دوز یا اختصاصی متفاوتی تجویز شود.',
        ],
        referenceLabelFa: 'Nelson Essentials of Pediatrics (8th, 2019) — نیازمند تطبیق با اندیکاسیون',
      },
      {
        id: 'aom-high',
        labelFa: 'اوتیت میانی حاد (AOM — دوز بالا)',
        mode: 'weight-per-day',
        minMgPerKg: 80,
        maxMgPerKg: 90,
        dosesPerDayMin: 2,
        dosesPerDayMax: 2,
        intervalLabelFa: 'منقسم هر ۱۲ ساعت (۲ نوبت در روز)',
        maxSingleMg: 1500,
        maxDailyMg: 3000,
        minAgeMonths: 2,
        underAgeWarningFa:
          'در شیرخواران زیر ۲ ماه، ارزیابی سپسیس و انتخاب دوز فقط تحت نظر پزشک انجام شود (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'رژیم دوز بالا مختص اوتیت میانی حاد (AOM) است و به سایر عفونت‌ها تعمیم داده نشود.',
          'بسته به راهنمای بالینی، سقف روزانه ۳۰۰۰ تا ۴۰۰۰ میلی‌گرم ذکر می‌شود؛ سقف محافظه‌کارانه ۳۰۰۰ میلی‌گرم در این محاسبه‌گر اعمال شده است.',
        ],
        referenceLabelFa: 'Nelson Essentials of Pediatrics (8th, 2019, Ch. 105)',
      },
    ],
    formulations: [
      {
        id: 'amox-susp-250',
        labelFa: 'سوسپانسیون ۲۵۰ میلی‌گرم در ۵ سی‌سی',
        type: 'liquid',
        mgAmount: 250,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'amox-susp-125',
        labelFa: 'سوسپانسیون ۱۲۵ میلی‌گرم در ۵ سی‌سی',
        type: 'liquid',
        mgAmount: 125,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'amox-susp-400',
        labelFa: 'سوسپانسیون ۴۰۰ میلی‌گرم در ۵ سی‌سی',
        type: 'liquid',
        mgAmount: 400,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'amox-cap-250',
        labelFa: 'کپسول ۲۵۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 250,
        unitLabelFa: 'کپسول',
      },
      {
        id: 'amox-cap-500',
        labelFa: 'کپسول ۵۰۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 500,
        unitLabelFa: 'کپسول',
      },
    ],
    generalWarningsFa: [
      'پیش از مصرف، سابقه حساسیت به پنی‌سیلین و سایر بتالاکتام‌ها بررسی شود.',
      'سوسپانسیون آماده‌شده پیش از هر بار مصرف به‌خوبی تکان داده شود.',
    ],
  },
  {
    drugKey: 'cefixime',
    status: 'supported',
    displayNameFa: 'سفیکسیم',
    displayNameEn: 'Cefixime',
    indications: [
      {
        id: 'standard',
        labelFa: 'عفونت ادراری یا تنفسی (دوز استاندارد)',
        mode: 'weight-per-day',
        minMgPerKg: 8,
        maxMgPerKg: 8,
        dosesPerDayMin: 1,
        dosesPerDayMax: 2,
        intervalLabelFa: 'تک‌دوز روزانه یا منقسم هر ۱۲ ساعت',
        maxSingleMg: 400,
        maxDailyMg: 400,
        minAgeMonths: 6,
        underAgeWarningFa:
          'ایمنی و دوز سفیکسیم در شیرخواران زیر ۶ ماه به‌طور استاندارد تأیید نشده است (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'در پیلونفریت یا موارد خاص برخی پروتکل‌ها دوز روز اول متفاوت دارند؛ طبق دستور پزشک بررسی شود.',
        ],
        referenceLabelFa: 'برچسب رسمی و راهنمای عفونت اطفال — نیازمند تطبیق داروساز',
      },
    ],
    formulations: [
      {
        id: 'cef-susp-100',
        labelFa: 'سوسپانسیون ۱۰۰ میلی‌گرم در ۵ سی‌سی',
        type: 'liquid',
        mgAmount: 100,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'cef-susp-200',
        labelFa: 'سوسپانسیون ۲۰۰ میلی‌گرم در ۵ سی‌سی',
        type: 'liquid',
        mgAmount: 200,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'cef-tab-200',
        labelFa: 'قرص / کپسول ۲۰۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 200,
        unitLabelFa: 'قرص/کپسول',
      },
      {
        id: 'cef-tab-400',
        labelFa: 'قرص / کپسول ۴۰۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 400,
        unitLabelFa: 'قرص/کپسول',
      },
    ],
    generalWarningsFa: [
      'در سابقه حساسیت شدید به سفالوسپورین‌ها یا پنی‌سیلین بررسی دقیق انجام شود.',
    ],
  },
  {
    drugKey: 'cephalexin',
    status: 'supported',
    displayNameFa: 'سفالکسین',
    displayNameEn: 'Cephalexin',
    indications: [
      {
        id: 'standard',
        labelFa: 'عفونت‌های معمول پوست / تنفسی',
        mode: 'weight-per-day',
        minMgPerKg: 25,
        maxMgPerKg: 50,
        dosesPerDayMin: 2,
        dosesPerDayMax: 4,
        intervalLabelFa: 'منقسم هر ۶ تا ۱۲ ساعت (۲ تا ۴ نوبت در روز)',
        maxSingleMg: 500,
        maxDailyMg: 2000,
        minAgeMonths: 1,
        underAgeWarningFa:
          'در نوزادان زیر ۱ ماه دوز سفالکسین نیازمند پروتکل تخصصی نوزادان است (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'در عفونت‌های شدید یا استاف/استرپ خاص ممکن است سقف روزانه بالاتر با نظر متخصص استفاده شود.',
        ],
        referenceLabelFa: 'برچسب رسمی دارویی — نیازمند تطبیق با اندیکاسیون',
      },
    ],
    formulations: [
      {
        id: 'clex-susp-125',
        labelFa: 'سوسپانسیون ۱۲۵ میلی‌گرم در ۵ سی‌سی',
        type: 'liquid',
        mgAmount: 125,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'clex-susp-250',
        labelFa: 'سوسپانسیون ۲۵۰ میلی‌گرم در ۵ سی‌سی',
        type: 'liquid',
        mgAmount: 250,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'clex-cap-250',
        labelFa: 'کپسول ۲۵۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 250,
        unitLabelFa: 'کپسول',
      },
      {
        id: 'clex-cap-500',
        labelFa: 'کپسول ۵۰۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 500,
        unitLabelFa: 'کپسول',
      },
    ],
    generalWarningsFa: [
      'در سابقه آنافیلاکسی به بتالاکتام‌ها با پزشک هماهنگ شود.',
    ],
  },
  {
    drugKey: 'azithromycin',
    status: 'supported',
    displayNameFa: 'آزیترومایسین',
    displayNameEn: 'Azithromycin',
    indications: [
      {
        id: 'three-day',
        labelFa: 'رژیم ۳ روزه (روزانه تک‌دوز)',
        mode: 'weight-per-day',
        minMgPerKg: 10,
        maxMgPerKg: 10,
        dosesPerDayMin: 1,
        dosesPerDayMax: 1,
        intervalLabelFa: 'یک‌بار در روز به مدت ۳ روز',
        maxSingleMg: 500,
        maxDailyMg: 500,
        minAgeMonths: 6,
        underAgeWarningFa:
          'مصرف آزیترومایسین در شیرخواران زیر ۶ ماه نیازمند ارزیابی مستقل پزشک (از جمله بررسی خطر تنگی پیلور در نوزادان) است (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'در رژیم ۵ روزه: روز اول ۱۰ میلی‌گرم/کیلوگرم (حداکثر ۵۰۰ میلی‌گرم) و روزهای ۲ تا ۵ معادل ۵ میلی‌گرم/کیلوگرم (حداکثر ۲۵۰ میلی‌گرم) است.',
        ],
        referenceLabelFa: 'برچسب استاندارد آزیترومایسین اطفال — نیازمند تطبیق داروساز',
      },
    ],
    formulations: [
      {
        id: 'azi-susp-100',
        labelFa: 'سوسپانسیون ۱۰۰ میلی‌گرم در ۵ سی‌سی',
        type: 'liquid',
        mgAmount: 100,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'azi-susp-200',
        labelFa: 'سوسپانسیون ۲۰۰ میلی‌گرم در ۵ سی‌سی',
        type: 'liquid',
        mgAmount: 200,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'azi-tab-250',
        labelFa: 'قرص ۲۵۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 250,
        unitLabelFa: 'قرص',
      },
      {
        id: 'azi-tab-500',
        labelFa: 'قرص ۵۰۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 500,
        unitLabelFa: 'قرص',
      },
    ],
    generalWarningsFa: [
      'با داروهای طولانی‌کننده QT و آنتی‌اسیدهای حاوی آلومینیوم/منیزیم از نظر تداخل بررسی شود.',
    ],
  },
  {
    drugKey: 'clarithromycin',
    status: 'supported',
    displayNameFa: 'کلاریترومایسین',
    displayNameEn: 'Clarithromycin',
    indications: [
      {
        id: 'standard',
        labelFa: 'عفونت‌های تنفسی معمول',
        mode: 'weight-per-day',
        minMgPerKg: 15,
        maxMgPerKg: 15,
        dosesPerDayMin: 2,
        dosesPerDayMax: 2,
        intervalLabelFa: 'هر ۱۲ ساعت (۷.۵ میلی‌گرم/کیلوگرم در هر نوبت)',
        maxSingleMg: 500,
        maxDailyMg: 1000,
        minAgeMonths: 6,
        underAgeWarningFa:
          'دوز کلاریترومایسین در شیرخواران زیر ۶ ماه استانداردسازی نشده است (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'در نارسایی کلیوی متوسط تا شدید، تنظیم دوز ضروری است.',
        ],
        referenceLabelFa: 'برچسب رسمی کلاریترومایسین — نیازمند تطبیق داروساز',
      },
    ],
    formulations: [
      {
        id: 'clar-susp-125',
        labelFa: 'سوسپانسیون ۱۲۵ میلی‌گرم در ۵ سی‌سی',
        type: 'liquid',
        mgAmount: 125,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'clar-susp-250',
        labelFa: 'سوسپانسیون ۲۵۰ میلی‌گرم در ۵ سی‌سی',
        type: 'liquid',
        mgAmount: 250,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'clar-tab-250',
        labelFa: 'قرص ۲۵۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 250,
        unitLabelFa: 'قرص',
      },
      {
        id: 'clar-tab-500',
        labelFa: 'قرص ۵۰۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 500,
        unitLabelFa: 'قرص',
      },
    ],
    generalWarningsFa: [
      'مهارکننده قوی CYP3A4 است؛ تداخل با داروهای هم‌زمان (مانند استاتین‌ها و طولانی‌کننده‌های QT) بررسی شود.',
    ],
  },
  {
    drugKey: 'metronidazole',
    status: 'supported',
    displayNameFa: 'مترونیدازول',
    displayNameEn: 'Metronidazole',
    indications: [
      {
        id: 'general',
        labelFa: 'بازه عمومی (اندیکاسیون دقیق با پزشک بررسی شود)',
        mode: 'weight-per-day',
        minMgPerKg: 15,
        maxMgPerKg: 30,
        dosesPerDayMin: 3,
        dosesPerDayMax: 3,
        intervalLabelFa: 'منقسم هر ۸ ساعت (۳ نوبت در روز)',
        maxSingleMg: 500,
        maxDailyMg: 1500,
        minAgeMonths: 1,
        underAgeWarningFa:
          'در نوزادان زیر ۱ ماه دوز مترونیدازول نیازمند پروتکل تخصصی نوزادان است (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'دوز دقیق بسته به اندیکاسیون (ژیاردیا، بی‌هوازی یا آمیبیازیس) تفاوت زیادی دارد؛ تطبیق با تشخیص قطعی ضروری است.',
        ],
        referenceLabelFa: 'راهنمای فارماکوتراپی — نیازمند تطبیق با اندیکاسیون',
      },
    ],
    formulations: [
      {
        id: 'metro-susp-125',
        labelFa: 'سوسپانسیون ۱۲۵ میلی‌گرم در ۵ سی‌سی',
        type: 'liquid',
        mgAmount: 125,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'metro-tab-250',
        labelFa: 'قرص ۲۵۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 250,
        unitLabelFa: 'قرص',
      },
    ],
    generalWarningsFa: [
      'همراه غذا مصرف شود تا عوارض گوارشی و طعم فلزی کاهش یابد.',
    ],
  },
  {
    drugKey: 'ondansetron',
    status: 'supported',
    displayNameFa: 'اندانسترون',
    displayNameEn: 'Ondansetron',
    indications: [
      {
        id: 'acute-nausea',
        labelFa: 'تهوع و استفراغ حاد (با نظر پزشک)',
        mode: 'weight-per-dose',
        minMgPerKg: 0.15,
        maxMgPerKg: 0.15,
        dosesPerDayMin: 1,
        dosesPerDayMax: 3,
        intervalLabelFa: 'تک‌دوز یا در صورت تجویز هر ۸ ساعت',
        maxSingleMg: 8,
        maxDailyMg: 24,
        minAgeMonths: 6,
        underAgeWarningFa:
          'در شیرخواران زیر ۶ ماه، اندانسترون بدون ارزیابی تخصصی پزشک محاسبه نمی‌شود (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'پیش از تجویز ضدتهوع، علت استفراغ (از جمله انسداد روده یا عفونت جدی) باید توسط پزشک ارزیابی شود.',
        ],
        referenceLabelFa: 'راهنمای بالینی گاستروانتریت اطفال — نیازمند تطبیق داروساز',
      },
    ],
    formulations: [
      {
        id: 'ond-syrup-4',
        labelFa: 'شربت ۴ میلی‌گرم در ۵ سی‌سی (0.8 mg/mL)',
        type: 'liquid',
        mgAmount: 4,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'ond-tab-4',
        labelFa: 'قرص ۴ میلی‌گرم',
        type: 'solid',
        mgAmount: 4,
        unitLabelFa: 'قرص',
      },
    ],
    generalWarningsFa: [
      'در بیماری قلبی، اختلال الکترولیت یا مصرف داروهای طولانی‌کننده QT احتیاط لازم است.',
    ],
  },
  {
    drugKey: 'prednisolone',
    status: 'supported',
    displayNameFa: 'پردنیزولون',
    displayNameEn: 'Prednisolone',
    indications: [
      {
        id: 'short-course',
        labelFa: 'دوره کوتاه ضدالتهاب / آسم حاد',
        mode: 'weight-per-day',
        minMgPerKg: 1,
        maxMgPerKg: 2,
        dosesPerDayMin: 1,
        dosesPerDayMax: 2,
        intervalLabelFa: 'یک‌بار روزانه (صبح) یا منقسم هر ۱۲ ساعت',
        maxSingleMg: 60,
        maxDailyMg: 60,
        minAgeMonths: 1,
        underAgeWarningFa:
          'در نوزادان زیر ۱ ماه دوز کورتیکواستروئید فقط توسط فوق‌تخصص تعیین می‌شود (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'بهتر است همراه غذا یا شیر و ترجیحاً در صبح مصرف شود.',
          'مدت دوره و نیاز به کاهش تدریجی (Taper) باید توسط پزشک تعیین گردد.',
        ],
        referenceLabelFa: 'راهنمای بالینی آسم اطفال — نیازمند تطبیق با اندیکاسیون',
      },
    ],
    formulations: [
      {
        id: 'pred-syrup-5',
        labelFa: 'شربت ۵ میلی‌گرم در ۵ سی‌سی (1 mg/mL)',
        type: 'liquid',
        mgAmount: 5,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'pred-syrup-15',
        labelFa: 'شربت ۱۵ میلی‌گرم در ۵ سی‌سی (3 mg/mL)',
        type: 'liquid',
        mgAmount: 15,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'pred-tab-5',
        labelFa: 'قرص ۵ میلی‌گرم',
        type: 'solid',
        mgAmount: 5,
        unitLabelFa: 'قرص',
      },
    ],
    generalWarningsFa: [
      'در مصرف طولانی‌مدت یا نزدیک واکسیناسیون زنده و مواجهه با آبله‌مرغان، ارزیابی پزشکی ضروری است.',
    ],
  },
  {
    drugKey: 'famotidine',
    status: 'supported',
    displayNameFa: 'فاموتیدین',
    displayNameEn: 'Famotidine',
    indications: [
      {
        id: 'gerd',
        labelFa: 'رفلاکس معدی‌مری / کنترل اسید',
        mode: 'weight-per-day',
        minMgPerKg: 0.5,
        maxMgPerKg: 1,
        dosesPerDayMin: 1,
        dosesPerDayMax: 2,
        intervalLabelFa: 'تک‌دوز روزانه یا منقسم هر ۱۲ ساعت',
        maxSingleMg: 40,
        maxDailyMg: 40,
        minAgeMonths: 1,
        underAgeWarningFa:
          'در نوزادان زیر ۱ ماه دوز فاموتیدین نیازمند پروتکل تخصصی نوزادان است (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'در نارسایی کلیوی تنظیم دوز و فاصله مصرف ضروری است.',
        ],
        referenceLabelFa: 'برچسب رسمی دارویی — نیازمند تطبیق با اندیکاسیون',
      },
    ],
    formulations: [
      {
        id: 'fam-susp-40',
        labelFa: 'سوسپانسیون ۴۰ میلی‌گرم در ۵ سی‌سی (8 mg/mL)',
        type: 'liquid',
        mgAmount: 40,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'fam-tab-20',
        labelFa: 'قرص ۲۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 20,
        unitLabelFa: 'قرص',
      },
    ],
    generalWarningsFa: [
      'نیاز به ادامه درمان در کودکان باید به‌صورت دوره‌ای توسط پزشک بازبینی شود.',
    ],
  },
  {
    drugKey: 'cetirizine',
    status: 'supported',
    displayNameFa: 'سیتیریزین',
    displayNameEn: 'Cetirizine',
    indications: [
      {
        id: 'allergy',
        labelFa: 'آلرژی فصلی و کهیر (بر اساس سن)',
        mode: 'age-band',
        minAgeMonths: 6,
        underAgeWarningFa:
          'ایمنی و دوز سیتیریزین در زیر ۶ ماه تأیید نشده است (REQUIRE_REVIEW).',
        steps: [
          {
            minAgeMonths: 6,
            maxAgeMonths: 23,
            minDailyMg: 2.5,
            maxDailyMg: 2.5,
            intervalLabelFa: 'یک‌بار روزانه (تأیید پزشک توصیه می‌شود)',
            noteFa: 'در ۶ تا ۱۱ ماهگی فقط با تجویز پزشک.',
          },
          {
            minAgeMonths: 24,
            maxAgeMonths: 71,
            minDailyMg: 2.5,
            maxDailyMg: 5,
            intervalLabelFa: 'یک‌بار روزانه (یا منقسم هر ۱۲ ساعت برای دوز ۵ میلی‌گرم)',
          },
          {
            minAgeMonths: 72,
            minDailyMg: 5,
            maxDailyMg: 10,
            intervalLabelFa: 'یک‌بار در روز',
          },
        ],
        clinicalNotesFa: [
          'در نارسایی کلیوی ممکن است کاهش دوز یا افزایش فاصله مصرف لازم باشد.',
        ],
        referenceLabelFa: 'برچسب استاندارد سیتیریزین اطفال — نیازمند تطبیق داروساز',
      },
    ],
    formulations: [
      {
        id: 'cet-syrup-5',
        labelFa: 'شربت ۵ میلی‌گرم در ۵ سی‌سی (1 mg/mL)',
        type: 'liquid',
        mgAmount: 5,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'cet-drops-10',
        labelFa: 'قطره خوراکی ۱۰ میلی‌گرم در ۱ سی‌سی (10 mg/mL)',
        type: 'liquid',
        mgAmount: 10,
        perMl: 1,
        unitLabelFa: 'سی‌سی (mL)',
        isConcentratedDrops: true,
      },
      {
        id: 'cet-tab-10',
        labelFa: 'قرص ۱۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 10,
        unitLabelFa: 'قرص',
      },
    ],
    generalWarningsFa: [
      'ممکن است باعث خواب‌آلودگی خفیف شود؛ تفاوت غلظت قطره و شربت کنترل شود.',
    ],
  },
  {
    drugKey: 'loratadine',
    status: 'supported',
    displayNameFa: 'لوراتادین',
    displayNameEn: 'Loratadine',
    indications: [
      {
        id: 'allergy',
        labelFa: 'رینیت آلرژیک و کهیر (بر اساس سن)',
        mode: 'age-band',
        minAgeMonths: 24,
        underAgeWarningFa:
          'مصرف لوراتادین در کودکان زیر ۲ سال توصیه نمی‌شود و نیازمند بررسی پزشک است (REQUIRE_REVIEW).',
        steps: [
          {
            minAgeMonths: 24,
            maxAgeMonths: 71,
            minDailyMg: 5,
            maxDailyMg: 5,
            intervalLabelFa: 'یک‌بار در روز',
          },
          {
            minAgeMonths: 72,
            minDailyMg: 10,
            maxDailyMg: 10,
            intervalLabelFa: 'یک‌بار در روز',
          },
        ],
        clinicalNotesFa: [
          'در بیماری کبدی یا کلیوی شدید ممکن است رژیم یک روز در میان لازم باشد.',
        ],
        referenceLabelFa: 'برچسب استاندارد لوراتادین اطفال — نیازمند تطبیق داروساز',
      },
    ],
    formulations: [
      {
        id: 'lor-syrup-5',
        labelFa: 'شربت ۵ میلی‌گرم در ۵ سی‌سی (1 mg/mL)',
        type: 'liquid',
        mgAmount: 5,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'lor-tab-10',
        labelFa: 'قرص ۱۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 10,
        unitLabelFa: 'قرص',
      },
    ],
    generalWarningsFa: [
      'آنتی‌هیستامین کم‌خواب‌آور است، ولی در برخی کودکان می‌تواند باعث تحریک یا خواب‌آلودگی خفیف شود.',
    ],
  },
  {
    drugKey: 'desloratadine',
    status: 'supported',
    displayNameFa: 'دس‌لوراتادین',
    displayNameEn: 'Desloratadine',
    indications: [
      {
        id: 'allergy',
        labelFa: 'رینیت آلرژیک و کهیر (بر اساس سن)',
        mode: 'age-band',
        minAgeMonths: 12,
        underAgeWarningFa:
          'در کودکان زیر ۱ سال، مصرف دس‌لوراتادین نیازمند ارزیابی مستقیم پزشک است (REQUIRE_REVIEW).',
        steps: [
          {
            minAgeMonths: 12,
            maxAgeMonths: 71,
            minDailyMg: 1.25,
            maxDailyMg: 1.25,
            intervalLabelFa: 'یک‌بار در روز',
          },
          {
            minAgeMonths: 72,
            maxAgeMonths: 143,
            minDailyMg: 2.5,
            maxDailyMg: 2.5,
            intervalLabelFa: 'یک‌بار در روز',
          },
          {
            minAgeMonths: 144,
            minDailyMg: 5,
            maxDailyMg: 5,
            intervalLabelFa: 'یک‌بار در روز',
          },
        ],
        clinicalNotesFa: [
          'دوز بر اساس رده سنی کودک ثابت است و نیاز به محاسبه وزنی ندارد.',
        ],
        referenceLabelFa: 'برچسب استاندارد دس‌لوراتادین — نیازمند تطبیق داروساز',
      },
    ],
    formulations: [
      {
        id: 'des-syrup-25',
        labelFa: 'شربت ۲.۵ میلی‌گرم در ۵ سی‌سی (0.5 mg/mL)',
        type: 'liquid',
        mgAmount: 2.5,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'des-tab-5',
        labelFa: 'قرص ۵ میلی‌گرم',
        type: 'solid',
        mgAmount: 5,
        unitLabelFa: 'قرص',
      },
    ],
    generalWarningsFa: [
      'با یا بدون غذا قابل مصرف است.',
    ],
  },
  // ======================== PEDIATRIC DOSING 5TH EDITION ADDITIONS ========================
  {
    drugKey: 'erythromycin',
    status: 'supported',
    displayNameFa: 'اریترومایسین',
    displayNameEn: 'Erythromycin',
    indications: [
      {
        id: 'standard',
        labelFa: 'عفونت‌های باکتریایی حساس (ویرایش ۵ اطفال)',
        mode: 'weight-per-day',
        minMgPerKg: 30,
        maxMgPerKg: 40,
        dosesPerDayMin: 4,
        dosesPerDayMax: 4,
        intervalLabelFa: 'منقسم هر ۶ ساعت (QID)',
        maxSingleMg: 500,
        maxDailyMg: 2000,
        minAgeMonths: 1,
        underAgeWarningFa:
          'در نوزادان زیر ۱ ماه، مصرف اریترومایسین با خطر تنگی پیلور همراه است و نیازمند ارزیابی متخصص است (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'بر اساس Pediatric Dosing 5th Edition: سوسپانسیون ۲۰۰ mg/5mL ≈ ۰.۲۵ × وزن (mL) QID.',
        ],
        referenceLabelFa: 'Pediatric Dosing 5th Edition (دکتر فرشاد عابدی) — نیازمند تطبیق داروساز',
      },
    ],
    formulations: [
      {
        id: 'ery-susp-200',
        labelFa: 'سوسپانسیون ۲۰۰ میلی‌گرم در ۵ سی‌سی (40 mg/mL)',
        type: 'liquid',
        mgAmount: 200,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
    ],
    generalWarningsFa: [
      'مهارکننده قوی CYP3A4 و طولانی‌کننده QT است؛ تداخل‌های دارویی بررسی شود.',
    ],
  },
  {
    drugKey: 'clindamycin',
    status: 'supported',
    displayNameFa: 'کلیندامایسین',
    displayNameEn: 'Clindamycin',
    indications: [
      {
        id: 'standard',
        labelFa: 'عفونت‌های پوست/بافت نرم یا بی‌هوازی',
        mode: 'weight-per-day',
        minMgPerKg: 20,
        maxMgPerKg: 40,
        dosesPerDayMin: 3,
        dosesPerDayMax: 4,
        intervalLabelFa: 'منقسم هر ۶ تا ۸ ساعت (TDS یا QID)',
        maxSingleMg: 450,
        maxDailyMg: 1800,
        minAgeMonths: 1,
        underAgeWarningFa:
          'در نوزادان زیر ۱ ماه، دوز کلیندامایسین نیازمند پروتکل تخصصی نوزادان است (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'بر اساس Pediatric Dosing 5th Edition: سوسپانسیون ۷۵ mg/5mL ≈ ۰.۳۳ تا ۰.۶۶ × وزن (mL) در هر نوبت TDS/QID.',
        ],
        referenceLabelFa: 'Pediatric Dosing 5th Edition (دکتر فرشاد عابدی) — نیازمند تطبیق داروساز',
      },
    ],
    formulations: [
      {
        id: 'clinda-susp-75',
        labelFa: 'سوسپانسیون ۷۵ میلی‌گرم در ۵ سی‌سی (15 mg/mL)',
        type: 'liquid',
        mgAmount: 75,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
      {
        id: 'clinda-cap-150',
        labelFa: 'کپسول ۱۵۰ میلی‌گرم',
        type: 'solid',
        mgAmount: 150,
        unitLabelFa: 'کپسول',
      },
    ],
    generalWarningsFa: [
      'در صورت بروز اسهال شدید یا خونی، خطر کولیت ناشی از کلستریدیوئیدس دیفیسیل ارزیابی شود.',
    ],
  },
  {
    drugKey: 'tmp-smx',
    status: 'supported',
    displayNameFa: 'کوتریموکسازول (TMP-SMX)',
    displayNameEn: 'Sulfamethoxazole / Trimethoprim',
    componentNoteFa: 'تمام محاسبات بر اساس «جزء تریمتوپریم (TMP)» انجام می‌شود.',
    indications: [
      {
        id: 'standard',
        labelFa: 'عفونت ادراری یا حساس معمول (جزء TMP)',
        mode: 'weight-per-day',
        minMgPerKg: 8,
        maxMgPerKg: 8,
        dosesPerDayMin: 2,
        dosesPerDayMax: 2,
        intervalLabelFa: 'منقسم هر ۱۲ ساعت (BD)',
        maxSingleMg: 160,
        maxDailyMg: 320,
        minAgeMonths: 2,
        underAgeWarningFa:
          'کوتریموکسازول در زیر ۲ ماه به دلیل خطر کرن‌ایکتروس منع مصرف دارد (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'بر اساس Pediatric Dosing 5th Edition: سوسپانسیون ۴۰/۲۰۰ mg/5mL ≈ ۰.۵ × وزن (mL) BD.',
        ],
        referenceLabelFa: 'Pediatric Dosing 5th Edition (دکتر فرشاد عابدی) — نیازمند تطبیق داروساز',
      },
    ],
    formulations: [
      {
        id: 'tmpsmx-susp-40',
        labelFa: 'سوسپانسیون ۴۰/۲۰۰ (۴۰ میلی‌گرم TMP در ۵ سی‌سی)',
        type: 'liquid',
        mgAmount: 40,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
    ],
    generalWarningsFa: [
      'پیش از مصرف سابقه کمبود G6PD و حساسیت سولفونامیدی بررسی شود و مایعات کافی توصیه گردد.',
    ],
  },
  {
    drugKey: 'nitrofurantoin',
    status: 'supported',
    displayNameFa: 'نیتروفورانتوئین',
    displayNameEn: 'Nitrofurantoin',
    indications: [
      {
        id: 'uti-tx',
        labelFa: 'عفونت ادراری پایین (درمان)',
        mode: 'weight-per-day',
        minMgPerKg: 5,
        maxMgPerKg: 7,
        dosesPerDayMin: 4,
        dosesPerDayMax: 4,
        intervalLabelFa: 'منقسم هر ۶ ساعت (QID)',
        maxSingleMg: 100,
        maxDailyMg: 400,
        minAgeMonths: 1,
        underAgeWarningFa:
          'در نوزادان زیر ۱ ماه به دلیل خطر آنمی همولیتیک منع مصرف دارد (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'بر اساس Pediatric Dosing 5th Edition: سوسپانسیون ۵۰ mg/5mL ≈ ۰.۱۵ × وزن (mL) QID.',
          'در پیلونفریت (عفونت کلیه) کاربرد ندارد و باید همراه غذا مصرف شود.',
        ],
        referenceLabelFa: 'Pediatric Dosing 5th Edition (دکتر فرشاد عابدی) — نیازمند تطبیق داروساز',
      },
    ],
    formulations: [
      {
        id: 'nitro-susp-50',
        labelFa: 'سوسپانسیون ۵۰ میلی‌گرم در ۵ سی‌سی (10 mg/mL)',
        type: 'liquid',
        mgAmount: 50,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
    ],
    generalWarningsFa: [
      'در کمبود G6PD و نارسایی قابل‌توجه کلیه احتیاط یا منع مصرف دارد.',
    ],
  },
  {
    drugKey: 'hydroxyzine',
    status: 'supported',
    displayNameFa: 'هیدروکسی‌زین',
    displayNameEn: 'Hydroxyzine',
    indications: [
      {
        id: 'pruritus',
        labelFa: 'خارش / آلرژی (با احتیاط خواب‌آلودگی)',
        mode: 'weight-per-day',
        minMgPerKg: 1.5,
        maxMgPerKg: 2,
        dosesPerDayMin: 3,
        dosesPerDayMax: 4,
        intervalLabelFa: 'منقسم هر ۶ تا ۸ ساعت (TDS/QID)',
        maxSingleMg: 25,
        maxDailyMg: 100,
        minAgeMonths: 12,
        underAgeWarningFa:
          'در کودکان زیر ۱ سال نیازمند ارزیابی مستقیم پزشک است (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'بر اساس Pediatric Dosing 5th Edition: شربت ۱۰ mg/5mL ≈ ۰.۲۵ × وزن (mL) TDS.',
        ],
        referenceLabelFa: 'Pediatric Dosing 5th Edition (دکتر فرشاد عابدی) — نیازمند تطبیق داروساز',
      },
    ],
    formulations: [
      {
        id: 'hyd-syrup-10',
        labelFa: 'شربت ۱۰ میلی‌گرم در ۵ سی‌سی (2 mg/mL)',
        type: 'liquid',
        mgAmount: 10,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
    ],
    generalWarningsFa: [
      'باعث خواب‌آلودگی می‌شود و در مصرف هم‌زمان با داروهای طولانی‌کننده QT احتیاط لازم است.',
    ],
  },
  {
    drugKey: 'domperidone',
    status: 'supported',
    displayNameFa: 'دومپریدون',
    displayNameEn: 'Domperidone',
    indications: [
      {
        id: 'nausea',
        labelFa: 'تهوع و استفراغ (فقط با تجویز پزشک)',
        mode: 'weight-per-dose',
        minMgPerKg: 0.25,
        maxMgPerKg: 0.25,
        dosesPerDayMin: 1,
        dosesPerDayMax: 3,
        intervalLabelFa: 'یک تا سه نوبت در روز پیش از غذا',
        maxSingleMg: 10,
        maxDailyMg: 30,
        minAgeMonths: 12,
        underAgeWarningFa:
          'به دلیل شواهد محدود اثربخشی و هشدار ایمنی QT، مصرف در زیر ۱ سال محاسبه نمی‌شود (REQUIRE_REVIEW).',
        clinicalNotesFa: [
          'بر اساس Pediatric Dosing 5th Edition: سوسپانسیون ۵ mg/5mL ≈ ۰.۲۵ × وزن (mL).',
        ],
        referenceLabelFa: 'Pediatric Dosing 5th Edition (دکتر فرشاد عابدی) — نیازمند بازبینی ایمنی QT',
      },
    ],
    formulations: [
      {
        id: 'domp-susp-5',
        labelFa: 'سوسپانسیون ۵ میلی‌گرم در ۵ سی‌سی (1 mg/mL)',
        type: 'liquid',
        mgAmount: 5,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
    ],
    generalWarningsFa: [
      'هشدار جدید: خطر طولانی‌شدن فاصله QT و محدودیت مصرف در کودکان؛ کمترین دوز مؤثر و کوتاه‌ترین مدت.',
    ],
  },
  {
    drugKey: 'oseltamivir',
    status: 'supported',
    displayNameFa: 'اسلتامیویر',
    displayNameEn: 'Oseltamivir',
    indications: [
      {
        id: 'treatment-bd',
        labelFa: 'درمان آنفلوآنزا (BD — ۲ نوبت در روز به مدت ۵ روز)',
        mode: 'age-band',
        minAgeMonths: 1,
        underAgeWarningFa:
          'در نوزادان زیر ۱ ماه دوز اسلتامیویر نیازمند پروتکل تخصصی نوزادان است (REQUIRE_REVIEW).',
        steps: [
          { minAgeMonths: 1, maxAgeMonths: 2.99, minDailyMg: 30, maxDailyMg: 30, intervalLabelFa: '۲.۵ سی‌سی BD (پیشگیری: QD) — معادل ۱۵ mg هر نوبت' },
          { minAgeMonths: 3, maxAgeMonths: 5.99, minDailyMg: 36, maxDailyMg: 36, intervalLabelFa: '۳ سی‌سی BD (پیشگیری: QD) — معادل ۱۸ mg هر نوبت' },
          { minAgeMonths: 6, maxAgeMonths: 11.99, minDailyMg: 48, maxDailyMg: 48, intervalLabelFa: '۴ سی‌سی BD (پیشگیری: QD) — معادل ۲۴ mg هر نوبت' },
          { minAgeMonths: 12, maxAgeMonths: 47.99, minDailyMg: 60, maxDailyMg: 60, intervalLabelFa: 'در زیر ۱۵kg: ۵ سی‌سی (۳۰ mg) BD | ۱۵–۲۴kg: ۷.۵ سی‌سی (۴۵ mg) BD | ۲۴–۴۰kg: ۱۰ سی‌سی (۶۰ mg) BD' },
          { minAgeMonths: 48, minDailyMg: 90, maxDailyMg: 120, intervalLabelFa: 'تطبیق با وزن: <۱۵kg: ۳۰mg | ۱۵–۲۴kg: ۴۵mg | ۲۴–۴۰kg: ۶۰mg (BD)' },
        ],
        clinicalNotesFa: [
          'در کودکان بالای ۱ سال انتخاب دوز نهایی حتماً بر اساس وزن واقعی کودک (مطابق جدول ویرایش ۵) تأیید شود.',
        ],
        referenceLabelFa: 'Pediatric Dosing 5th Edition (دکتر فرشاد عابدی) — نیازمند تطبیق با وزن و بروشور',
      },
    ],
    formulations: [
      {
        id: 'osel-susp-30',
        labelFa: 'سوسپانسیون ۳۰ میلی‌گرم در ۵ سی‌سی (6 mg/mL)',
        type: 'liquid',
        mgAmount: 30,
        perMl: 5,
        unitLabelFa: 'سی‌سی (mL)',
      },
    ],
    generalWarningsFa: [
      'بهترین اثربخشی در صورت شروع طی ۴۸ ساعت اول علائم آنفلوآنزا؛ برای کاهش تهوع همراه غذا مصرف شود.',
    ],
  },
  // Contraindicated / High-risk pediatric drugs (never auto-calculate a dose)
  {
    drugKey: 'aspirin',
    status: 'contraindicated',
    displayNameFa: 'آسپرین',
    displayNameEn: 'Aspirin',
    headlineFa: 'هشدار مهم اطفال: برای تب معمول کودکان توصیه نمی‌شود',
    reasonFa:
      'آسپرین به‌دلیل ارتباط با سندرم ری (Reye syndrome) در کودکان و نوجوانان مبتلا به بیماری‌های ویروسی (مانند آنفلوآنزا یا آبله‌مرغان) منع مصرف تب‌بر دارد.',
    exceptionsFa:
      'اندیکاسیون‌های تخصصی (مانند بیماری کاوازاکی) صرفاً باید توسط متخصص اطفال/قلب تعیین و پایش شوند.',
    referenceLabelFa: 'Nelson Essentials of Pediatrics (8th, 2019, Ch. 96)',
  },
  {
    drugKey: 'tramadol',
    status: 'contraindicated',
    displayNameFa: 'ترامادول',
    displayNameEn: 'Tramadol',
    headlineFa: 'منع مصرف در کودکان زیر ۱۲ سال',
    reasonFa:
      'به دلیل خطر شدید تضعیف تنفسی و مرگ در کودکان (و تا زیر ۱۸ سال پس از جراحی لوزه یا آدنوئید)، ترامادول نباید برای کودکان محاسبه یا تجویز شود.',
    exceptionsFa: 'هرگونه مدیریت درد اطفال باید با گزینه‌های ایمن‌تر و تحت نظر پزشک انجام شود.',
    referenceLabelFa: 'هشدار رسمی ایمنی دارویی اطفال (FDA Boxed Warning)',
  },
  {
    drugKey: 'ciprofloxacin',
    status: 'contraindicated',
    displayNameFa: 'سیپروفلوکساسین',
    displayNameEn: 'Ciprofloxacin',
    headlineFa: 'مصرف روتین در زیر ۱۸ سال محدود و نیازمند نظر متخصص است',
    reasonFa:
      'فلوروکینولون‌ها به‌دلیل خطر آسیب غضروفی، مفصلی و تاندون در کودکان به عنوان درمان خط اول استفاده نمی‌شوند.',
    exceptionsFa:
      'در اندیکاسیون‌های خاص (مانند عفونت پیچیده سودوموناس) دوز صرفاً توسط متخصص عفونی اطفال تعیین می‌شود.',
    referenceLabelFa: 'راهنمای ایمنی فلوروکینولون‌ها در اطفال',
  },
  {
    drugKey: 'dextromethorphan',
    status: 'contraindicated',
    displayNameFa: 'دکسترومتورفان',
    displayNameEn: 'Dextromethorphan',
    headlineFa: 'عدم توصیه در کودکان کم‌سن (زیر ۴ تا ۶ سال)',
    reasonFa:
      'اثربخشی ضدسرفه آن در کودکان خردسال ثابت نشده و خطر عوارض ناخواسته یا مصرف تصادفی بیش‌ازحد دارد.',
    exceptionsFa: 'در کودکان بالای ۱ سال برای سرفه حاد، عسل و مراقبت حمایتی گزینه‌های رایج‌تر هستند.',
    referenceLabelFa: 'راهنمای بالینی سرفه حاد اطفال',
  },
];

/**
 * Converts Persian (۰-۹) and Arabic-Indic (٠-٩) digits and decimal marks to ASCII.
 */
export function normalizeNumericInput(raw: string | number): string {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? String(raw) : '';
  }
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  let result = '';
  for (const ch of raw.trim()) {
    const pIdx = persian.indexOf(ch);
    const aIdx = arabic.indexOf(ch);
    if (pIdx >= 0) result += String(pIdx);
    else if (aIdx >= 0) result += String(aIdx);
    else if (ch === '٫' || ch === ',') result += '.';
    else result += ch;
  }
  return result;
}

export function parsePositiveNumber(raw: string | number): number | null {
  const normalized = normalizeNumericInput(raw);
  if (!normalized || !/^\d+(\.\d+)?$/.test(normalized)) return null;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

export function resolvePediatricDrugKey(genericName: string): string | null {
  const name = genericName.toLowerCase().trim();
  // Match combination drugs BEFORE single-ingredient prefixes.
  if (name.includes('amoxicillin') && name.includes('clavulan')) {
    return 'amoxicillin-clavulanate';
  }
  if (/\bamoxicillin\b/.test(name)) return 'amoxicillin';
  if (/\b(acetaminophen|paracetamol)\b/.test(name)) return 'acetaminophen';
  if (/\bibuprofen\b/.test(name)) return 'ibuprofen';
  if (/\bcefixime\b/.test(name)) return 'cefixime';
  if (/\bcephalexin\b/.test(name) || /\bcefalexin\b/.test(name)) return 'cephalexin';
  if (/\bazithromycin\b/.test(name)) return 'azithromycin';
  if (/\bclarithromycin\b/.test(name)) return 'clarithromycin';
  if (/\bmetronidazole\b/.test(name)) return 'metronidazole';
  if (/\bondansetron\b/.test(name)) return 'ondansetron';
  if (/\bprednisolone\b/.test(name)) return 'prednisolone';
  if (/\bfamotidine\b/.test(name)) return 'famotidine';
  if (/\bcetirizine\b/.test(name)) return 'cetirizine';
  if (/\bloratadine\b/.test(name)) return 'loratadine';
  if (/\bdesloratadine\b/.test(name)) return 'desloratadine';
  if (/\baspirin\b/.test(name)) return 'aspirin';
  if (/\btramadol\b/.test(name)) return 'tramadol';
  if (/\bciprofloxacin\b/.test(name)) return 'ciprofloxacin';
  if (/\bdextromethorphan\b/.test(name)) return 'dextromethorphan';
  if (/\berythromycin\b/.test(name)) return 'erythromycin';
  if (/\bclindamycin\b/.test(name)) return 'clindamycin';
  if ((name.includes('sulfamethoxazole') && name.includes('trimethoprim')) || /\btmp[\s-]?smx\b/.test(name) || name.includes('cotrimoxazole') || name.includes('co-trimoxazole')) {
    return 'tmp-smx';
  }
  if (/\bnitrofurantoin\b/.test(name)) return 'nitrofurantoin';
  if (/\bhydroxyzine\b/.test(name)) return 'hydroxyzine';
  if (/\bdomperidone\b/.test(name)) return 'domperidone';
  if (/\boseltamivir\b/.test(name)) return 'oseltamivir';
  return null;
}

export function findPediatricDrugRule(genericName: string): PediatricDrugRule | null {
  const key = resolvePediatricDrugKey(genericName);
  if (!key) return null;
  return PEDIATRIC_DRUG_RULES.find((rule) => rule.drugKey === key) ?? null;
}

export function getAgeBandInfo(ageMonths: number): AgeBandInfo {
  if (ageMonths < 1) {
    return { id: 'neonate', labelFa: 'نوزاد', rangeFa: 'زیر ۱ ماه' };
  }
  if (ageMonths < 12) {
    return { id: 'infant', labelFa: 'شیرخوار', rangeFa: '۱ تا ۱۱ ماه' };
  }
  if (ageMonths < 72) {
    return { id: 'young-child', labelFa: 'کودک خردسال', rangeFa: '۱ تا ۵ سال' };
  }
  if (ageMonths < 144) {
    return { id: 'school-age', labelFa: 'کودک', rangeFa: '۶ تا ۱۱ سال' };
  }
  return { id: 'adolescent', labelFa: 'نوجوان', rangeFa: '۱۲ تا ۱۸ سال' };
}

/**
 * Broad screening check to catch decimal/unit entry errors (e.g., grams vs kg
 * or accidentally entering age in years as months). Not a growth-chart diagnosis.
 */
export function checkWeightAgePlausibility(
  weightKg: number,
  ageMonths: number
): string | null {
  if (ageMonths <= 6 && weightKg > 12) {
    return 'هشدار کنترل ورودی: وزن واردشده برای سن شیرخوار بسیار زیاد است. از ثبت صحیح واحد کیلوگرم و نقطه اعشار مطمئن شوید.';
  }
  if (ageMonths <= 12 && weightKg > 18) {
    return 'هشدار کنترل ورودی: وزن واردشده برای سن کودک غیرمعمول است. لطفاً وزن (کیلوگرم) و سن را دوباره کنترل کنید.';
  }
  if (ageMonths >= 24 && ageMonths <= 71 && (weightKg < 7 || weightKg > 35)) {
    return 'هشدار کنترل ورودی: وزن واردشده خارج از بازه متداول این گروه سنی است؛ پیش از استفاده از محاسبه، وزن دقیق کودک را بررسی کنید.';
  }
  if (ageMonths >= 72 && ageMonths <= 143 && (weightKg < 13 || weightKg > 75)) {
    return 'هشدار کنترل ورودی: وزن واردشده خارج از بازه متداول کودکان ۶ تا ۱۱ سال است؛ لطفاً ورودی‌ها را دوباره بررسی نمایید.';
  }
  if (ageMonths >= 144 && weightKg < 22) {
    return 'هشدار کنترل ورودی: وزن واردشده برای نوجوان بسیار پایین است؛ لطفاً واحد وزن و سن را مجدداً کنترل کنید.';
  }
  return null;
}

function roundSafe(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  // Floor at tiny epsilon tolerance so rounding never pushes a capped dose over ceiling
  return Math.floor((value + 1e-9) * factor) / factor;
}

function convertMgToFormulation(
  mg: number,
  formulation: LiquidOrUnitFormulation
): number {
  if (formulation.type === 'liquid' && formulation.perMl) {
    const ml = (mg * formulation.perMl) / formulation.mgAmount;
    // Use 2 decimals for small volumes (< 1 mL, such as concentrated infant drops)
    return ml < 1 ? roundSafe(ml, 2) : roundSafe(ml, 1);
  }
  const units = mg / formulation.mgAmount;
  return roundSafe(units, 2);
}

export function formatDoseNumber(value: number): string {
  const fixed = Number.isInteger(value)
    ? String(value)
    : value.toFixed(2).replace(/\.?0+$/, '');
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  return fixed
    .replace(/\d/g, (d) => persian[Number(d)])
    .replace('.', '٫');
}

export function calculatePediatricDose(
  input: PediatricCalculationInput
): PediatricCalculationResult {
  const rule = findPediatricDrugRule(input.genericName);
  const inputErrorsFa: string[] = [];

  const weightKg = parsePositiveNumber(input.weightInput);
  const rawAge = parsePositiveNumber(input.ageInput);
  const ageMonths =
    rawAge === null
      ? null
      : input.ageUnit === 'years'
        ? rawAge * 12
        : rawAge;

  // Handle contraindicated drugs immediately (even before numeric validation)
  if (rule?.status === 'contraindicated') {
    return {
      status: 'contraindicated',
      rule,
      selectedIndication: null,
      selectedFormulation: null,
      ageMonths,
      weightKg,
      ageBand: ageMonths !== null && ageMonths <= MAX_AGE_MONTHS ? getAgeBandInfo(ageMonths) : null,
      singleDose: null,
      dailyDose: null,
      intervalLabelFa: null,
      headlineFa: rule.headlineFa,
      warningsFa: [rule.reasonFa],
      notesFa: [rule.exceptionsFa],
      referenceLabelFa: rule.referenceLabelFa,
      inputErrorsFa: [],
    };
  }

  // Drugs with no curated pediatric dosing formula must always return REQUIRE_REVIEW
  if (!rule) {
    return {
      status: 'require-review',
      rule: null,
      selectedIndication: null,
      selectedFormulation: null,
      ageMonths,
      weightKg,
      ageBand: ageMonths !== null && ageMonths <= MAX_AGE_MONTHS ? getAgeBandInfo(ageMonths) : null,
      singleDose: null,
      dailyDose: null,
      intervalLabelFa: null,
      headlineFa: 'نیازمند بررسی مستقل داروساز (REQUIRE_REVIEW)',
      warningsFa: [
        'برای این دارو فرمول استاندارد وزنی در محاسبه‌گر داخلی ثبت نشده است و سیستم هیچ دوزی تخمین نمی‌زند.',
      ],
      notesFa: [
        'برای تعیین دوز اطفال به مرجع رسمی (مانند Lexicomp، Harriet Lane یا BNFc)، برچسب روز محصول و شرایط بالینی بیمار مراجعه کنید.',
      ],
      referenceLabelFa: null,
      inputErrorsFa: [],
    };
  }

  // Validate numeric patient parameters
  if (weightKg === null || weightKg < MIN_WEIGHT_KG || weightKg > MAX_WEIGHT_KG) {
    inputErrorsFa.push(
      `وزن معتبر کودک باید بین ${formatDoseNumber(MIN_WEIGHT_KG)} تا ${formatDoseNumber(MAX_WEIGHT_KG)} کیلوگرم باشد.`
    );
  }
  if (rawAge === null || ageMonths === null || ageMonths > MAX_AGE_MONTHS) {
    inputErrorsFa.push('سن کودک باید بین ۰ تا ۱۸ سال (معادل ۲۱۶ ماه) وارد شود.');
  }

  const selectedIndication =
    rule.indications.find((item) => item.id === input.indicationId) ??
    rule.indications[0];
  const selectedFormulation =
    rule.formulations.find((item) => item.id === input.formulationId) ??
    rule.formulations[0];

  if (inputErrorsFa.length > 0 || weightKg === null || ageMonths === null) {
    return {
      status: 'invalid-input',
      rule,
      selectedIndication,
      selectedFormulation,
      ageMonths,
      weightKg,
      ageBand: null,
      singleDose: null,
      dailyDose: null,
      intervalLabelFa: null,
      headlineFa: 'لطفاً وزن و سن معتبر کودک را وارد کنید',
      warningsFa: [],
      notesFa: [],
      referenceLabelFa: selectedIndication.referenceLabelFa,
      inputErrorsFa,
    };
  }

  const ageBand = getAgeBandInfo(ageMonths);
  const warningsFa: string[] = [...rule.generalWarningsFa];
  const plausibilityWarning = checkWeightAgePlausibility(weightKg, ageMonths);
  if (plausibilityWarning) {
    warningsFa.unshift(plausibilityWarning);
  }

  // Strict neonate safety gate (< 1 month) — never compute standard pediatric doses
  if (ageMonths < 1) {
    return {
      status: 'require-review',
      rule,
      selectedIndication,
      selectedFormulation,
      ageMonths,
      weightKg,
      ageBand,
      singleDose: null,
      dailyDose: null,
      intervalLabelFa: null,
      headlineFa: 'دوز نوزادان نیازمند بررسی تخصصی است (REQUIRE_REVIEW)',
      warningsFa: [
        'کودک زیر ۱ ماه (نوزاد) است. دوزینگ نوزادی بر اساس سن حاملگی و پس از تولد تعیین می‌شود و با فرمول‌های عمومی اطفال محاسبه نمی‌گردد.',
        ...warningsFa,
      ],
      notesFa: [
        'به پروتکل اختصاصی نوزادان (مانند Neofax / فوق‌تخصص نوزادان) مراجعه شود.',
      ],
      referenceLabelFa: selectedIndication.referenceLabelFa,
      inputErrorsFa: [],
    };
  }

  // Minimum age gate for the selected indication
  if (ageMonths < selectedIndication.minAgeMonths) {
    return {
      status: 'require-review',
      rule,
      selectedIndication,
      selectedFormulation,
      ageMonths,
      weightKg,
      ageBand,
      singleDose: null,
      dailyDose: null,
      intervalLabelFa: null,
      headlineFa: 'سن کودک پایین‌تر از حداقل مجاز این فرمول است (REQUIRE_REVIEW)',
      warningsFa: [selectedIndication.underAgeWarningFa, ...warningsFa],
      notesFa: selectedIndication.clinicalNotesFa,
      referenceLabelFa: selectedIndication.referenceLabelFa,
      inputErrorsFa: [],
    };
  }

  if (selectedFormulation.isConcentratedDrops) {
    warningsFa.unshift(
      'دقت مضاعف: فرآورده انتخاب‌شده «قطره غلیظ» است؛ حجم آن با شربت کاملاً متفاوت است و حتماً باید با قطره‌چکان مدرج همان محصول اندازه‌گیری شود.'
    );
  }

  // Mode 1: Age-band fixed dosing (e.g., Cetirizine, Loratadine, Desloratadine)
  if (selectedIndication.mode === 'age-band') {
    const step = selectedIndication.steps.find(
      (s) =>
        ageMonths >= s.minAgeMonths &&
        (s.maxAgeMonths === undefined || ageMonths <= s.maxAgeMonths)
    );
    if (!step) {
      return {
        status: 'require-review',
        rule,
        selectedIndication,
        selectedFormulation,
        ageMonths,
        weightKg,
        ageBand,
        singleDose: null,
        dailyDose: null,
        intervalLabelFa: null,
        headlineFa: 'رده سنی خارج از جدول تعریف‌شده است (REQUIRE_REVIEW)',
        warningsFa: [selectedIndication.underAgeWarningFa, ...warningsFa],
        notesFa: selectedIndication.clinicalNotesFa,
        referenceLabelFa: selectedIndication.referenceLabelFa,
        inputErrorsFa: [],
      };
    }

    const dailyDose: CalculatedDoseRange = {
      minMg: roundSafe(step.minDailyMg, 2),
      maxMg: roundSafe(step.maxDailyMg, 2),
      minVolumeOrUnits: convertMgToFormulation(step.minDailyMg, selectedFormulation),
      maxVolumeOrUnits: convertMgToFormulation(step.maxDailyMg, selectedFormulation),
      unitLabelFa: selectedFormulation.unitLabelFa,
      cappedBySingleMax: false,
      cappedByDailyMax: false,
    };

    const notesFa = step.noteFa
      ? [step.noteFa, ...selectedIndication.clinicalNotesFa]
      : [...selectedIndication.clinicalNotesFa];

    return {
      status: 'calculated',
      rule,
      selectedIndication,
      selectedFormulation,
      ageMonths,
      weightKg,
      ageBand,
      singleDose: dailyDose,
      dailyDose,
      intervalLabelFa: step.intervalLabelFa,
      headlineFa: `محدوده دوز بر اساس رده سنی (${ageBand.labelFa})`,
      warningsFa,
      notesFa,
      referenceLabelFa: selectedIndication.referenceLabelFa,
      inputErrorsFa: [],
    };
  }

  // Mode 2: Weight-based dosing (per-dose or per-day)
  let rawSingleMin: number;
  let rawSingleMax: number;
  let rawDailyMin: number;
  let rawDailyMax: number;

  if (selectedIndication.mode === 'weight-per-dose') {
    rawSingleMin = weightKg * selectedIndication.minMgPerKg;
    rawSingleMax = weightKg * selectedIndication.maxMgPerKg;
    rawDailyMin = rawSingleMin * selectedIndication.dosesPerDayMin;
    rawDailyMax = rawSingleMax * selectedIndication.dosesPerDayMax;
  } else {
    rawDailyMin = weightKg * selectedIndication.minMgPerKg;
    rawDailyMax = weightKg * selectedIndication.maxMgPerKg;
    rawSingleMin = rawDailyMin / selectedIndication.dosesPerDayMax;
    rawSingleMax = rawDailyMax / selectedIndication.dosesPerDayMin;
  }

  const cappedBySingleMax =
    rawSingleMax > selectedIndication.maxSingleMg ||
    rawSingleMin > selectedIndication.maxSingleMg;
  const cappedByDailyMax =
    rawDailyMax > selectedIndication.maxDailyMg ||
    rawDailyMin > selectedIndication.maxDailyMg;

  const finalSingleMin = Math.min(rawSingleMin, selectedIndication.maxSingleMg);
  const finalSingleMax = Math.min(rawSingleMax, selectedIndication.maxSingleMg);
  const finalDailyMin = Math.min(rawDailyMin, selectedIndication.maxDailyMg);
  const finalDailyMax = Math.min(rawDailyMax, selectedIndication.maxDailyMg);

  // Acetaminophen extra pediatric daily ceiling: 75 mg/kg/day (up to 4000 mg/day)
  const acetaminophenWeightCap =
    rule.drugKey === 'acetaminophen'
      ? Math.min(weightKg * 75, selectedIndication.maxDailyMg)
      : selectedIndication.maxDailyMg;
  const dailyWithExtraCapMin = Math.min(finalDailyMin, acetaminophenWeightCap);
  const dailyWithExtraCapMax = Math.min(finalDailyMax, acetaminophenWeightCap);
  const extraDailyCapped = finalDailyMax > acetaminophenWeightCap;

  if (cappedBySingleMax || cappedByDailyMax || extraDailyCapped) {
    warningsFa.unshift(
      'سقف دوز بزرگسال / حداکثر مجاز روزانه اعمال شد؛ مقدار محاسبه‌شده از حداکثر دوز مجاز فراتر نرفت.'
    );
  }

  const singleDose: CalculatedDoseRange = {
    minMg: roundSafe(finalSingleMin, 1),
    maxMg: roundSafe(finalSingleMax, 1),
    minVolumeOrUnits: convertMgToFormulation(finalSingleMin, selectedFormulation),
    maxVolumeOrUnits: convertMgToFormulation(finalSingleMax, selectedFormulation),
    unitLabelFa: selectedFormulation.unitLabelFa,
    cappedBySingleMax,
    cappedByDailyMax: cappedByDailyMax || extraDailyCapped,
  };

  const dailyDose: CalculatedDoseRange = {
    minMg: roundSafe(dailyWithExtraCapMin, 1),
    maxMg: roundSafe(dailyWithExtraCapMax, 1),
    minVolumeOrUnits: convertMgToFormulation(dailyWithExtraCapMin, selectedFormulation),
    maxVolumeOrUnits: convertMgToFormulation(dailyWithExtraCapMax, selectedFormulation),
    unitLabelFa: selectedFormulation.unitLabelFa,
    cappedBySingleMax,
    cappedByDailyMax: cappedByDailyMax || extraDailyCapped,
  };

  const notesFa = rule.componentNoteFa
    ? [rule.componentNoteFa, ...selectedIndication.clinicalNotesFa]
    : [...selectedIndication.clinicalNotesFa];

  return {
    status: 'calculated',
    rule,
    selectedIndication,
    selectedFormulation,
    ageMonths,
    weightKg,
    ageBand,
    singleDose,
    dailyDose,
    intervalLabelFa: selectedIndication.intervalLabelFa,
    headlineFa: `نتیجه محاسبه بر اساس وزن (${formatDoseNumber(weightKg)} کیلوگرم) و سن (${ageBand.labelFa})`,
    warningsFa,
    notesFa,
    referenceLabelFa: selectedIndication.referenceLabelFa,
    inputErrorsFa: [],
  };
}

export function buildPediatricSummaryText(
  result: PediatricCalculationResult
): string {
  if (result.status !== 'calculated' || !result.rule || !result.singleDose || !result.dailyDose) {
    return '';
  }
  const rangeStr = (min: number, max: number) =>
    min === max ? formatDoseNumber(min) : `${formatDoseNumber(min)} تا ${formatDoseNumber(max)}`;

  const lines = [
    `محاسبه کمکی دوز اطفال (نیازمند تأیید داروساز) — ${result.rule.displayNameFa}`,
    result.selectedIndication ? `اندیکاسیون: ${result.selectedIndication.labelFa}` : '',
    result.weightKg !== null && result.ageBand
      ? `مشخصات بیمار: وزن ${formatDoseNumber(result.weightKg)} کیلوگرم · گروه سنی: ${result.ageBand.labelFa}`
      : '',
    `دوز هر نوبت: ${rangeStr(result.singleDose.minMg, result.singleDose.maxMg)} میلی‌گرم` +
      (result.singleDose.minVolumeOrUnits !== undefined &&
      result.singleDose.maxVolumeOrUnits !== undefined &&
      result.singleDose.unitLabelFa
        ? ` (معادل ${rangeStr(result.singleDose.minVolumeOrUnits, result.singleDose.maxVolumeOrUnits)} ${result.singleDose.unitLabelFa})`
        : ''),
    `حداکثر / محدوده روزانه: ${rangeStr(result.dailyDose.minMg, result.dailyDose.maxMg)} میلی‌گرم در روز`,
    result.intervalLabelFa ? `فاصله مصرف: ${result.intervalLabelFa}` : '',
    result.selectedFormulation ? `فرآورده مبنای محاسبه: ${result.selectedFormulation.labelFa}` : '',
    'توجه: این خروجی پیشنهاد محاسباتی است و پیش از تحویل باید با برچسب روز و وضعیت بیمار توسط داروساز تأیید شود.',
  ].filter(Boolean);

  return lines.join('\n');
}
