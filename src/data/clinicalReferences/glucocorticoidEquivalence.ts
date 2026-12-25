/**
 * Systemic glucocorticoid dose equivalence reference and deterministic converter.
 *
 * Source: UpToDate — "Comparison of systemic glucocorticoid preparations"
 * (Graphic 64138 Version 24.0, ©2013 UpToDate; based on Goodman & Gilman 12th ed. 2011,
 * Liu et al. Allergy Asthma Clin Immunol 2013, Bancos et al. Lancet Diabetes Endocrinol 2015).
 *
 * Clinical safety boundary:
 * - Equivalent anti-inflammatory doses apply to ORAL or IV administration ONLY.
 * - Relative potency for intra-articular or intramuscular preparations varies considerably.
 * - Fludrocortisone is NOT used for anti-inflammatory equivalence.
 * - Verify conversion and tapering plans with current guidelines and the prescribing physician.
 */

import { normalizeNumericInput } from '../../utils/pediatricDosing';

export type GlucocorticoidClass = 'short-acting' | 'intermediate-acting' | 'long-acting' | 'mineralocorticoid';

export interface GlucocorticoidPreparation {
  id: string;
  nameFa: string;
  nameEn: string;
  drugClass: GlucocorticoidClass;
  durationHours: string;
  /** Anti-inflammatory equivalent dose in mg (null for fludrocortisone). */
  equivalentDoseMg: number | null;
  /** Anti-inflammatory activity relative to hydrocortisone (1). */
  antiInflammatoryActivity: string;
  mineralocorticoidNoteFa: string;
  mineralocorticoidNoteEn: string;
  replacementDoseNoteFa?: string;
}

export const GLUCOCORTICOID_SOURCE_META = {
  titleFa: 'مقایسه فرآورده‌های گلوکوکورتیکوئید سیستمیک',
  titleEn: 'Comparison of systemic glucocorticoid preparations',
  sourceName: 'UpToDate Graphic 64138 Version 24.0',
  year: 2013,
  caveatFa:
    'دوزهای معادل ضدالتهابی صرفاً برای تجویز خوراکی (PO) یا وریدی (IV) است. قدرت نسبی در تزریق عضلانی (IM) یا داخل مفصلی تفاوت چشمگیری دارد. منبع این جدول نسخه ۲۰۱۳ UpToDate است؛ پیش از تغییر رژیم بیمار با مرجع روز و پزشک تطبیق داده شود.',
  caveatEn:
    'Equivalent anti-inflammatory doses apply to oral or IV administration only. Relative potency for intra-articular or IM administration varies considerably. Source table is UpToDate ©2013 (Graphic 64138 v24.0); verify with current labeling and prescriber.',
} as const;

export const GLUCOCORTICOID_PREPARATIONS: GlucocorticoidPreparation[] = [
  {
    id: 'hydrocortisone',
    nameFa: 'هیدروکورتیزون (کورتیزول)',
    nameEn: 'Hydrocortisone (cortisol)',
    drugClass: 'short-acting',
    durationHours: '8–12',
    equivalentDoseMg: 20,
    antiInflammatoryActivity: '1',
    mineralocorticoidNoteFa: '۴۰ میلی‌گرم هیدروکورتیزون اثر مینرالوکورتیکوئیدی تقریباً معادل ۰.۱ میلی‌گرم فلودروکورتیزون دارد.',
    mineralocorticoidNoteEn: '40 mg hydrocortisone provides mineralocorticoid effect ≈ 0.1 mg fludrocortisone.',
  },
  {
    id: 'cortisone-acetate',
    nameFa: 'کورتیزون استات',
    nameEn: 'Cortisone acetate',
    drugClass: 'short-acting',
    durationHours: '8–12',
    equivalentDoseMg: 25,
    antiInflammatoryActivity: '0.8',
    mineralocorticoidNoteFa: '۵۰ میلی‌گرم کورتیزون استات اثر مینرالوکورتیکوئیدی تقریباً معادل ۰.۱ میلی‌گرم فلودروکورتیزون دارد.',
    mineralocorticoidNoteEn: '50 mg cortisone acetate provides mineralocorticoid effect ≈ 0.1 mg fludrocortisone.',
  },
  {
    id: 'prednisone',
    nameFa: 'پردنیزون',
    nameEn: 'Prednisone',
    drugClass: 'intermediate-acting',
    durationHours: '12–36',
    equivalentDoseMg: 5,
    antiInflammatoryActivity: '4',
    mineralocorticoidNoteFa: 'در دوز ضدالتهابی ۵۰ میلی‌گرم در روز یا بیشتر، اثر مینرالوکورتیکوئیدی تقریباً معادل ۰.۱ میلی‌گرم فلودروکورتیزون دارد.',
    mineralocorticoidNoteEn: 'At anti-inflammatory doses ≥50 mg/day, effect ≈ 0.1 mg fludrocortisone.',
  },
  {
    id: 'prednisolone',
    nameFa: 'پردنیزولون',
    nameEn: 'Prednisolone',
    drugClass: 'intermediate-acting',
    durationHours: '12–36',
    equivalentDoseMg: 5,
    antiInflammatoryActivity: '4',
    mineralocorticoidNoteFa: 'در دوز ضدالتهابی ۵۰ میلی‌گرم در روز یا بیشتر، اثر مینرالوکورتیکوئیدی تقریباً معادل ۰.۱ میلی‌گرم فلودروکورتیزون دارد.',
    mineralocorticoidNoteEn: 'At anti-inflammatory doses ≥50 mg/day, effect ≈ 0.1 mg fludrocortisone.',
  },
  {
    id: 'methylprednisolone',
    nameFa: 'متیل‌پردنیزولون',
    nameEn: 'Methylprednisolone',
    drugClass: 'intermediate-acting',
    durationHours: '12–36',
    equivalentDoseMg: 4,
    antiInflammatoryActivity: '5',
    mineralocorticoidNoteFa: 'اثر مینرالوکورتیکوئیدی ناچیز در دوزهای معمول.',
    mineralocorticoidNoteEn: 'Minimal mineralocorticoid activity at usual doses.',
  },
  {
    id: 'triamcinolone',
    nameFa: 'تریامسینولون',
    nameEn: 'Triamcinolone',
    drugClass: 'intermediate-acting',
    durationHours: '12–36',
    equivalentDoseMg: 4,
    antiInflammatoryActivity: '5',
    mineralocorticoidNoteFa: 'در دوزهای جایگزینی، فعالیت مینرالوکورتیکوئیدی بالینی مهم ندارد.',
    mineralocorticoidNoteEn: 'No clinically important mineralocorticoid activity at replacement doses.',
  },
  {
    id: 'dexamethasone',
    nameFa: 'دگزامتازون',
    nameEn: 'Dexamethasone',
    drugClass: 'long-acting',
    durationHours: '36–72',
    equivalentDoseMg: 0.75,
    antiInflammatoryActivity: '30',
    mineralocorticoidNoteFa: 'در دوزهای جایگزینی، فعالیت مینرالوکورتیکوئیدی بالینی مهم ندارد.',
    mineralocorticoidNoteEn: 'No clinically important mineralocorticoid activity at replacement doses.',
  },
  {
    id: 'betamethasone',
    nameFa: 'بتامتازون',
    nameEn: 'Betamethasone',
    drugClass: 'long-acting',
    durationHours: '36–72',
    equivalentDoseMg: 0.6,
    antiInflammatoryActivity: '30',
    mineralocorticoidNoteFa: 'در دوزهای جایگزینی، فعالیت مینرالوکورتیکوئیدی بالینی مهم ندارد.',
    mineralocorticoidNoteEn: 'No clinically important mineralocorticoid activity at replacement doses.',
  },
  {
    id: 'fludrocortisone',
    nameFa: 'فلودروکورتیزون',
    nameEn: 'Fludrocortisone',
    drugClass: 'mineralocorticoid',
    durationHours: '12–36',
    equivalentDoseMg: null,
    antiInflammatoryActivity: '10–15 (غیرضدالتهاب)',
    mineralocorticoidNoteFa: 'برای اثر ضدالتهابی مصرف نمی‌شود؛ دوز معمول جایگزینی مینرالوکورتیکوئیدی ۰.۱ تا ۰.۲ میلی‌گرم در روز است.',
    mineralocorticoidNoteEn: 'Not used as an anti-inflammatory agent; typical mineralocorticoid replacement dose is 0.1–0.2 mg.',
    replacementDoseNoteFa: '0.1–0.2 mg',
  },
];

export const GLUCOCORTICOID_MINERALOCORTICOID_NOTES = [
  {
    fa: 'در دوزهای جایگزینی، تریامسینولون، دگزامتازون و بتامتازون فعالیت مینرالوکورتیکوئیدی بالینی مهمی ندارند.',
    en: 'At replacement doses, triamcinolone, dexamethasone, and betamethasone have no clinically important mineralocorticoid activity.',
  },
  {
    fa: '۴۰ میلی‌گرم هیدروکورتیزون و ۵۰ میلی‌گرم کورتیزون استات اثر مینرالوکورتیکوئیدی تقریباً معادل ۰.۱ میلی‌گرم فلودروکورتیزون ایجاد می‌کنند.',
    en: '40 mg hydrocortisone and 50 mg cortisone acetate provide mineralocorticoid effect ≈ 0.1 mg fludrocortisone.',
  },
  {
    fa: 'پردنیزون یا پردنیزولون با دوز ضدالتهابی ≥۵۰ میلی‌گرم در روز اثر مینرالوکورتیکوئیدی تقریباً معادل ۰.۱ میلی‌گرم فلودروکورتیزون دارند.',
    en: 'Prednisone or prednisolone ≥50 mg/day provides mineralocorticoid effect ≈ 0.1 mg fludrocortisone.',
  },
] as const;

export const GLUCOCORTICOID_CLASS_LABELS: Record<GlucocorticoidClass, { fa: string; en: string }> = {
  'short-acting': { fa: 'کوتاه‌اثر', en: 'Short-acting' },
  'intermediate-acting': { fa: 'متوسط‌اثر', en: 'Intermediate-acting' },
  'long-acting': { fa: 'طولانی‌اثر', en: 'Long-acting' },
  mineralocorticoid: { fa: 'مینرالوکورتیکوئید', en: 'Mineralocorticoid' },
};

export interface GlucocorticoidConversionResult {
  status: 'converted' | 'invalid-input' | 'review-required';
  from: GlucocorticoidPreparation | null;
  to: GlucocorticoidPreparation | null;
  inputDoseMg: number | null;
  equivalentDoseMg: number | null;
  hydrocortisoneEquivalentMg: number | null;
  ratio: number | null;
  messageFa: string;
  messageEn: string;
}

function roundToPrecision(val: number, maxDecimals = 2): number {
  const factor = 10 ** maxDecimals;
  return Math.round((val + Number.EPSILON) * factor) / factor;
}

export function convertGlucocorticoidDose(
  fromId: string,
  toId: string,
  rawDose: string | number
): GlucocorticoidConversionResult {
  const from = GLUCOCORTICOID_PREPARATIONS.find((p) => p.id === fromId) ?? null;
  const to = GLUCOCORTICOID_PREPARATIONS.find((p) => p.id === toId) ?? null;

  if (!from || !to) {
    return {
      status: 'invalid-input',
      from,
      to,
      inputDoseMg: null,
      equivalentDoseMg: null,
      hydrocortisoneEquivalentMg: null,
      ratio: null,
      messageFa: 'فرآورده مبدا یا مقصد انتخاب نشده است.',
      messageEn: 'Source or target preparation is not selected.',
    };
  }

  if (from.equivalentDoseMg === null || to.equivalentDoseMg === null) {
    return {
      status: 'review-required',
      from,
      to,
      inputDoseMg: null,
      equivalentDoseMg: null,
      hydrocortisoneEquivalentMg: null,
      ratio: null,
      messageFa:
        'فلودروکورتیزون برای اثر ضدالتهابی تبدیل نمی‌شود (REQUIRE_REVIEW). فقط برای جایگزینی مینرالوکورتیکوئید (۰.۱ تا ۰.۲ mg/روز) استفاده می‌شود.',
      messageEn:
        'Fludrocortisone is not converted for anti-inflammatory equivalence (REQUIRE_REVIEW). Typical mineralocorticoid replacement is 0.1–0.2 mg/day.',
    };
  }

  const normalized = normalizeNumericInput(rawDose);
  if (!normalized || !/^\d+(\.\d+)?$/.test(normalized)) {
    return {
      status: 'invalid-input',
      from,
      to,
      inputDoseMg: null,
      equivalentDoseMg: null,
      hydrocortisoneEquivalentMg: null,
      ratio: null,
      messageFa: 'لطفاً دوز عددی معتبر (بزرگ‌تر از صفر) بر حسب میلی‌گرم وارد کنید.',
      messageEn: 'Enter a valid positive dose in milligrams.',
    };
  }

  const inputDoseMg = Number(normalized);
  if (!Number.isFinite(inputDoseMg) || inputDoseMg <= 0 || inputDoseMg > 10000) {
    return {
      status: 'invalid-input',
      from,
      to,
      inputDoseMg: null,
      equivalentDoseMg: null,
      hydrocortisoneEquivalentMg: null,
      ratio: null,
      messageFa: 'مقدار دوز باید بزرگ‌تر از صفر و حداکثر ۱۰۰۰۰ میلی‌گرم باشد.',
      messageEn: 'Dose must be greater than 0 and at most 10,000 mg.',
    };
  }

  const ratio = to.equivalentDoseMg / from.equivalentDoseMg;
  const rawEquivalent = inputDoseMg * ratio;
  const hydrocortisoneEq = inputDoseMg * (20 / from.equivalentDoseMg);

  return {
    status: 'converted',
    from,
    to,
    inputDoseMg,
    equivalentDoseMg: roundToPrecision(rawEquivalent, rawEquivalent < 1 ? 3 : 2),
    hydrocortisoneEquivalentMg: roundToPrecision(hydrocortisoneEq, 1),
    ratio: roundToPrecision(ratio, 4),
    messageFa: `دوز معادل ضدالتهابی (PO/IV) — نیازمند تأیید داروساز و پزشک، به‌ویژه در مصرف طولانی‌مدت یا قطع تدریجی.`,
    messageEn: `Equivalent anti-inflammatory dose (PO/IV) — verify with pharmacist and prescriber, especially for chronic therapy or tapering.`,
  };
}
