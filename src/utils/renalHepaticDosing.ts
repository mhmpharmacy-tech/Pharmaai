import type { MedicationItem } from '../types/pharmacy';
import { formatDoseNumber, normalizeNumericInput } from './pediatricDosing';

export type BiologicalSex = 'male' | 'female';

export type RenalStage = 'normal' | 'mild' | 'moderate' | 'severe' | 'esrd';

export type ChildPughClass = 'none' | 'A' | 'B' | 'C';

export type AdjustmentStatus = 'standard' | 'adjust' | 'caution' | 'avoid' | 'review';

export type CrClWeightBasis = 'actual' | 'ideal' | 'adjusted';

export interface CrClInput {
  ageInput: string;
  weightInput: string;
  scrInput: string;
  heightInput?: string;
  sex: BiologicalSex;
}

export interface CrClResult {
  status: 'empty' | 'invalid' | 'ok';
  error?: string;
  crcl?: number;
  actualCrCl?: number;
  ibwKg?: number;
  adjBwKg?: number;
  weightUsedKg?: number;
  weightBasis?: CrClWeightBasis;
  weightBasisLabelFa?: string;
  stage?: RenalStage;
  stageLabelFa?: string;
  warnings: string[];
}

export interface OrganGuidance {
  status: AdjustmentStatus;
  statusLabelFa: string;
  guidance: string;
}

export interface DrugOrganProfile {
  drugId: string;
  hasCuratedRenal: boolean;
  hasCuratedHepatic: boolean;
  renal: OrganGuidance;
  hepatic: OrganGuidance;
  monographNote: string;
}

export const RENAL_STAGE_LABELS_FA: Readonly<Record<RenalStage, string>> = {
  normal: 'عملکرد کلیوی طبیعی (≥۹۰ mL/min)',
  mild: 'کاهش خفیف (۶۰ تا ۸۹ mL/min)',
  moderate: 'نارسایی متوسط (۳۰ تا ۵۹ mL/min)',
  severe: 'نارسایی شدید (۱۵ تا ۲۹ mL/min)',
  esrd: 'نارسایی پایانی کلیه / دیالیز (<۱۵ mL/min)',
};

export const CHILD_PUGH_OPTIONS: readonly { key: ChildPughClass; labelFa: string }[] = [
  { key: 'none', labelFa: 'طبیعی' },
  { key: 'A', labelFa: 'کلاس A (خفیف)' },
  { key: 'B', labelFa: 'کلاس B (متوسط)' },
  { key: 'C', labelFa: 'کلاس C (شدید)' },
];

export const ADJUSTMENT_STATUS_LABELS_FA: Readonly<Record<AdjustmentStatus, string>> = {
  standard: 'دوز معمول',
  adjust: 'نیازمند تعدیل دوز',
  caution: 'احتیاط و پایش',
  avoid: 'پرهیز / منع مصرف',
  review: 'نیازمند بررسی مرجع',
};

function parseNum(raw: string | undefined): number | null {
  if (!raw || !raw.trim()) return null;
  const normalized = normalizeNumericInput(raw);
  if (!normalized || !/^\d+(\.\d+)?$/.test(normalized)) return null;
  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

export function classifyRenalStage(crcl: number): RenalStage {
  if (crcl >= 90) return 'normal';
  if (crcl >= 60) return 'mild';
  if (crcl >= 30) return 'moderate';
  if (crcl >= 15) return 'severe';
  return 'esrd';
}

export function calculateCrCl(input: CrClInput): CrClResult {
  const hasAny =
    input.ageInput.trim().length > 0 ||
    input.weightInput.trim().length > 0 ||
    input.scrInput.trim().length > 0;

  if (!hasAny) {
    return { status: 'empty', warnings: [] };
  }

  const age = parseNum(input.ageInput);
  const weight = parseNum(input.weightInput);
  const scr = parseNum(input.scrInput);
  const heightRaw = input.heightInput?.trim() ?? '';
  const height = heightRaw ? parseNum(heightRaw) : null;

  if (age === null || weight === null || scr === null) {
    return {
      status: 'invalid',
      error: 'لطفاً سن، وزن و کراتینین سرم را به‌صورت عددی و کامل وارد کنید.',
      warnings: [],
    };
  }
  if (age < 18) {
    return {
      status: 'invalid',
      error: 'فرمول Cockcroft-Gault فقط برای بزرگسالان (≥۱۸ سال) معتبر است؛ در کودکان از فرمول Schwartz و نظر فوق‌تخصص استفاده شود.',
      warnings: [],
    };
  }
  if (age > 120) {
    return {
      status: 'invalid',
      error: 'سن واردشده خارج از محدوده معتبر بالینی (۱۸ تا ۱۲۰ سال) است.',
      warnings: [],
    };
  }
  if (weight < 25 || weight > 300) {
    return {
      status: 'invalid',
      error: 'وزن واردشده باید بین ۲۵ تا ۳۰۰ کیلوگرم باشد.',
      warnings: [],
    };
  }
  if (scr < 0.2 || scr > 20) {
    return {
      status: 'invalid',
      error: 'کراتینین سرم باید بین ۰.۲ تا ۲۰ mg/dL باشد.',
      warnings: [],
    };
  }
  if (heightRaw && (height === null || height < 120 || height > 230)) {
    return {
      status: 'invalid',
      error: 'قد (در صورت وارد کردن) باید بین ۱۲۰ تا ۲۳۰ سانتی‌متر باشد.',
      warnings: [],
    };
  }

  const sexFactor = input.sex === 'female' ? 0.85 : 1;
  const actualCrCl = ((140 - age) * weight) / (72 * scr) * sexFactor;

  let weightUsedKg = weight;
  let weightBasis: CrClWeightBasis = 'actual';
  let weightBasisLabelFa = 'وزن واقعی (Actual BW)';
  let ibwKg: number | undefined;
  let adjBwKg: number | undefined;
  const warnings: string[] = [];

  if (height !== null) {
    const heightIn = height / 2.54;
    const baseIbw = input.sex === 'male' ? 50 : 45.5;
    const rawIbw = baseIbw + 2.3 * (heightIn - 60);
    ibwKg = Math.max(30, rawIbw);

    if (weight < ibwKg) {
      weightUsedKg = weight;
      weightBasis = 'actual';
      weightBasisLabelFa = 'وزن واقعی (کمتر از IBW)';
    } else if (weight > ibwKg * 1.2) {
      adjBwKg = ibwKg + 0.4 * (weight - ibwKg);
      weightUsedKg = adjBwKg;
      weightBasis = 'adjusted';
      weightBasisLabelFa = 'وزن تعدیل‌شده (AdjBW — چاقی >۱۲۰٪ IBW)';
      warnings.push(
        `به‌دلیل وزن بیش از ۱۲۰٪ وزن ایده‌آل (${formatDoseNumber(ibwKg)} kg)، محاسبه اصلی با وزن تعدیل‌شده (${formatDoseNumber(adjBwKg)} kg) انجام شده است.`
      );
    } else {
      weightUsedKg = ibwKg;
      weightBasis = 'ideal';
      weightBasisLabelFa = 'وزن ایده‌آل (IBW)';
    }
  } else {
    warnings.push('برای بیماران دارای اضافه‌وزن یا لاغری شدید، وارد کردن قد جهت محاسبه IBW/AdjBW دقت بالینی را افزایش می‌دهد.');
  }

  if (age >= 65 && scr < 1) {
    warnings.push(
      'در سالمندان (≥۶۵ سال) با کراتینین پایین (<۱ mg/dL)، به‌دلیل کاهش توده عضلانی ممکن است فرمول Cockcroft-Gault عملکرد کلیه را بیش از واقع برآورد کند.'
    );
  }

  const crcl = ((140 - age) * weightUsedKg) / (72 * scr) * sexFactor;
  const stage = classifyRenalStage(crcl);

  warnings.push('این فرمول تنها در عملکرد کلیوی پایدار معتبر است (در نارسایی حاد کلیه یا AKI اتکا نشود).');

  return {
    status: 'ok',
    crcl: Math.round(crcl * 10) / 10,
    actualCrCl: Math.round(actualCrCl * 10) / 10,
    ibwKg: ibwKg !== undefined ? Math.round(ibwKg * 10) / 10 : undefined,
    adjBwKg: adjBwKg !== undefined ? Math.round(adjBwKg * 10) / 10 : undefined,
    weightUsedKg: Math.round(weightUsedKg * 10) / 10,
    weightBasis,
    weightBasisLabelFa,
    stage,
    stageLabelFa: RENAL_STAGE_LABELS_FA[stage],
    warnings,
  };
}

interface BandEntry {
  status: AdjustmentStatus;
  guidance: string;
}

interface CuratedOrganRule {
  renal?: (crcl: number) => BandEntry;
  hepatic?: (cp: ChildPughClass) => BandEntry;
}

const CURATED_RULES: Readonly<Record<string, CuratedOrganRule>> = {
  'db-metformin-500er': {
    renal: (c) => {
      if (c >= 60) return { status: 'standard', guidance: 'دوز معمول بدون تعدیل؛ پایش سالانه عملکرد کلیه.' };
      if (c >= 45) return { status: 'caution', guidance: 'پایش نزدیک‌تر عملکرد کلیه (هر ۳ تا ۶ ماه)؛ شروع محتاطانه.' };
      if (c >= 30) return { status: 'adjust', guidance: 'در eGFR/CrCl ۳۰ تا ۴۵ معمولاً شروع جدید توصیه نمی‌شود؛ در بیماران فعلی کاهش دوز به حداکثر ۱۰۰۰ mg/روز با پایش دقیق.' };
      return { status: 'avoid', guidance: 'منع مصرف مطلق در eGFR/CrCl کمتر از ۳۰ (خطر جدی اسیدوز لاکتیک).' };
    },
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'تعدیل لازم نیست.' }
        : cp === 'A'
          ? { status: 'caution', guidance: 'در بیماری کبدی فعال با احتیاط و پایش لاکتات/بیماری زمینه‌ای.' }
          : { status: 'avoid', guidance: 'در نارسایی متوسط تا شدید کبدی (Child-Pugh B/C) به‌دلیل خطر اسیدوز لاکتیک پرهیز شود.' },
  },
  'db-nitrofurantoin-100': {
    renal: (c) => {
      if (c >= 60) return { status: 'standard', guidance: 'قابل استفاده در عفونت ادراری بدون عارضه.' };
      if (c >= 30) return { status: 'caution', guidance: 'در CrCl ۳۰ تا ۵۹ با احتیاط کوتاه‌مدت در نبود گزینه مناسب‌تر.' };
      return { status: 'avoid', guidance: 'منع مصرف در CrCl زیر ۳۰ (عدم اثربخشی ادراری و افزایش سمیت سیستمیک).' };
    },
  },
  'db-amoxicillin-500': {
    renal: (c) => {
      if (c >= 30) return { status: 'standard', guidance: 'دوز معمول (هر ۸ تا ۱۲ ساعت).' };
      if (c >= 10) return { status: 'adjust', guidance: 'کاهش فاصله به ۲۵۰ تا ۵۰۰ میلی‌گرم هر ۱۲ ساعت (بر اساس شدت عفونت).' };
      return { status: 'adjust', guidance: '۲۵۰ تا ۵۰۰ میلی‌گرم هر ۲۴ ساعت؛ در همودیالیز دوز اضافه پس از جلسه با نظر پزشک.' };
    },
  },
  'db-coamoxiclav-625': {
    renal: (c) => {
      if (c >= 30) return { status: 'standard', guidance: 'دوز معمول قابل تجویز است.' };
      if (c >= 10) return { status: 'adjust', guidance: 'فرم ۱۰۰۰ میلی‌گرم (۸۷۵/۱۲۵) منع مصرف دارد؛ فرم ۶۲۵ هر ۱۲ ساعت (یا بر اساس شدت عفونت).' };
      return { status: 'adjust', guidance: 'فرم ۶۲۵ هر ۲۴ ساعت؛ در همودیالیز مطابق نظر پزشک عفونی/داروساز بالینی.' };
    },
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'تعدیل لازم نیست.' }
        : { status: 'caution', guidance: 'در بیماری کبدی با احتیاط و پایش آنزیم‌های کبدی/یرقان (خطر کلستاز).' },
  },
  'db-cefixime-400': {
    renal: (c) => {
      if (c >= 60) return { status: 'standard', guidance: '۴۰۰ میلی‌گرم روزانه بدون تغییر.' };
      if (c >= 21) return { status: 'adjust', guidance: 'کاهش دوز به حدود ۲۶۰ تا ۳۰۰ میلی‌گرم روزانه (۷۵٪ دوز معمول).' };
      return { status: 'adjust', guidance: 'کاهش دوز به ۲۰۰ میلی‌گرم روزانه (۵۰٪ دوز معمول).' };
    },
  },
  'db-ciprofloxacin-500': {
    renal: (c) => {
      if (c > 50) return { status: 'standard', guidance: 'دوز معمول بدون تعدیل.' };
      if (c >= 30) return { status: 'adjust', guidance: '۲۵۰ تا ۵۰۰ میلی‌گرم هر ۱۲ ساعت.' };
      return { status: 'adjust', guidance: '۲۵۰ تا ۵۰۰ میلی‌گرم هر ۱۸ ساعت (در دیالیز پس از جلسه).' };
    },
  },
  'db-levofloxacin-500': {
    renal: (c) => {
      if (c >= 50) return { status: 'standard', guidance: 'دوز معمول بدون تعدیل.' };
      if (c >= 20) return { status: 'adjust', guidance: 'دوز بارگیری کامل، سپس نصف دوز روزانه (یا افزایش فاصله به هر ۴۸ ساعت بر اساس اندیکاسیون ۷۵۰ mg).' };
      return { status: 'adjust', guidance: 'نیاز به کاهش قابل‌توجه دوز و افزایش فاصله به هر ۴۸ ساعت طبق بروشور اندیکاسیون.' };
    },
  },
  'db-clarithromycin-500': {
    renal: (c) => {
      if (c >= 30) return { status: 'standard', guidance: 'دوز معمول بدون تعدیل.' };
      return { status: 'adjust', guidance: 'کاهش دوز به نصف یا دو برابر کردن فاصله مصرف (حداکثر ۵۰۰ mg/روز در CrCl<30).' };
    },
  },
  'db-azithromycin-500': {
    renal: (c) =>
      c >= 10
        ? { status: 'standard', guidance: 'تعدیل دوز کلیوی لازم نیست.' }
        : { status: 'caution', guidance: 'در نارسایی شدید کلیوی (CrCl<10) با احتیاط مصرف شود.' },
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'تعدیل لازم نیست.' }
        : { status: 'caution', guidance: 'عمدتاً از مسیر صفراوی دفع می‌شود؛ در نارسایی کبدی با احتیاط و پایش علائم یرقان.' },
  },
  'db-cotrimoxazole-480': {
    renal: (c) => {
      if (c > 30) return { status: 'standard', guidance: 'دوز معمول با پایش پتاسیم.' };
      if (c >= 15) return { status: 'adjust', guidance: 'کاهش دوز به ۵۰٪ دوز معمول و پایش دقیق پتاسیم سرم.' };
      return { status: 'avoid', guidance: 'در CrCl<15 معمولاً توصیه نمی‌شود مگر در شرایط خاص بیمارستانی تحت نظر متخصص.' };
    },
  },
  'db-vancomycin-1000': {
    renal: (c) => {
      if (c >= 60) return { status: 'caution', guidance: 'دوز بر اساس وزن و پایش AUC/تراف سرمی (TDM).' };
      return { status: 'adjust', guidance: 'افزایش فاصله دوزدهی و تنظیم الزامی بر اساس سطح سرمی دارو و AUC با داروساز بالینی.' };
    },
  },
  'db-meropenem-1000': {
    renal: (c) => {
      if (c > 50) return { status: 'standard', guidance: 'دوز معمول هر ۸ ساعت.' };
      if (c >= 26) return { status: 'adjust', guidance: 'افزایش فاصله به هر ۱۲ ساعت (دوز واحد بر اساس شدت عفونت).' };
      if (c >= 10) return { status: 'adjust', guidance: 'نصف دوز واحد هر ۱۲ ساعت.' };
      return { status: 'adjust', guidance: 'نصف دوز واحد هر ۲۴ ساعت (تعدیل اختصاصی در دیالیز).' };
    },
  },
  'db-gentamicin-80': {
    renal: () => ({
      status: 'adjust',
      guidance: 'تعدیل دقیق دوز/فاصله بر اساس وزن، CrCl و پایش سطح سرمی (Peak/Trough) الزامی است؛ خطر جدی سمیت کلیوی و گوشی.',
    }),
  },
  'db-amikacin-500': {
    renal: () => ({
      status: 'adjust',
      guidance: 'تنظیم الزامی بر اساس CrCl و پایش سطح سرمی دارو (TDM)؛ در نارسایی شدید ترجیحاً از گزینه کم‌خطرتر استفاده شود.',
    }),
  },
  'db-metronidazole-250': {
    renal: (c) =>
      c >= 10
        ? { status: 'standard', guidance: 'تعدیل دوز کلیوی لازم نیست.' }
        : { status: 'adjust', guidance: 'در CrCl<10 معمولاً کاهش دوز روزانه به ۵۰٪ (یا هر ۱۲ ساعت) توصیه می‌شود.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'در Child-Pugh طبیعی تا خفیف معمولاً دوز معمول.' }
        : cp === 'B'
          ? { status: 'adjust', guidance: 'کاهش دوز به ۵۰٪ دوز معمول یا افزایش فاصله به دلیل متابولیسم کبدی.' }
          : { status: 'adjust', guidance: 'کاهش دوز تا ۵۰٪ و پایش دقیق سمیت عصبی/انسفالوپاتی.' },
  },
  'db-linezolid-600': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'تعدیل دوز کلیوی لازم نیست.' }
        : { status: 'caution', guidance: 'تعدیل روتین لازم نیست ولی به‌دلیل تجمع متابولیت‌ها، پایش نزدیک‌تر افت پلاکت توصیه می‌شود.' },
  },
  'db-enoxaparin-40': {
    renal: (c) => {
      if (c >= 30) return { status: 'standard', guidance: 'دوز معمول بر اساس اندیکاسیون و وزن.' };
      return { status: 'adjust', guidance: 'در CrCl<30: کاهش دوز درمانی به ۱ mg/kg هر ۲۴ ساعت و پروفیلاکسی به ۳۰ mg روزانه (یا انتخاب هپارین UFH).' };
    },
  },
  'db-rivaroxaban-15': {
    renal: (c) => {
      if (c >= 50) return { status: 'standard', guidance: 'دوز کامل (۲۰ mg روزانه در AF).' };
      if (c >= 15) return { status: 'adjust', guidance: 'در AF معمولاً کاهش به ۱۵ mg یک‌بار در روز همراه غذا (در VTE طبق بروشور بررسی شود).' };
      return { status: 'avoid', guidance: 'در CrCl<15 و دیالیز توصیه نمی‌شود.' };
    },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'تعدیل لازم نیست.' }
        : { status: 'avoid', guidance: 'در Child-Pugh B و C (یا بیماری کبدی همراه با کوآگولوپاتی) پرهیز شود.' },
  },
  'db-apixaban-5': {
    renal: (c) => {
      if (c >= 25) return { status: 'caution', guidance: 'در AF در صورت وجود ≥۲ معیار (سن≥۸۰، وزن≤۶۰، Cr≥۱.۵ mg/dL) دوز به ۲.۵ mg دو بار در روز کاهش می‌یابد.' };
      return { status: 'caution', guidance: 'در CrCl<25 شواهد محدود است؛ تصمیم با متخصص قلب/هماتولوژی.' };
    },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'تعدیل لازم نیست.' }
        : cp === 'B'
          ? { status: 'caution', guidance: 'در Child-Pugh B با احتیاط مصرف شود.' }
          : { status: 'avoid', guidance: 'در نارسایی شدید کبدی (Child-Pugh C) توصیه نمی‌شود.' },
  },
  'db-dabigatran-110': {
    renal: (c) => {
      if (c >= 50) return { status: 'standard', guidance: 'دوز معمول ۱۵۰ mg (یا ۱۱۰ mg در پرخطرهای خونریزی) دو بار در روز.' };
      if (c >= 30) return { status: 'adjust', guidance: 'ارزیابی کاهش دوز به ۱۱۰ mg دو بار در روز (بر اساس سن و تداخل P-gp).' };
      return { status: 'avoid', guidance: 'در CrCl<30 (اروپا/ایران) منع مصرف یا بسیار پرخطر است.' };
    },
  },
  'db-digoxin-025': {
    renal: (c) => {
      if (c >= 50) return { status: 'caution', guidance: 'پایش سطح سرمی و الکترولیت‌ها.' };
      return { status: 'adjust', guidance: 'کاهش دوز نگهدارنده یا مصرف یک‌روزدرمیان و پایش دقیق سطح سرمی دیگوکسین.' };
    },
  },
  'db-enalapril-10': {
    renal: (c) => {
      if (c >= 30) return { status: 'caution', guidance: 'پایش پتاسیم و کراتینین پس از شروع.' };
      return { status: 'adjust', guidance: 'شروع با دوز پایین‌تر (۲.۵ mg روزانه) و تیتر آهسته با پایش K+ و Cr.' };
    },
  },
  'db-lisinopril-10': {
    renal: (c) => {
      if (c >= 30) return { status: 'caution', guidance: 'پایش پتاسیم و کراتینین.' };
      if (c >= 10) return { status: 'adjust', guidance: 'کاهش دوز شروع به ۲.۵ تا ۵ mg روزانه (حداکثر تیتر محتاطانه).' };
      return { status: 'adjust', guidance: 'شروع با ۲.۵ mg روزانه تحت پایش نزدیک.' };
    },
  },
  'db-spironolactone-25': {
    renal: (c) => {
      if (c >= 50) return { status: 'caution', guidance: 'پایش پتاسیم در هفته اول و ماه اول.' };
      if (c >= 30) return { status: 'adjust', guidance: 'شروع دوز کم (۱۲.۵–۲۵ mg) و پایش مکرر پتاسیم سرم.' };
      return { status: 'avoid', guidance: 'در CrCl/eGFR<30 یا K+>5.2 معمولاً منع مصرف دارد (خطر هایپرکالمی مرگبار).' };
    },
  },
  'db-empagliflozin-10': {
    renal: (c) => {
      if (c >= 45) return { status: 'standard', guidance: 'دوز معمول قابل تجویز است.' };
      if (c >= 20) return { status: 'caution', guidance: 'برای کنترل قند اثربخشی کاهش می‌یابد اما در نارسایی قلبی و CKD دوز ۱۰ mg قابل استفاده است.' };
      return { status: 'avoid', guidance: 'در دیالیز و شروع جدید با eGFR<20 توصیه نمی‌شود.' };
    },
  },
  'db-sitagliptin-100': {
    renal: (c) => {
      if (c >= 45) return { status: 'standard', guidance: '۱۰۰ mg روزانه.' };
      if (c >= 30) return { status: 'adjust', guidance: '۵۰ mg یک‌بار در روز.' };
      return { status: 'adjust', guidance: '۲۵ mg یک‌بار در روز.' };
    },
  },
  'db-linagliptin-5': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل دوز کلیوی لازم نیست (۵ mg روزانه در همه مراحل).' }),
    hepatic: () => ({ status: 'standard', guidance: 'تعدیل دوز کبدی لازم نیست.' }),
  },
  'db-glibenclamide-5': {
    renal: (c) => {
      if (c >= 50) return { status: 'caution', guidance: 'احتیاط از نظر هیپوگلیسمی به‌ویژه در سالمندان.' };
      return { status: 'avoid', guidance: 'در CrCl<50 پرهیز شود (تجمع متابولیت فعال و افت قند شدید طولانی).' };
    },
  },
  'db-atorvastatin-20': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل دوز کلیوی لازم نیست.' }),
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'تعدیل لازم نیست.' }
        : { status: 'avoid', guidance: 'در بیماری فعال کبدی یا افزایش ماندگار ترانس‌آمینازها منع مصرف دارد.' },
  },
  'db-rosuvastatin-10': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'تعدیل لازم نیست.' }
        : { status: 'adjust', guidance: 'شروع با ۵ mg و حداکثر ۱۰ mg روزانه در CrCl<30.' },
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'تعدیل لازم نیست.' }
        : { status: 'avoid', guidance: 'در بیماری فعال کبدی منع مصرف دارد.' },
  },
  'db-acetaminophen-500': {
    renal: (c) =>
      c >= 10
        ? { status: 'standard', guidance: 'در مصرف کوتاه‌مدت دوز معمول؛ در CrCl<10 افزایش فاصله به هر ۶–۸ ساعت.' }
        : { status: 'adjust', guidance: 'حداقل فاصله هر ۸ ساعت بین دوزها رعایت شود.' },
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'حداکثر ۴ گرم در روز در بزرگسالان سالم.' }
        : cp === 'A'
          ? { status: 'adjust', guidance: 'کاهش سقف روزانه به ۲–۳ گرم در روز با نظر پزشک.' }
          : { status: 'adjust', guidance: 'حداکثر ۲ گرم در روز و پایش دقیق؛ در نارسایی حاد کبدی منع مصرف.' },
  },
  'db-ibuprofen-400': {
    renal: (c) => {
      if (c >= 60) return { status: 'caution', guidance: 'کوتاه‌ترین مدت با کمترین دوز مؤثر.' };
      if (c >= 30) return { status: 'avoid', guidance: 'در نارسایی متوسط کلیه ترجیحاً پرهیز شود (خطر AKI و احتباس مایع).' };
      return { status: 'avoid', guidance: 'پرهیز کامل در CrCl<30 (خطر شدید نارسایی حاد کلیه).' };
    },
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'دوز معمول کوتاه‌مدت.' }
        : { status: 'avoid', guidance: 'در سیروز و نارسایی کبدی پرهیز شود (خطر خونریزی گوارشی و سندرم هپاتورنال).' },
  },
  'db-gabapentin-300': {
    renal: (c) => {
      if (c >= 60) return { status: 'standard', guidance: 'دوز معمول (۹۰۰ تا ۳۶۰۰ mg/روز منقسم).' };
      if (c >= 30) return { status: 'adjust', guidance: 'کاهش سقف به ۶۰۰ تا ۱۸۰۰ mg/روز در ۲ نوبت.' };
      if (c >= 15) return { status: 'adjust', guidance: 'کاهش سقف به ۳۰۰ تا ۹۰۰ mg/روز.' };
      return { status: 'adjust', guidance: 'کاهش شدید دوز (۱۰۰ تا ۳۰۰ mg یک‌بار در روز) و دوز تکمیلی پس از دیالیز.' };
    },
  },
  'db-pregabalin-75': {
    renal: (c) => {
      if (c >= 60) return { status: 'standard', guidance: 'دوز معمول ۱۵۰ تا ۶۰۰ mg/روز.' };
      if (c >= 30) return { status: 'adjust', guidance: 'حداکثر ۳۰۰ mg/روز در ۲ تا ۳ دوز منقسم.' };
      if (c >= 15) return { status: 'adjust', guidance: 'حداکثر ۱۵۰ mg/روز در ۱ تا ۲ دوز.' };
      return { status: 'adjust', guidance: '۲۵ تا ۷۵ mg یک‌بار در روز (تعدیل پس از همودیالیز).' };
    },
  },
  'db-allopurinol-100': {
    renal: (c) => {
      if (c >= 60) return { status: 'caution', guidance: 'شروع دوز پایین (۱۰۰ mg) و تیتر بر اساس اسید اوریک.' };
      return { status: 'adjust', guidance: 'شروع با دوز کم (۵۰ mg روزانه در CKD مرحله ۴+) و تیتر بسیار آهسته جهت کاهش خطر سندرم حساسیت (DRESS/SJS).' };
    },
  },
  'db-colchicine-1': {
    renal: (c) => {
      if (c >= 50) return { status: 'standard', guidance: 'دوز معمول با پرهیز از مهارکننده‌های قوی CYP3A4.' };
      if (c >= 30) return { status: 'caution', guidance: 'پایش نزدیک سمیت گوارشی و عضلانی.' };
      return { status: 'adjust', guidance: 'کاهش دوز پروفیلاکسی (۰.۳–۰.۵ mg یک‌روزدرمیان)؛ پرهیز در ترکیب با کلاریترومایسین/سیکلوسپورین.' };
    },
  },
  'db-lithium-300': {
    renal: (c) => {
      if (c >= 50) return { status: 'caution', guidance: 'پایش سطح سرمی لیتیوم و کراتینین.' };
      if (c >= 10) return { status: 'adjust', guidance: 'کاهش ۲۵ تا ۵۰ درصدی دوز و پایش بسیار مکرر سطح سرمی.' };
      return { status: 'avoid', guidance: 'در نارسایی شدید/ESRD پرهیز یا تنها با نظر تخصصی و پایش روزانه سطح سرمی.' };
    },
  },
  'db-famotidine-40': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'در CrCl<50 کاهش دوز به ۵۰٪ یا مصرف یک‌روزدرمیان (خطر گیجی و دلیریوم در سالمندان).' },
  },
  'db-methotrexate-2.5': {
    renal: (c) => {
      if (c >= 50) return { status: 'caution', guidance: 'پایش منظم CBC و کلیه.' };
      if (c >= 30) return { status: 'adjust', guidance: 'کاهش قابل‌توجه دوز و پایش نزدیک سمیت خونی.' };
      return { status: 'avoid', guidance: 'پرهیز در CrCl<30 (خطر شدید سرکوب مغز استخوان).' };
    },
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'caution', guidance: 'پایش منظم LFT.' }
        : { status: 'avoid', guidance: 'در بیماری مزمن/فعال کبدی منع مصرف دارد.' },
  },
  'db-tramadol-50': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'دوز معمول با احتیاط.' }
        : { status: 'adjust', guidance: 'افزایش فاصله به هر ۱۲ ساعت و حداکثر ۲۰۰ mg در روز.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: '۵۰ mg هر ۱۲ ساعت در سیروز پیشرفته (خطر تجمع و تشنج).' },
  },
};

const GENERIC_TO_RULE_ID: Readonly<Record<string, string>> = {
  metformin: 'db-metformin-500er',
  'metformin hcl er': 'db-metformin-500er',
  nitrofurantoin: 'db-nitrofurantoin-100',
  amoxicillin: 'db-amoxicillin-500',
  'amoxicillin / clavulanate': 'db-coamoxiclav-625',
  cefixime: 'db-cefixime-400',
  ciprofloxacin: 'db-ciprofloxacin-500',
  levofloxacin: 'db-levofloxacin-500',
  clarithromycin: 'db-clarithromycin-500',
  azithromycin: 'db-azithromycin-500',
  'sulfamethoxazole / trimethoprim (tmp-smx)': 'db-cotrimoxazole-480',
  'co-trimoxazole': 'db-cotrimoxazole-480',
  vancomycin: 'db-vancomycin-1000',
  meropenem: 'db-meropenem-1000',
  gentamicin: 'db-gentamicin-80',
  amikacin: 'db-amikacin-500',
  metronidazole: 'db-metronidazole-250',
  linezolid: 'db-linezolid-600',
  enoxaparin: 'db-enoxaparin-40',
  rivaroxaban: 'db-rivaroxaban-15',
  apixaban: 'db-apixaban-5',
  dabigatran: 'db-dabigatran-110',
  digoxin: 'db-digoxin-025',
  enalapril: 'db-enalapril-10',
  lisinopril: 'db-lisinopril-10',
  spironolactone: 'db-spironolactone-25',
  empagliflozin: 'db-empagliflozin-10',
  sitagliptin: 'db-sitagliptin-100',
  linagliptin: 'db-linagliptin-5',
  glibenclamide: 'db-glibenclamide-5',
  'glibenclamide (glyburide)': 'db-glibenclamide-5',
  atorvastatin: 'db-atorvastatin-20',
  rosuvastatin: 'db-rosuvastatin-10',
  acetaminophen: 'db-acetaminophen-500',
  'acetaminophen (paracetamol)': 'db-acetaminophen-500',
  ibuprofen: 'db-ibuprofen-400',
  gabapentin: 'db-gabapentin-300',
  pregabalin: 'db-pregabalin-75',
  allopurinol: 'db-allopurinol-100',
  colchicine: 'db-colchicine-1',
  lithium: 'db-lithium-300',
  'lithium carbonate': 'db-lithium-300',
  famotidine: 'db-famotidine-40',
  methotrexate: 'db-methotrexate-2.5',
  tramadol: 'db-tramadol-50',
};

export function getOrganAdjustmentGuidance(
  medication: MedicationItem,
  crcl: number | null,
  childPugh: ChildPughClass
): DrugOrganProfile {
  const genericKey = medication.genericName.trim().toLowerCase().replace(/\s+/g, ' ');
  const direct = CURATED_RULES[medication.id];
  const mappedId = !direct ? GENERIC_TO_RULE_ID[genericKey] : undefined;
  const rule = direct ?? (mappedId ? CURATED_RULES[mappedId] : undefined);
  const resolvedId = direct ? medication.id : mappedId ?? medication.id;

  const monographNote = medication.dosing.renalHepaticAdjustment;

  let renal: OrganGuidance;
  if (rule?.renal && crcl !== null) {
    const band = rule.renal(crcl);
    renal = {
      status: band.status,
      statusLabelFa: ADJUSTMENT_STATUS_LABELS_FA[band.status],
      guidance: band.guidance,
    };
  } else if (crcl !== null) {
    renal = {
      status: 'review',
      statusLabelFa: ADJUSTMENT_STATUS_LABELS_FA.review,
      guidance: `برای این دارو جدول تعدیل عددی اختصاصی ثبت نشده است؛ متن مونوگراف و بروشور رسمی را بر اساس CrCl (${formatDoseNumber(crcl)} mL/min) بررسی کنید.`,
    };
  } else {
    renal = {
      status: 'review',
      statusLabelFa: 'در انتظار محاسبه CrCl',
      guidance: 'سن، وزن و کراتینین سرم را وارد کنید تا وضعیت تعدیل دوز کلیوی نمایش داده شود.',
    };
  }

  let hepatic: OrganGuidance;
  if (rule?.hepatic) {
    const band = rule.hepatic(childPugh);
    hepatic = {
      status: band.status,
      statusLabelFa: ADJUSTMENT_STATUS_LABELS_FA[band.status],
      guidance: band.guidance,
    };
  } else if (childPugh === 'none') {
    hepatic = {
      status: 'standard',
      statusLabelFa: 'کلاس طبیعی انتخاب شده',
      guidance: 'در عملکرد کبدی طبیعی تعدیل کبدی نیاز نیست؛ همواره بروشور دارو بررسی شود.',
    };
  } else {
    hepatic = {
      status: 'review',
      statusLabelFa: ADJUSTMENT_STATUS_LABELS_FA.review,
      guidance: `برای کلاس Child-Pugh ${childPugh} راهنمای عددی اختصاصی در بانک ثبت نشده است؛ متن مونوگراف و مرجع رسمی دارو را تطبیق دهید.`,
    };
  }

  return {
    drugId: resolvedId,
    hasCuratedRenal: Boolean(rule?.renal),
    hasCuratedHepatic: Boolean(rule?.hepatic),
    renal,
    hepatic,
    monographNote,
  };
}

export function getCuratedOrganRuleIds(): string[] {
  return Object.keys(CURATED_RULES);
}
