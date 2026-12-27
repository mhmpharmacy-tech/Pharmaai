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
  'db-warfarin-5': {
    renal: (c) =>
      c >= 30
        ? { status: 'caution', guidance: 'پایش منظم INR و خطر خونریزی.' }
        : { status: 'adjust', guidance: 'نیاز به دوز کمتر و پایش نزدیک‌تر INR در نارسایی کلیوی پیشرفته.' },
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'دوز بر اساس INR.' }
        : { status: 'avoid', guidance: 'افزایش شدید ریسک خونریزی به دلیل اختلال سنتز فاکتورهای انعقادی؛ احتیاط و پایش بسیار دقیق INR.' },
  },
  'db-clopidogrel-75': {
    renal: () => ({ status: 'standard', guidance: 'نیاز به تعدیل دوز کلیوی ندارد؛ پایش علائم خونریزی.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'در نارسایی شدید کبدی (Child-Pugh C) ممکن است فعال‌سازی پیش‌دارو کاهش و ریسک خونریزی افزایش یابد.' },
  },
  'db-amiodarone-200': {
    renal: () => ({ status: 'standard', guidance: 'دفع کلیوی ناچیز؛ تعدیل دوز کلیوی لازم نیست.' }),
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'caution', guidance: 'پایش منظم ALT/AST هر ۶ ماه.' }
        : { status: 'caution', guidance: 'تجمع در بافت کبد و خطر هپاتوتوکسیسیتی؛ تنها با نظر متخصص قلب و پایش نزدیک آنزیم‌های کبدی.' },
  },
  'db-ketorolac-10': {
    renal: (c) =>
      c >= 50
        ? { status: 'caution', guidance: 'حداکثر ۵ روز؛ پایش هیدراتاسیون و کراتینین.' }
        : { status: 'avoid', guidance: 'در نارسایی کلیوی متوسط تا شدید (یا CrCl<50) به دلیل ریسک آسیب حاد کلیوی منع مصرف دارد.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'caution', guidance: 'محدودیت حداکثر ۵ روز.' }
        : { status: 'avoid', guidance: 'پرهیز در سیروز و نارسایی پیشرفته کبدی (خطر خونریزی و سندرم هپاتورنال).' },
  },
  'db-valproate-500': {
    renal: () => ({ status: 'standard', guidance: 'نیاز به کاهش روتین دوز کلیوی نیست (در اورمی شدید افزایش جزء آزاد خون).' }),
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'caution', guidance: 'پایش ALT/AST و آمونیاک در صورت خواب‌آلودگی.' }
        : { status: 'avoid', guidance: 'در بیماری فعال یا شدید کبدی (Child-Pugh B/C) منع مصرف مطلق دارد.' },
  },
  'db-carbamazepine-200': {
    renal: (c) =>
      c >= 10
        ? { status: 'standard', guidance: 'دوز معمول؛ پایش سدیم سرم.' }
        : { status: 'adjust', guidance: 'کاهش دوز به ۷۵٪ در CrCl<10.' },
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'caution', guidance: 'پایش منظم LFT.' }
        : { status: 'avoid', guidance: 'متابولیسم عمده کبدی؛ در بیماری فعال/پیشرفته کبدی پرهیز شود.' },
  },
  'db-sacubitril-valsartan-97': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'دوز معمول با پایش پتاسیم و کراتینین.' }
        : { status: 'adjust', guidance: 'در CrCl<30 شروع با نصف دوز (۲۴/۲۶ mg دو بار در روز) و افزایش تدریجی.' },
    hepatic: (cp) => {
      if (cp === 'none' || cp === 'A') return { status: 'standard', guidance: 'دوز معمول.' };
      if (cp === 'B') return { status: 'adjust', guidance: 'شروع با ۲۴/۲۶ mg دو بار در روز.' };
      return { status: 'avoid', guidance: 'در Child-Pugh C توصیه نمی‌شود.' };
    },
  },
  'db-glimepiride-2': {
    renal: (c) =>
      c >= 30
        ? { status: 'caution', guidance: 'شروع با دوز پایین در سالمندان.' }
        : { status: 'adjust', guidance: 'شروع حداکثر ۱ mg روزانه و پایش دقیق هیپوگلیسمی؛ گزینه‌های ایمن‌تر کلیوی ترجیح داده می‌شوند.' },
  },
  'db-febuxostat-40': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'دوز معمول ۴۰ تا ۸۰ mg روزانه.' }
        : { status: 'adjust', guidance: 'در CrCl<30 حداکثر ۴۰ mg روزانه با پایش دقیق.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'داده محدود در Child-Pugh C؛ پایش ALT/AST.' },
  },
  'db-memantine-10': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'افزایش تدریجی تا ۱۰ mg دو بار در روز.' }
        : { status: 'adjust', guidance: 'در CrCl 5–29 حداکثر دوز ۵ mg دو بار در روز (۱۰ mg روزانه).' },
  },
  'db-tolterodine-2': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'دوز معمول ۲ mg دو بار در روز (یا ۴ mg آهسته‌رهش).' }
        : { status: 'adjust', guidance: 'کاهش به ۱ mg دو بار در روز (یا ۲ mg آهسته‌رهش).' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'کاهش به ۱ mg دو بار در روز در نارسایی قابل‌توجه کبدی.' },
  },
  'db-risedronate-35': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'دوز معمول ۳۵ mg هفتگی.' }
        : { status: 'avoid', guidance: 'در CrCl<30 توصیه نمی‌شود (تجمع دارو و ریسک آسیب کلیوی).' },
  },
  'db-nitroglycerin-04': {
    renal: () => ({ status: 'standard', guidance: 'نیاز به تعدیل دوز کلیوی ندارد؛ افت فشار وضعیتی پایش شود.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'در نارسایی شدید کبدی متابولیسم کندتر و خطر افت فشار بیشتر است.' },
  },
  'db-ticagrelor-90': {
    renal: () => ({ status: 'standard', guidance: 'نیاز به تعدیل دوز کلیوی ندارد (در دیالیز با احتیاط).' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : cp === 'B'
          ? { status: 'caution', guidance: 'افزایش سطح دارو؛ پایش علائم خونریزی.' }
          : { status: 'avoid', guidance: 'در نارسایی شدید کبدی (Child-Pugh C) منع مصرف دارد.' },
  },
  'db-ceftriaxone-1g': {
    renal: () => ({ status: 'standard', guidance: 'دفع دوگانه کلیوی-صفراوی؛ در نارسایی کلیوی تنها نیاز به تعدیل ندارد (سقف ۲ g در نارسایی هم‌زمان کبد و کلیه).' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'در نارسایی شدید کبدی همراه با نارسایی کلیه حداکثر ۲ g در روز.' },
  },
  'db-insulin-glargine-100': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'دوز بر اساس قند خون؛ کاهش نیاز به انسولین در CrCl پایین محتمل است.' }
        : { status: 'caution', guidance: 'کاهش کلیرنس انسولین در CrCl<50؛ کاهش ۱۰–۲۵٪ دوز و پایش دقیق افت قند.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'تیتر بر اساس قند خون.' }
        : { status: 'caution', guidance: 'در سیروز پیشرفته کاهش نیاز به انسولین و خطر هیپوگلیسمی.' },
  },
  'db-insulin-aspart-100': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'تیتر بر اساس قند خون و کربوهیدرات وعده.' }
        : { status: 'caution', guidance: 'افزایش نیمه‌عمر و خطر هیپوگلیسمی در CrCl<50؛ پایش مکرر قند خون.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'کاهش گلوکونئوژنز کبدی؛ خطر افت قند و نیاز به تعدیل دوز.' },
  },
  'db-insulin-nph': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'تیتر بر اساس قند خون.' }
        : { status: 'caution', guidance: 'خطر بالای هیپوگلیسمی شبانه در CrCl<50؛ کاهش تدریجی دوز.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'پایش دقیق قند خون و احتمال نیاز به دوز کمتر.' },
  },
  'db-insulin-regular': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'دوز بر اساس قند خون.' }
        : { status: 'caution', guidance: 'در نارسایی کلیه اثر طولانی‌تر می‌شود؛ پایش دقیق قند خون.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'پایش قند خون و احتمال کاهش نیاز به انسولین.' },
  },
  'db-methimazole-5': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل دوز کلیوی استاندارد ندارد.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول با پایش ALT/AST.' }
        : { status: 'caution', guidance: 'افزایش نیمه‌عمر در بیماری کبدی؛ دوز پایین‌تر و پایش دقیق آنزیم کبدی.' },
  },
  'db-propylthiouracil-50': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل دوز کلیوی نیاز نیست.' }),
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'با پایش علائم سمیت کبدی (هشدار جعبه سیاه FDA).' }
        : { status: 'avoid', guidance: 'در بیماری یا نارسایی کبدی از مصرف PTU پرهیز شود (خطر نارسایی فولمینانت کبدی).' },
  },
  'db-alendronate-70': {
    renal: (c) =>
      c >= 35
        ? { status: 'standard', guidance: 'دوز معمول ۷۰ mg هفتگی.' }
        : { status: 'avoid', guidance: 'در CrCl<35 توصیه نمی‌شود (تجمع دارو و داده ناکافی).' },
  },
  'db-alprazolam-05': {
    renal: () => ({ status: 'caution', guidance: 'شروع با دوز پایین در سالمندان و نارسایی شدید کلیه.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'در نارسایی متوسط/شدید کبدی کاهش ۵۰٪ دوز شروع (خطر آنسفالوپاتی و تجمع).' },
  },
  'db-clonazepam-1': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'دوز معمول با احتیاط در سالمندان.' }
        : { status: 'caution', guidance: 'تجمع متابولیت‌ها محتمل است؛ شروع با دوز پایین‌تر.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'avoid', guidance: 'در بیماری شدید کبدی منع مصرف یا پرهیز توصیه می‌شود (خطر انسفالوپاتی کبدی).' },
  },
  'db-zolpidem-10': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل دوز کلیوی ندارد؛ در سالمندان حداکثر ۵ mg.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول (۵–۱۰ mg).' }
        : cp === 'B'
          ? { status: 'adjust', guidance: 'حداکثر ۵ mg شبانه (تجمع و آرام‌بخشی طولانی).' }
          : { status: 'avoid', guidance: 'در Child-Pugh C پرهیز شود (خطر آنسفالوپاتی کبدی).' },
  },
  'db-sildenafil-50': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'دوز معمول ۵۰ mg در صورت نیاز.' }
        : { status: 'adjust', guidance: 'در CrCl<30 شروع با ۲۵ mg (افزایش سطح خونی).' },
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'در سیروز/نارسایی کبدی شروع با ۲۵ mg با احتیاط.' },
  },
  'db-tadalafil-20': {
    renal: (c) =>
      c >= 51
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : c >= 30
          ? { status: 'adjust', guidance: 'در CrCl 30–50 حداکثر ۱۰ mg هر ۴۸ ساعت (یا ۲.۵ mg روزانه).' }
          : { status: 'adjust', guidance: 'در CrCl<30 حداکثر ۵ mg هر ۷۲ ساعت؛ فرم روزانه توصیه نمی‌شود.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A' || cp === 'B'
        ? { status: 'adjust', guidance: 'در Child-Pugh A/B حداکثر ۱۰ mg در روز.' }
        : { status: 'avoid', guidance: 'در Child-Pugh C توصیه نمی‌شود.' },
  },
  'db-isotretinoin-20': {
    renal: () => ({ status: 'caution', guidance: 'تعدیل دقیق ندارد؛ در نارسایی شدید کلیه با دوز پایین شروع و پایش شود.' }),
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'پایش ALT/AST و تری‌گلیسیرید پایه و طی درمان.' }
        : { status: 'avoid', guidance: 'در بیماری/نارسایی کبدی منع مصرف یا پرهیز توصیه می‌شود.' },
  },
  'db-verapamil-80': {
    renal: () => ({ status: 'caution', guidance: 'پایش ECG و فشار خون؛ در نارسایی شدید کلیه شروع با دوز پایین‌تر.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'کاهش ۷۰٪ دوز در سیروز شدید (متابولیسم گذر اول کبدی بالا).' },
  },
  'db-itraconazole-100': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'فرم خوراکی دوز معمول.' }
        : { status: 'caution', guidance: 'در CrCl<30 فرم تزریقی منع مصرف دارد (تجمع سیکلودکسترین)؛ خوراکی با پایش.' },
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'پایش ALT/AST در درمان >۱ ماه.' }
        : { status: 'caution', guidance: 'افزایش نیمه‌عمر و خطر سمیت کبدی؛ بازنگری ضرورت مصرف.' },
  },
  'db-rifampin-300': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل دوز کلیوی نیاز نیست.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'پایش ALT/AST و بیلی‌روبین دوره‌ای.' }
        : { status: 'caution', guidance: 'تجمع دارو و تشدید خطر هپاتوتوکسیسیتی؛ تعدیل دوز و پایش نزدیک.' },
  },
  'db-lamotrigine-50': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'تیتر آهسته استاندارد.' }
        : { status: 'caution', guidance: 'در نارسایی شدید کلیه ممکن است دوز نگهدارنده کمتر لازم شود.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'تیتر استاندارد.' }
        : cp === 'B'
          ? { status: 'adjust', guidance: 'کاهش دوز شروع، تیتر و نگهدارنده حدود ۲۵٪.' }
          : { status: 'adjust', guidance: 'کاهش دوز حدود ۵۰٪ در Child-Pugh C.' },
  },
  'db-phenytoin-100': {
    renal: () => ({ status: 'caution', guidance: 'در اورمی/آلبومین پایین بخش آزاد افزایش می‌یابد؛ سطح آزاد پایش شود.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول با پایش سطح سرمی.' }
        : { status: 'adjust', guidance: 'کاهش متابولیسم کبدی؛ کاهش دوز و پایش سطح آزاد فنی‌توئین.' },
  },
  'db-diazepam-5': {
    renal: () => ({ status: 'caution', guidance: 'تجمع متابولیت‌های فعال؛ دوز پایین‌تر در نارسایی شدید کلیه.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'avoid', guidance: 'در Child-Pugh B/C پرهیز شود (تجمع شدید و خطر آنسفالوپاتی کبدی).' },
  },
  'db-lorazepam-1': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل دوز کلیوی استاندارد ندارد؛ در سالمندان دوز پایین.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A' || cp === 'B'
        ? { status: 'standard', guidance: 'متابولیسم گلوکورونیداسیون (امن‌تر در کبد).' }
        : { status: 'caution', guidance: 'در Child-Pugh C با دوز پایین و پایش هوشیاری.' },
  },
  'db-oxazepam-10': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل کلیوی ندارد.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A' || cp === 'B'
        ? { status: 'standard', guidance: 'گزینه ترجیحی در بیماری کبدی.' }
        : { status: 'caution', guidance: 'در Child-Pugh C با دوز حداقل.' },
  },
  'db-morphine-10': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'دوز معمول با پایش تنفس.' }
        : c >= 15
          ? { status: 'adjust', guidance: 'تجمع متابولیت M6G؛ کاهش ۲۵–۵۰٪ دوز و افزایش فاصله.' }
          : { status: 'avoid', guidance: 'در CrCl<15 پرهیز شود (خطر سمیت عصبی و تضعیف تنفسی).' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'کاهش ۵۰٪ دوز شروع و افزایش فاصله در سیروز.' },
  },
  'db-levodopa-carbidopa-250': {
    renal: () => ({ status: 'caution', guidance: 'داده محدود؛ تیتر بر اساس پاسخ حرکتی و فشار خون.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'پایش دقیق عوارض عصبی و افت فشار وضعیتی.' },
  },
  'db-theophylline-200': {
    renal: () => ({ status: 'standard', guidance: 'دفع عمدتاً کبدی؛ در نارسایی قلبی/سالمندان پایش سطح.' }),
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'پایش سطح سرمی.' }
        : { status: 'adjust', guidance: 'کاهش شدید دوز (تا ۵۰٪) و پایش مکرر سطح سرمی.' },
  },
  'db-potassium-chloride-600': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'دوز بر اساس پتاسیم سرم.' }
        : { status: 'avoid', guidance: 'در CrCl<50 و به‌ویژه <30 خطر هایپرکالمی کشنده؛ تنها با پایش دقیق و اندیکاسیون قطعی.' },
  },
  'db-ivabradine-5': {
    renal: (c) =>
      c >= 15
        ? { status: 'standard', guidance: 'تعدیل نیاز نیست.' }
        : { status: 'caution', guidance: 'داده ناکافی در CrCl<15.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A' || cp === 'B'
        ? { status: 'standard', guidance: 'دوز معمول با پایش ضربان قلب.' }
        : { status: 'avoid', guidance: 'در Child-Pugh C منع مصرف دارد.' },
  },
  'db-piperacillin-tazobactam-4.5': {
    renal: (c) =>
      c >= 40
        ? { status: 'standard', guidance: 'دوز معمول ۴.۵ g هر ۶–۸ ساعت.' }
        : c >= 20
          ? { status: 'adjust', guidance: 'کاهش به ۲.۲۵ g هر ۶ ساعت (یا ۳.۳۷۵ g در پنومونی بیمارستانی).' }
          : { status: 'adjust', guidance: 'کاهش به ۲.۲۵ g هر ۸ ساعت در CrCl<20.' },
  },
  'db-topiramate-50': {
    renal: (c) =>
      c >= 70
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'در CrCl<70 کاهش ۵۰٪ دوز شروع و نگهدارنده.' },
  },
  'db-olanzapine-5': {
    renal: () => ({ status: 'standard', guidance: 'نیاز به تعدیل کلیوی ندارد.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'شروع با ۵ mg روزانه و تیتر محتاطانه.' },
  },
  'db-risperidone-1': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'شروع با ۰.۵ mg دوبار در روز و افزایش آهسته.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'شروع با ۰.۵ mg دوبار در روز در نارسایی شدید کبدی.' },
  },
  'db-haloperidol-5': {
    renal: () => ({ status: 'caution', guidance: 'تعدیل دقیق ندارد؛ در سالمندان و نارسایی کلیه دوز پایین.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'کاهش دوز شروع در نارسایی کبدی و پایش QTc.' },
  },
  'db-bupropion-150': {
    renal: (c) =>
      c >= 90
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'کاهش دوز/تکرار در CrCl پایین (تجمع متابولیت و ریسک تشنج).' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : cp === 'B'
          ? { status: 'adjust', guidance: 'احتیاط در کاهش دوز/دفعات.' }
          : { status: 'adjust', guidance: 'در Child-Pugh C حداکثر ۱۵۰ mg یک روز در میان (XL) یا ۷۵ mg روزانه.' },
  },
  'db-ergotamine-caffeine': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'رعایت سقف هفتگی.' }
        : { status: 'avoid', guidance: 'در نارسایی شدید کلیه منع مصرف دارد (تشدید وازواسپاسم).' },
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'رعایت سقف مصرف.' }
        : { status: 'avoid', guidance: 'در بیماری کبدی منع مصرف دارد (سمیت ارگوتیسم).' },
  },
  'db-heparin-5000': {
    renal: () => ({ status: 'standard', guidance: 'ارجح بر LMWH در CrCl<30؛ پایش aPTT و پلاکت.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'پایش aPTT.' }
        : { status: 'caution', guidance: 'خطر بالای خونریزی در کوآگولوپاتی کبدی؛ پایش نزدیک.' },
  },
  'db-eplerenone-25': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'پایش پتاسیم سرم.' }
        : c >= 30
          ? { status: 'caution', guidance: 'کاهش دوز و پایش نزدیک پتاسیم/کراتینین.' }
          : { status: 'avoid', guidance: 'در CrCl<30 منع مصرف یا پرهیز (هایپرکالمی شدید).' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A' || cp === 'B'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'avoid', guidance: 'داده ناکافی در Child-Pugh C.' },
  },
  'db-liraglutide-6': {
    renal: () => ({ status: 'caution', guidance: 'نیاز به تعدیل دوز ندارد؛ پیشگیری از کم‌آبی در استفراغ/اسهال.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'تجربه محدود در نارسایی متوسط/شدید کبدی.' },
  },
  'db-azathioprine-50': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'پایش منظم CBC.' }
        : c >= 10
          ? { status: 'adjust', guidance: 'کاهش ۲۵٪ دوز (۷۵٪ دوز معمول).' }
          : { status: 'adjust', guidance: 'کاهش ۵۰٪ دوز در CrCl<10.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'پایش ALT/AST و CBC.' }
        : { status: 'caution', guidance: 'کاهش دوز و پایش دقیق سمیت کبدی.' },
  },
  'db-cyclosporine-100': {
    renal: () => ({ status: 'caution', guidance: 'نفروتوکسیک؛ کاهش دوز در افزایش کراتینین >۲۵٪ پایه و پایش سطح سرمی.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'پایش سطح سرمی.' }
        : { status: 'adjust', guidance: 'کاهش متابولیسم کبدی؛ کاهش دوز و پایش نزدیک سطح خونی.' },
  },
  'db-tacrolimus-1': {
    renal: () => ({ status: 'caution', guidance: 'نفروتوکسیک؛ تیتر بر اساس سطح Trough و کراتینین سرم.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'پایش سطح سرمی.' }
        : { status: 'adjust', guidance: 'در Child-Pugh C کاهش دوز شروع و پایش نزدیک سطح خونی.' },
  },
  'db-tamoxifen-20': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل دوز کلیوی نیاز نیست.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'پایش ALT/AST و علائم کبد چرب/کلستاز.' },
  },
  'db-nortriptyline-25': {
    renal: () => ({ status: 'caution', guidance: 'تجمع متابولیت در نارسایی شدید کلیه محتمل است؛ شروع با دوز پایین.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'شروع با دوز پایین و افزایش بسیار آهسته.' },
  },
  'db-methylphenidate-10': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل کلیوی ندارد.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'داده محدود؛ پایش فشار خون و نبض.' },
  },
  'db-desmopressin-01': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'دوز معمول با پایش سدیم.' }
        : { status: 'avoid', guidance: 'در CrCl<50 منع مصرف دارد (تجمع و خطر هیپوناترمی شدید).' },
  },
  'db-repaglinide-1': {
    renal: (c) =>
      c >= 40
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'شروع با ۰.۵ mg قبل از وعده غذایی (افزایش نیمه‌عمر).' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'تیتر آهسته با فواصل طولانی‌تر.' },
  },
  'db-interferon-beta-1a-30': {
    renal: () => ({ status: 'caution', guidance: 'داده محدود در نارسایی شدید کلیه.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'پایش ALT/AST.' }
        : { status: 'caution', guidance: 'قطع موقت یا کاهش دوز در افزایش شدید آنزیم‌های کبدی.' },
  },
  'db-erythropoietin-4000': {
    renal: () => ({ status: 'standard', guidance: 'کاربرد اصلی در نارسایی کلیه؛ تیتر بر اساس هموگلوبین (<۱۱ g/dL).' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'پایش دقیق هموگلوبین و فشار خون.' },
  },
  'db-pramipexole-018': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'دوز معمول (۰.۱۲۵ mg نمک ۳ بار در روز).' }
        : c >= 30
          ? { status: 'adjust', guidance: 'شروع با ۰.۱۲۵ mg دوبار در روز.' }
          : { status: 'adjust', guidance: 'در CrCl<30 فقط یک‌بار در روز با دوز پایین.' },
  },
  'db-amlodipine-valsartan-hctz-5-160-12.5': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'دوز معمول با پایش پتاسیم/کراتینین.' }
        : { status: 'avoid', guidance: 'در CrCl<30 توصیه نمی‌شود (بخش تیازید).' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'احتیاط در نارسایی شدید کبدی.' },
  },
  'db-metformin-glibenclamide-500-2.5': {
    renal: (c) =>
      c >= 45
        ? { status: 'standard', guidance: 'دوز معمول با پایش قند.' }
        : c >= 30
          ? { status: 'adjust', guidance: 'شروع جدید ممنوع؛ حداکثر ۱۰۰۰ mg متفورمین و پایش شدید هیپوگلیسمی.' }
          : { status: 'avoid', guidance: 'در eGFR<30 منع مصرف مطلق دارد!' },
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'avoid', guidance: 'در بیماری کبدی خطر اسیدوز لاکتیک و هیپوگلیسمی شدید.' },
  },
  'db-naloxone-04': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل دوز کلیوی استاندارد ندارد؛ تیتر بر اساس تنفس.' }),
    hepatic: () => ({ status: 'standard', guidance: 'تعدیل دوز کبدی ندارد؛ پایش دقیق بازگشت خواب‌آلودگی.' }),
  },
  'db-mycophenolate-500': {
    renal: (c) =>
      c >= 25
        ? { status: 'standard', guidance: 'دوز معمول پیوند.' }
        : { status: 'adjust', guidance: 'در GFR<25 حداکثر ۱ g دوبار در روز.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'پایش دقیق CBC و عوارض گوارشی.' },
  },
  'db-capecitabine-500': {
    renal: (c) =>
      c >= 51
        ? { status: 'standard', guidance: 'دوز استاندارد انکولوژی.' }
        : c >= 30
          ? { status: 'adjust', guidance: 'کاهش ۲۵٪ دوز شروع الزامی است!' }
          : { status: 'avoid', guidance: 'در CrCl<30 منع مصرف مطلق دارد.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'پایش بیلی‌روبین پیش از هر سیکل.' }
        : { status: 'caution', guidance: 'در افزایش بیلی‌روبین پایش شدید و تعدیل دوز توسط انکولوژیست.' },
  },
  'db-deferasirox-500': {
    renal: (c) =>
      c >= 60
        ? { status: 'standard', guidance: 'پایش ماهانه کراتینین.' }
        : c >= 40
          ? { status: 'adjust', guidance: 'کاهش دوز در صورت افت کلیوی (۵۰٪ در بزرگسالان).' }
          : { status: 'avoid', guidance: 'در eGFR<40 منع مصرف دارد.' },
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'پایش ماهانه ALT/AST.' }
        : cp === 'B'
          ? { status: 'adjust', guidance: 'کاهش ۵۰٪ دوز در Child-Pugh B.' }
          : { status: 'avoid', guidance: 'در Child-Pugh C منع مصرف دارد.' },
  },
  'db-pyridostigmine-60': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'دفع کلیوی؛ کاهش دوز و افزایش فاصله جهت پیشگیری از بحران کولینرژیک.' },
  },
  'db-misoprostol-200': {
    renal: (c) =>
      c >= 30
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'در عدم تحمل کاهش دوز به ۱۰۰ mcg.' },
  },
  'db-dimethyl-fumarate-240': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل دوز کلیوی ندارد.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'پایش ALT/AST.' }
        : { status: 'caution', guidance: 'داده محدود در نارسایی کبدی؛ پایش دقیق آنزیم کبدی.' },
  },
  'db-follitropin-alfa-75': {
    renal: () => ({ status: 'caution', guidance: 'پایش اختصاصی در مرکز ناباروری.' }),
    hepatic: () => ({ status: 'caution', guidance: 'پایش اختصاصی در مرکز ناباروری.' }),
  },
  'db-lidocaine-2': {
    renal: () => ({ status: 'standard', guidance: 'در نارسایی شدید کلیه پایش تجمع متابولیت در انفوزیون طولانی.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'adjust', guidance: 'کاهش ۵۰٪ دوز انفوزیون ضدآریتمی (متابولیسم کبدی بالا).' },
  },
  'db-propofol-10': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل دوز کلیوی ندارد؛ تیتر بر اساس پاسخ.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول بیمارستانی.' }
        : { status: 'caution', guidance: 'حساسیت بیشتر به افت فشار خون و آرام‌بخشی طولانی.' },
  },
  'db-albumin-20': {
    renal: () => ({ status: 'caution', guidance: 'در الیگوری/نارسایی کلیه پایش دقیق اضافه‌بار حجم.' }),
    hepatic: () => ({ status: 'standard', guidance: 'کاربرد اصلی در سیروز و پاراسنتز حجیم.' }),
  },
  'db-ivig-5g': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'هیدراتاسیون کافی پیش و پس از تزریق.' }
        : { status: 'caution', guidance: 'افزایش ریسک AKI؛ کاهش سرعت تزریق و انتخاب فرآورده بدون ساکارز.' },
  },
  'db-neostigmine-05': {
    renal: (c) =>
      c >= 50
        ? { status: 'standard', guidance: 'دوز معمول بیمارستانی.' }
        : { status: 'caution', guidance: 'طولانی‌شدن اثر دارو در نارسایی کلیه.' },
  },
  'db-rocuronium-10': {
    renal: () => ({ status: 'caution', guidance: 'داده محدود؛ ممکن است اثر کمی طولانی‌تر شود.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'caution', guidance: 'طولانی‌شدن محسوس بلوک عصبی-عضلانی (پایش TOF).' },
  },
  'db-atomoxetine-40': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل کلیوی ندارد.' }),
    hepatic: (cp) =>
      cp === 'none' || cp === 'A'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : cp === 'B'
          ? { status: 'adjust', guidance: 'کاهش ۵۰٪ دوز.' }
          : { status: 'adjust', guidance: 'کاهش ۷۵٪ دوز در Child-Pugh C.' },
  },
  'db-liothyronine-25': {
    renal: () => ({ status: 'standard', guidance: 'تعدیل کلیوی ندارد.' }),
    hepatic: () => ({ status: 'caution', guidance: 'شروع با دوز پایین در بیماری‌های قلبی یا کبدی شدید.' }),
  },
  'db-tetrabenazine-25': {
    renal: () => ({ status: 'caution', guidance: 'داده محدود؛ پایش عوارض عصبی.' }),
    hepatic: (cp) =>
      cp === 'none'
        ? { status: 'standard', guidance: 'دوز معمول.' }
        : { status: 'avoid', guidance: 'در هر درجه از نارسایی کبدی منع مصرف مطلق دارد!' },
  },
  'db-buserelin-05': {
    renal: () => ({ status: 'standard', guidance: 'تنظیم دوز استاندارد ندارد.' }),
    hepatic: () => ({ status: 'standard', guidance: 'تنظیم دوز استاندارد ندارد.' }),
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
  warfarin: 'db-warfarin-5',
  'warfarin sodium': 'db-warfarin-5',
  clopidogrel: 'db-clopidogrel-75',
  amiodarone: 'db-amiodarone-200',
  ketorolac: 'db-ketorolac-10',
  'sodium valproate': 'db-valproate-500',
  'sodium valproate / valproic acid': 'db-valproate-500',
  carbamazepine: 'db-carbamazepine-200',
  'sacubitril / valsartan': 'db-sacubitril-valsartan-97',
  glimepiride: 'db-glimepiride-2',
  febuxostat: 'db-febuxostat-40',
  memantine: 'db-memantine-10',
  tolterodine: 'db-tolterodine-2',
  risedronate: 'db-risedronate-35',
  'risedronate sodium': 'db-risedronate-35',
  nitroglycerin: 'db-nitroglycerin-04',
  ticagrelor: 'db-ticagrelor-90',
  ceftriaxone: 'db-ceftriaxone-1g',
  'insulin glargine': 'db-insulin-glargine-100',
  'insulin aspart': 'db-insulin-aspart-100',
  'insulin nph': 'db-insulin-nph',
  'insulin regular': 'db-insulin-regular',
  methimazole: 'db-methimazole-5',
  propylthiouracil: 'db-propylthiouracil-50',
  alendronate: 'db-alendronate-70',
  alprazolam: 'db-alprazolam-05',
  clonazepam: 'db-clonazepam-1',
  zolpidem: 'db-zolpidem-10',
  sildenafil: 'db-sildenafil-50',
  tadalafil: 'db-tadalafil-20',
  isotretinoin: 'db-isotretinoin-20',
  verapamil: 'db-verapamil-80',
  itraconazole: 'db-itraconazole-100',
  rifampin: 'db-rifampin-300',
  lamotrigine: 'db-lamotrigine-50',
  phenytoin: 'db-phenytoin-100',
  diazepam: 'db-diazepam-5',
  lorazepam: 'db-lorazepam-1',
  oxazepam: 'db-oxazepam-10',
  'morphine sulfate': 'db-morphine-10',
  morphine: 'db-morphine-10',
  'levodopa / carbidopa': 'db-levodopa-carbidopa-250',
  theophylline: 'db-theophylline-200',
  'potassium chloride': 'db-potassium-chloride-600',
  ivabradine: 'db-ivabradine-5',
  'piperacillin / tazobactam': 'db-piperacillin-tazobactam-4.5',
  topiramate: 'db-topiramate-50',
  olanzapine: 'db-olanzapine-5',
  risperidone: 'db-risperidone-1',
  haloperidol: 'db-haloperidol-5',
  bupropion: 'db-bupropion-150',
  'ergotamine / caffeine': 'db-ergotamine-caffeine',
  'heparin sodium (unfractionated)': 'db-heparin-5000',
  heparin: 'db-heparin-5000',
  eplerenone: 'db-eplerenone-25',
  liraglutide: 'db-liraglutide-6',
  azathioprine: 'db-azathioprine-50',
  cyclosporine: 'db-cyclosporine-100',
  tacrolimus: 'db-tacrolimus-1',
  tamoxifen: 'db-tamoxifen-20',
  nortriptyline: 'db-nortriptyline-25',
  methylphenidate: 'db-methylphenidate-10',
  desmopressin: 'db-desmopressin-01',
  repaglinide: 'db-repaglinide-1',
  'interferon beta-1a': 'db-interferon-beta-1a-30',
  'epoetin alfa (erythropoietin)': 'db-erythropoietin-4000',
  pramipexole: 'db-pramipexole-018',
  naloxone: 'db-naloxone-04',
  'mycophenolate mofetil': 'db-mycophenolate-500',
  capecitabine: 'db-capecitabine-500',
  deferasirox: 'db-deferasirox-500',
  pyridostigmine: 'db-pyridostigmine-60',
  misoprostol: 'db-misoprostol-200',
  'dimethyl fumarate': 'db-dimethyl-fumarate-240',
  'follitropin alfa': 'db-follitropin-alfa-75',
  lidocaine: 'db-lidocaine-2',
  propofol: 'db-propofol-10',
  'human albumin': 'db-albumin-20',
  neostigmine: 'db-neostigmine-05',
  'rocuronium bromide': 'db-rocuronium-10',
  atomoxetine: 'db-atomoxetine-40',
  'liothyronine sodium': 'db-liothyronine-25',
  tetrabenazine: 'db-tetrabenazine-25',
  'buserelin acetate': 'db-buserelin-05',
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
