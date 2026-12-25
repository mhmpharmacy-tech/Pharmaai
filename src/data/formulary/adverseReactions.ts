import type { MedicationItem } from '../../types/pharmacy';

export type AdrSeverity = 'common' | 'serious';

/**
 * Standard CIOMS pharmacovigilance frequency bands.
 * `unknown` is used whenever exact percentage data is not curated — never invent numbers.
 */
export type CiomsFrequencyBand =
  | 'very_common'
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'very_rare'
  | 'unknown';

export type AdrOrganSystem =
  | 'گوارشی'
  | 'کبدی'
  | 'کلیوی'
  | 'قلبی-عروقی'
  | 'عصبی و روانی'
  | 'خونی و انعقادی'
  | 'پوستی و ایمنی'
  | 'تنفسی'
  | 'متابولیک و غدد'
  | 'عضلانی-اسکلتی'
  | 'ادراری-تناسلی'
  | 'چشمی و گوشی'
  | 'عمومی';

export interface AdverseDrugReaction {
  readonly id: string;
  readonly reaction: string;
  readonly severity: AdrSeverity;
  readonly frequencyBand: CiomsFrequencyBand;
  readonly incidenceLabel: string;
  /** Numeric midpoint/upper proxy strictly for sorting and subtle bar scale (0–100), or -1 when unknown. */
  readonly incidenceSortValue: number;
  readonly system: AdrOrganSystem;
  readonly clinicalAction: string;
  readonly sourceKind: 'curated_reference' | 'label_classified_unknown';
}

export interface AdrProfile {
  readonly drugId: string;
  readonly hasCuratedIncidence: boolean;
  readonly referenceNote: string;
  readonly items: readonly AdverseDrugReaction[];
}

export const CIOMS_BAND_LABELS_FA: Readonly<Record<CiomsFrequencyBand, string>> = {
  very_common: 'بسیار رایج (≥۱۰٪)',
  common: 'رایج (۱٪ تا ۱۰٪)',
  uncommon: 'غیررایج (۰.۱٪ تا ۱٪)',
  rare: 'نادر (۰.۰۱٪ تا ۰.۱٪)',
  very_rare: 'بسیار نادر (<۰.۰۱٪)',
  unknown: 'نامشخص (نیازمند تطبیق)',
};

const BAND_DEFAULT_SORT: Readonly<Record<CiomsFrequencyBand, number>> = {
  very_common: 15,
  common: 5,
  uncommon: 0.5,
  rare: 0.05,
  very_rare: 0.005,
  unknown: -1,
};

type RawAdr = {
  r: string;
  sev: AdrSeverity;
  band: CiomsFrequencyBand;
  pct: string;
  pctVal: number;
  sys: AdrOrganSystem;
  act: string;
};

function expand(drugId: string, rows: readonly RawAdr[]): AdverseDrugReaction[] {
  return rows.map((row, idx) => ({
    id: `${drugId}-adr-${idx + 1}`,
    reaction: row.r,
    severity: row.sev,
    frequencyBand: row.band,
    incidenceLabel: row.pct,
    incidenceSortValue: row.pctVal ?? BAND_DEFAULT_SORT[row.band],
    system: row.sys,
    clinicalAction: row.act,
    sourceKind: 'curated_reference',
  }));
}

/**
 * Curated CIOMS incidence ranges aligned with FDA DailyMed / SmPC / Lexicomp standard reference bands.
 * All entries remain subject to independent pharmacist review against the active product label.
 */
const CURATED_RAW: Record<string, readonly RawAdr[]> = {
  'db-acetaminophen-500': [
    { r: 'تهوع یا ناراحتی خفیف معده', sev: 'common', band: 'common', pct: '۱–۱۰٪', pctVal: 5, sys: 'گوارشی', act: 'مصرف همراه غذا؛ در صورت تداوم بررسی شود.' },
    { r: 'سردرد یا بی‌خوابی خفیف', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'عصبی و روانی', act: 'پایش مصرف‌کننده؛ معمولاً گذرا است.' },
    { r: 'افزایش آنزیم‌های کبدی (در دوز بالا یا مصرف طولانی)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'کبدی', act: 'بررسی سقف دوز روزانه (۴ گرم؛ کمتر در بیماری کبدی) و ALT/AST.' },
    { r: 'سمیت حاد کبدی و نکروز کبدی (بیش‌مصرفی)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'کبدی', act: 'مراجعه فوری به اورژانس؛ ارزیابی سطح استامینوفن و N-استیل‌سیستئین.' },
    { r: 'واکنش شدید پوستی (SJS / TEN / AGEP)', sev: 'serious', band: 'very_rare', pct: '<۰.۰۱٪', pctVal: 0.008, sys: 'پوستی و ایمنی', act: 'قطع فوری دارو با بروز تاول یا راش منتشر و ارجاع اورژانسی.' },
  ],
  'db-ibuprofen-400': [
    { r: 'سوءهاضمه، سوزش معده و تهوع', sev: 'common', band: 'very_common', pct: '۱۰–۱۶٪', pctVal: 13, sys: 'گوارشی', act: 'مصرف همراه غذا و بررسی نیاز به محافظت معده در پرخطرها.' },
    { r: 'سرگیجه یا سردرد', sev: 'common', band: 'common', pct: '۳–۹٪', pctVal: 6, sys: 'عصبی و روانی', act: 'پایش فشار خون و وضعیت هیدراتاسیون.' },
    { r: 'راش خفیف پوستی یا خارش', sev: 'common', band: 'common', pct: '۱–۳٪', pctVal: 2, sys: 'پوستی و ایمنی', act: 'در صورت گسترش یا بروز کهیر/تورم قطع دارو.' },
    { r: 'زخم یا خونریزی گوارشی (مدفوع سیاه / استفراغ خونی)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.6, sys: 'گوارشی', act: 'قطع فوری دارو و مراجعه اورژانسی؛ پرهیز در سابقه زخم پپتیک.' },
    { r: 'آسیب حاد کلیوی، احتباس مایع و افزایش فشار خون', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'کلیوی', act: 'پایش کراتینین، ادرار و فشار خون به‌ویژه با ACEi/ARB و دیورتیک.' },
    { r: 'حوادث ترومبوتیک قلبی-عروقی یا آسم/برونکواسپاسم', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'قلبی-عروقی', act: 'استفاده از کمترین دوز مؤثر برای کوتاه‌ترین مدت.' },
  ],
  'db-naproxen-500': [
    { r: 'سوزش سر دل، سوءهاضمه و درد شکم', sev: 'common', band: 'very_common', pct: '۱۰–۱۵٪', pctVal: 12.5, sys: 'گوارشی', act: 'مصرف با غذا و یک لیوان آب؛ اجتناب از دراز کشیدن فوری.' },
    { r: 'سردرد، سرگیجه یا خواب‌آلودگی', sev: 'common', band: 'common', pct: '۳–۹٪', pctVal: 6, sys: 'عصبی و روانی', act: 'احتیاط در رانندگی در صورت خواب‌آلودگی.' },
    { r: 'ادم محیطی خفیف', sev: 'common', band: 'common', pct: '۱–۹٪', pctVal: 4, sys: 'قلبی-عروقی', act: 'پایش وزن و فشار خون در بیماران قلبی و کلیوی.' },
    { r: 'خونریزی یا پرفوراسیون گوارشی', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.6, sys: 'گوارشی', act: 'قطع فوری و ارزیابی اورژانسی.' },
    { r: 'نارسایی حاد کلیوی یا واکنش آنافیلاکتیک', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'کلیوی', act: 'قطع دارو و پایش عملکرد کلیه.' },
  ],
  'db-aspirin-80': [
    { r: 'تحریک معده، سوءهاضمه و تهوع', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6.5, sys: 'گوارشی', act: 'مصرف فرم انتریک‌کوتد یا همراه غذا؛ بررسی نیاز به PPI در پرخطرها.' },
    { r: 'کبودی آسان یا خونریزی جزئی لثه/بینی', sev: 'common', band: 'common', pct: '۱–۱۰٪', pctVal: 5, sys: 'خونی و انعقادی', act: 'پایش شدت و تداوم خونریزی.' },
    { r: 'خونریزی گوارشی ماژور یا زخم پپتیک', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'گوارشی', act: 'قطع با هماهنگی پزشک در صورت ملنا یا افت هموگلوبین.' },
    { r: 'خونریزی داخل جمجمه‌ای', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'عصبی و روانی', act: 'سردرد ناگهانی شدید یا نقص عصبی نیازمند اورژانس فوری.' },
    { r: 'برونکواسپاسم ناشی از آسپرین / سندرم ری در کودکان', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.04, sys: 'تنفسی', act: 'منع مصرف در کودکان و نوجوانان مبتلا به تب ویروسی.' },
  ],
  'db-amoxicillin-500': [
    { r: 'اسهال خفیف تا متوسط', sev: 'common', band: 'common', pct: '۲–۱۰٪', pctVal: 6, sys: 'گوارشی', act: 'مایعات کافی؛ در صورت اسهال خونی یا تب بررسی کولیت C. diff.' },
    { r: 'تهوع یا استفراغ', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'گوارشی', act: 'مصرف همراه غذا تحمل گوارشی را بهتر می‌کند.' },
    { r: 'راش ماکولوپاپولار پوستی (شایع‌تر در مونونوکلئوز)', sev: 'common', band: 'common', pct: '۱–۷٪', pctVal: 4, sys: 'پوستی و ایمنی', act: 'تمایز راش غیرآلرژیک از کهیر/آلرژی واقعی بتالاکتام.' },
    { r: 'کولیت ناشی از کلستریدیوئیدس دیفیسیل', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.06, sys: 'گوارشی', act: 'قطع آنتی‌بیوتیک و بررسی آزمایشگاهی مدفوع.' },
    { r: 'آنافیلاکسی، آنژیوادم یا واکنش شدید پوستی (SJS/TEN)', sev: 'serious', band: 'rare', pct: '<۰.۰۵٪', pctVal: 0.02, sys: 'پوستی و ایمنی', act: 'مراجعه فوری اورژانس و ثبت حساسیت دائمی در پرونده.' },
  ],
  'db-coamoxiclav-625': [
    { r: 'اسهال (وابسته به دوز کلاولانات)', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 20, sys: 'گوارشی', act: 'مصرف دقیقاً در ابتدای غذا؛ استفاده صحیح از نسبت آموکسی/کلاولانات.' },
    { r: 'تهوع و دل‌پیچه', sev: 'common', band: 'common', pct: '۳–۹٪', pctVal: 6, sys: 'گوارشی', act: 'مصرف همراه وعده غذایی و هیدراتاسیون کافی.' },
    { r: 'کاندیدیازیس دهانی یا واژینال', sev: 'common', band: 'common', pct: '۱–۹٪', pctVal: 4, sys: 'پوستی و ایمنی', act: 'درمان ضدقارچ موضعی/خوراکی در صورت نیاز.' },
    { r: 'آسیب کبدی کلستاتیک / یرقان', sev: 'serious', band: 'uncommon', pct: '۰.۰۱–۰.۲٪', pctVal: 0.1, sys: 'کبدی', act: 'قطع فوری دارو با زردی پوست/چشم یا ادرار تیره و ثبت در سابقه.' },
    { r: 'کولیت C. diff یا واکنش آنافیلاکتیک شدید', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'گوارشی', act: 'قطع فوری دارو و ارزیابی اورژانسی.' },
  ],
  'db-azithromycin-500': [
    { r: 'اسهال یا مدفوع شل', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6.5, sys: 'گوارشی', act: 'مایعات کافی؛ بررسی کولیت در صورت تداوم یا خونریزی.' },
    { r: 'تهوع و درد شکم', sev: 'common', band: 'common', pct: '۳–۷٪', pctVal: 5, sys: 'گوارشی', act: 'مصرف همراه غذا در صورت تحریک معده.' },
    { r: 'سردرد یا سرگیجه خفیف', sev: 'common', band: 'common', pct: '۱–۳٪', pctVal: 2, sys: 'عصبی و روانی', act: 'معمولاً گذرا و خفیف است.' },
    { r: 'طولانی شدن فاصله QT و آریتمی تورساد دو پوآنت', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'قلبی-عروقی', act: 'احتیاط در بیماران قلبی، هیپوکالمی و هم‌زمانی با سایر داروهای QT.' },
    { r: 'هپاتیت/یرقان کلستاتیک یا آنافیلاکسی', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.03, sys: 'کبدی', act: 'قطع فوری دارو و بررسی بالینی.' },
  ],
  'db-clarithromycin-500': [
    { r: 'طعم تلخ یا فلزی در دهان (دیسگوژیا)', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6.5, sys: 'گوارشی', act: 'اطمینان‌بخشی به بیمار؛ پس از پایان دوره برطرف می‌شود.' },
    { r: 'اسهال، تهوع و سوءهاضمه', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6, sys: 'گوارشی', act: 'مصرف با غذا برای فرم آهسته‌رهش؛ بررسی شدت اسهال.' },
    { r: 'سردرد و بی‌خوابی', sev: 'common', band: 'common', pct: '۱–۴٪', pctVal: 2.5, sys: 'عصبی و روانی', act: 'پایش در صورت تداوم.' },
    { r: 'طولانی شدن QT و آریتمی بطنی', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.3, sys: 'قلبی-عروقی', act: 'پرهیز در ترکیب با سایر داروهای طولانی‌کننده QT یا هیپوکالمی.' },
    { r: 'سمیت شدید ناشی از تداخل CYP3A4 (رابدومیولیز با استاتین‌ها)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'عضلانی-اسکلتی', act: 'بازبینی کامل نسخه و قطع موقت استاتین پرخطر طی دوره.' },
  ],
  'db-cefixime-400': [
    { r: 'اسهال (معمولاً خفیف)', sev: 'common', band: 'very_common', pct: '۱۰–۱۶٪', pctVal: 13, sys: 'گوارشی', act: 'مصرف مایعات؛ پایش علائم کولیت C. diff در اسهال طولانی.' },
    { r: 'درد شکم، نفخ و تهوع', sev: 'common', band: 'common', pct: '۳–۹٪', pctVal: 6, sys: 'گوارشی', act: 'مصرف همراه غذا تحمل گوارشی را بهتر می‌کند.' },
    { r: 'سردرد یا سرگیجه', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'عصبی و روانی', act: 'پایش؛ اغلب گذرا است.' },
    { r: 'کولیت پسودوممبرانوس (C. diff)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.06, sys: 'گوارشی', act: 'قطع آنتی‌بیوتیک و بررسی آزمایشگاهی فوری.' },
    { r: 'واکنش حساسیتی شدید / آنافیلاکسی / SJS', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.03, sys: 'پوستی و ایمنی', act: 'قطع فوری و مراجعه اورژانسی.' },
  ],
  'db-ciprofloxacin-500': [
    { r: 'تهوع و اسهال', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6, sys: 'گوارشی', act: 'فاصله ۲ تا ۶ ساعته از کلسیم/آهن/آنتی‌اسیدها رعایت شود.' },
    { r: 'سرگیجه، سردرد یا بی‌خوابی', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'عصبی و روانی', act: 'احتیاط در رانندگی و سالمندان.' },
    { r: 'تاندونیت یا پارگی تاندون (به‌ویژه آشیل)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۰.۴٪', pctVal: 0.25, sys: 'عضلانی-اسکلتی', act: 'قطع فوری دارو با اولین درد یا تورم تاندون؛ پرهیز با کورتیکواستروئید.' },
    { r: 'نوروپاتی محیطی یا تغییرات خلقی شدید', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'عصبی و روانی', act: 'قطع دارو و جایگزینی آنتی‌بیوتیک با نظر پزشک.' },
    { r: 'طولانی شدن QT یا آنوریسم/دایسکشن آئورت', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.03, sys: 'قلبی-عروقی', act: 'پرهیز در بیماران پرخطر عروقی و آریتمی.' },
  ],
  'db-metronidazole-250': [
    { r: 'تهوع و طعم فلزی در دهان', sev: 'common', band: 'very_common', pct: '۱۰–۱۲٪', pctVal: 11, sys: 'گوارشی', act: 'مصرف همراه غذا و پرهیز کامل از الکل طی درمان و تا ۷۲ ساعت بعد.' },
    { r: 'سردرد یا سرگیجه', sev: 'common', band: 'common', pct: '۳–۹٪', pctVal: 6, sys: 'عصبی و روانی', act: 'پایش؛ معمولاً با پایان دوره برطرف می‌شود.' },
    { r: 'تیره شدن ادرار (بی‌خطر)', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'ادراری-تناسلی', act: 'اطمینان‌بخشی به بیمار جهت تمایز از هماتوری.' },
    { r: 'نوروپاتی محیطی (گزگز دست و پا) یا تشنج', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.06, sys: 'عصبی و روانی', act: 'قطع دارو در صورت بروز بی‌حسی یا علائم مخچه‌ای.' },
    { r: 'سندرم کوکین هپاتوتوکسیک یا واکنش دی‌سولفیرام با الکل', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.03, sys: 'کبدی', act: 'آموزش پرهیز از الکل و بررسی آنزیم‌های کبدی در نارسایی کبدی.' },
  ],
  'db-cotrimoxazole-480': [
    { r: 'تهوع، استفراغ و بی‌اشتهایی', sev: 'common', band: 'common', pct: '۳–۸٪', pctVal: 5.5, sys: 'گوارشی', act: 'مصرف با مایعات فراوان و همراه غذا.' },
    { r: 'راش پوستی یا حساسیت به نور', sev: 'common', band: 'common', pct: '۳–۷٪', pctVal: 5, sys: 'پوستی و ایمنی', act: 'قطع دارو در صورت بروز راش منتشر، تب یا زخم مخاطی.' },
    { r: 'افزایش پتاسیم سرم (هایپرکالمی)', sev: 'serious', band: 'common', pct: '۱–۱۰٪', pctVal: 5, sys: 'متابولیک و غدد', act: 'پایش پتاسیم به‌ویژه در سالمندان، CKD و هم‌زمانی با ACEi/ARB.' },
    { r: 'سرکوب مغز استخوان (ترومبوسیتوپنی / آگرانولوسیتوز)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.06, sys: 'خونی و انعقادی', act: 'بررسی CBC با تب، گلودرد یا کبودی بی‌دلیل.' },
    { r: 'واکنش شدید پوستی (SJS / TEN / DRESS)', sev: 'serious', band: 'rare', pct: '<۰.۰۵٪', pctVal: 0.02, sys: 'پوستی و ایمنی', act: 'قطع فوری دارو و مراجعه اورژانسی.' },
  ],
  'db-vancomycin-1000': [
    { r: 'سندرم گرگرفتگی ناشی از انفوزیون (Red Man)', sev: 'common', band: 'very_common', pct: '۱۰–۴۰٪', pctVal: 20, sys: 'پوستی و ایمنی', act: 'کاهش سرعت انفوزیون (حداقل ۶۰–۱۲۰ دقیقه) و آنتی‌هیستامین طبق پروتکل.' },
    { r: 'فلبیت محل تزریق یا تهوع', sev: 'common', band: 'common', pct: '۵–۱۰٪', pctVal: 7.5, sys: 'عمومی', act: 'رقیق‌سازی مناسب و تعویض مسیر وریدی.' },
    { r: 'سمیت کلیوی (نفروتوکسیسیتی)', sev: 'serious', band: 'very_common', pct: '۵–۲۰٪', pctVal: 12, sys: 'کلیوی', act: 'پایش مداوم کراتینین و AUC/تراف سرمی؛ پرهیز از ترکیب با پیپراسیلین-تازوباکتام یا آمینوگلیکوزید.' },
    { r: 'سمیت گوشی (کاهش شنوایی / وزوز گوش)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'چشمی و گوشی', act: 'پایش شنوایی و سطح سرمی دارو.' },
    { r: 'نوتروپنی یا DRESS', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'خونی و انعقادی', act: 'کنترل CBC هفتگی در درمان طولانی.' },
  ],
  'db-linezolid-600': [
    { r: 'اسهال، تهوع و سردرد', sev: 'common', band: 'common', pct: '۴–۱۰٪', pctVal: 7, sys: 'گوارشی', act: 'پایش تحمل گوارشی؛ بررسی کولیت در اسهال شدید.' },
    { r: 'افت پلاکت (ترومبوسیتوپنی، به‌ویژه بیش از ۲ هفته)', sev: 'serious', band: 'common', pct: '۲–۱۰٪', pctVal: 6, sys: 'خونی و انعقادی', act: 'کنترل هفتگی CBC و قطع/تغییر دارو در افت قابل‌توجه پلاکت.' },
    { r: 'سندرم سروتونین (هم‌زمان با SSRI/SNRI)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'عصبی و روانی', act: 'پرهیز از هم‌زمانی با داروهای سروتونرژیک؛ پایش تب، کلونوس و بی‌قراری.' },
    { r: 'نوروپاتی بینایی یا محیطی و اسیدوز لاکتیک', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.06, sys: 'عصبی و روانی', act: 'ارزیابی دید در مصرف بیش از ۲۸ روز و قطع با علائم نوروپاتی.' },
  ],
  'db-warfarin-5': [
    { r: 'کبودی خفیف یا خونریزی جزئی مخاطی', sev: 'common', band: 'very_common', pct: '۱۰–۲۰٪', pctVal: 15, sys: 'خونی و انعقادی', act: 'بررسی INR و مرور داروهای جدید یا مکمل‌های گیاهی.' },
    { r: 'تهوع یا ریزش موی خفیف', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'گوارشی', act: 'اطمینان‌بخشی و پایش وضعیت کلی.' },
    { r: 'خونریزی ماژور (گوارشی، ادراری یا داخل جمجمه‌ای)', sev: 'serious', band: 'common', pct: '۱–۳٪', pctVal: 2, sys: 'خونی و انعقادی', act: 'مراجعه فوری اورژانسی؛ بررسی INR و نیاز به ویتامین K یا PCC.' },
    { r: 'نکروز پوستی ناشی از وارفارین / سندرم انگشت بنفش', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.04, sys: 'پوستی و ایمنی', act: 'قطع فوری دارو و شروع آنتی‌کواگولان جایگزین.' },
  ],
  'db-heparin-5000': [
    { r: 'کبودی یا خونریزی محل تزریق', sev: 'common', band: 'common', pct: '۵–۱۰٪', pctVal: 7.5, sys: 'خونی و انعقادی', act: 'پایش محل تزریق و تنظیم بر اساس aPTT.' },
    { r: 'افزایش خفیف آنزیم‌های کبدی', sev: 'common', band: 'common', pct: '۵–۱۰٪', pctVal: 6, sys: 'کبدی', act: 'معمولاً گذرا و بدون علامت است.' },
    { r: 'خونریزی ماژور داخلی یا گوارشی', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'خونی و انعقادی', act: 'قطع انفوزیون و بررسی پروتامین سولفات طبق پروتکل.' },
    { r: 'ترومبوسیتوپنی ناشی از هپارین (HIT)', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2, sys: 'خونی و انعقادی', act: 'پایش پلاکت هر ۲–۳ روز؛ قطع فوری در افت >۵۰٪ یا ترومبوز جدید.' },
    { r: 'هایپرکالمی یا پوکی استخوان (در مصرف طولانی)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'متابولیک و غدد', act: 'پایش پتاسیم و بررسی تراکم استخوان در مصرف طولانی.' },
  ],
  'db-enoxaparin-40': [
    { r: 'کبودی و هماتوم محل تزریق', sev: 'common', band: 'very_common', pct: '۱۰–۱۵٪', pctVal: 12, sys: 'خونی و انعقادی', act: 'تزریق صحیح در بافت چربی شکم و عدم ماساژ دادن محل.' },
    { r: 'خونریزی ماژور یا کاهش هموگلوبین', sev: 'serious', band: 'common', pct: '۱–۴٪', pctVal: 2.5, sys: 'خونی و انعقادی', act: 'تنظیم دوز در CrCl<30 و مراجعه فوری با علائم خونریزی.' },
    { r: 'ترومبوسیتوپنی ناشی از هپارین (HIT)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.3, sys: 'خونی و انعقادی', act: 'پایش پلاکت؛ خطر کمتر از هپارین غیرقطعه اما نیازمند هوشیاری.' },
    { r: 'هماتوم اپیدورال/نخاعی (هم‌زمان با بی‌حسی نورآکسیال)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'عصبی و روانی', act: 'رعایت دقیق زمان‌بندی تزریق با پروسیجر نخاعی.' },
  ],
  'db-rivaroxaban-15': [
    { r: 'کبودی پوست یا خونریزی خفیف بینی/لثه', sev: 'common', band: 'common', pct: '۵–۱۰٪', pctVal: 7.5, sys: 'خونی و انعقادی', act: 'پایش بالینی؛ پرهیز از NSAID خودسرانه.' },
    { r: 'سرگیجه یا ناراحتی گوارشی', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'گوارشی', act: 'دوزهای ۱۵ و ۲۰ میلی‌گرم حتماً همراه غذا مصرف شوند.' },
    { r: 'خونریزی ماژور (به‌ویژه گوارشی)', sev: 'serious', band: 'common', pct: '۱–۴٪', pctVal: 2.5, sys: 'خونی و انعقادی', act: 'قطع دارو و ارجاع فوری اورژانسی.' },
    { r: 'ترومبوز بازگشتی در صورت قطع ناگهانی', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'قلبی-عروقی', act: 'عدم قطع خودسرانه بدون جایگزینی ضدانعقاد.' },
  ],
  'db-apixaban-5': [
    { r: 'کبودی یا خونریزی جزئی', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6, sys: 'خونی و انعقادی', act: 'بررسی تداخل‌های ضدپلاکتی و NSAID.' },
    { r: 'تهوع خفیف', sev: 'common', band: 'common', pct: '۱–۳٪', pctVal: 2, sys: 'گوارشی', act: 'مصرف مستقل یا همراه غذا.' },
    { r: 'خونریزی ماژور (گوارشی یا داخل جمجمه‌ای)', sev: 'serious', band: 'common', pct: '۱–۳٪', pctVal: 1.8, sys: 'خونی و انعقادی', act: 'مراجعه فوری به اورژانس؛ تنظیم دوز بر اساس سن، وزن و کراتینین.' },
  ],
  'db-clopidogrel-75': [
    { r: 'کبودی و خونریزی خفیف مخاطی', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6.5, sys: 'خونی و انعقادی', act: 'اطلاع قبل از هر اقدام دندان‌پزشکی یا جراحی.' },
    { r: 'سوءهاضمه یا درد شکم', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'گوارشی', act: 'در صورت نیاز به PPI، پنتوپرازول به امپرازول ارجح است.' },
    { r: 'خونریزی ماژور گوارشی یا داخل جمجمه‌ای', sev: 'serious', band: 'common', pct: '۱–۳٪', pctVal: 1.8, sys: 'خونی و انعقادی', act: 'ارجاع فوری اورژانسی.' },
    { r: 'پورپورای ترومبوتیک ترومبوسیتوپنیک (TTP)', sev: 'serious', band: 'very_rare', pct: '<۰.۰۱٪', pctVal: 0.005, sys: 'خونی و انعقادی', act: 'تب، زردی، پورپورا و گیجی نیازمند اقدام اورژانسی فوری.' },
  ],
  'db-atorvastatin-20': [
    { r: 'درد عضلانی خفیف (میالژی)', sev: 'common', band: 'common', pct: '۲–۱۰٪', pctVal: 6, sys: 'عضلانی-اسکلتی', act: 'تمایز درد عضلانی بی‌خطر از میوپاتی؛ بررسی CK در درد منتشر.' },
    { r: 'اسهال، یبوست یا سوءهاضمه', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'گوارشی', act: 'پایش؛ اغلب در هفته‌های اول خفیف است.' },
    { r: 'افزایش گذرای آنزیم‌های کبدی (ALT/AST)', sev: 'common', band: 'common', pct: '۰.۵–۳٪', pctVal: 1.5, sys: 'کبدی', act: 'تکرار تست در صورت افزایش >۳ برابر حد طبیعی.' },
    { r: 'میوپاتی شدید و رابدومیولیز', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.04, sys: 'عضلانی-اسکلتی', act: 'قطع فوری دارو با ضعف شدید عضله یا ادرار تیره؛ پرهیز با کلاریترومایسین.' },
    { r: 'دیابت نوع ۲ جدید (افزایش خفیف HbA1c)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'متابولیک و غدد', act: 'پایش قند خون؛ منافع قلبی-عروقی معمولاً بیشتر است.' },
  ],
  'db-rosuvastatin-10': [
    { r: 'سردرد و درد عضلانی خفیف', sev: 'common', band: 'common', pct: '۲–۹٪', pctVal: 5.5, sys: 'عضلانی-اسکلتی', act: 'پایش شدت درد و سطح CK در صورت لزوم.' },
    { r: 'تهوع یا ضعف خفیف', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'گوارشی', act: 'معمولاً گذرا است.' },
    { r: 'رابدومیولیز یا پروتئینوری گذرا (به‌ویژه ۴۰ میلی‌گرم)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'عضلانی-اسکلتی', act: 'قطع فوری دارو با درد عضلانی شدید یا ادرار قهوه‌ای.' },
    { r: 'افزایش ماندگار آنزیم‌های کبدی', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'کبدی', act: 'ارزیابی ALT/AST و تنظیم دوز یا تعویض.' },
  ],
  'db-amlodipine-5': [
    { r: 'ادم محیطی / ورم مچ پا (وابسته به دوز)', sev: 'common', band: 'common', pct: '۲–۱۱٪', pctVal: 7, sys: 'قلبی-عروقی', act: 'بررسی کاهش دوز یا افزودن ACEi/ARB به‌جای دیورتیک.' },
    { r: 'گرگرفتگی صورت و سردرد', sev: 'common', band: 'common', pct: '۱–۷٪', pctVal: 4, sys: 'قلبی-عروقی', act: 'معمولاً طی ۲ تا ۴ هفته کاهش می‌یابد.' },
    { r: 'تپش قلب یا خستگی خفیف', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'قلبی-عروقی', act: 'پایش فشار خون و ضربان قلب.' },
    { r: 'افت فشار خون شدید یا تشدید آنژین (شروع)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'قلبی-عروقی', act: 'پرهیز در شوک یا تنگی شدید آئورت؛ احتیاط با کلاریترومایسین.' },
  ],
  'db-enalapril-10': [
    { r: 'سرفه خشک مداوم', sev: 'common', band: 'common', pct: '۵–۱۵٪', pctVal: 10, sys: 'تنفسی', act: 'در صورت آزاردهنده بودن، بررسی تعویض به ARB با نظر پزشک.' },
    { r: 'سرگیجه یا افت فشار وضعیتی', sev: 'common', band: 'common', pct: '۳–۸٪', pctVal: 5.5, sys: 'قلبی-عروقی', act: 'شروع دوز پایین در مصرف دیورتیک یا سالمندان.' },
    { r: 'افزایش پتاسیم سرم (هایپرکالمی)', sev: 'serious', band: 'common', pct: '۱–۶٪', pctVal: 3.5, sys: 'متابولیک و غدد', act: 'پایش پتاسیم و کراتینین پس از شروع و افزایش دوز.' },
    { r: 'آنژیوادم (تورم لب، زبان یا گلو)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۰.۷٪', pctVal: 0.3, sys: 'پوستی و ایمنی', act: 'قطع فوری و دائمی ACEi و مراجعه اورژانسی.' },
    { r: 'نارسایی حاد کلیوی (در تنگی دوطرفه شریان کلیوی)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.06, sys: 'کلیوی', act: 'قطع دارو با افزایش کراتینین بیش از ۳۰٪.' },
  ],
  'db-lisinopril-10': [
    { r: 'سرفه خشک مداوم', sev: 'common', band: 'common', pct: '۵–۱۵٪', pctVal: 10, sys: 'تنفسی', act: 'در صورت عدم تحمل، جایگزینی با ARB.' },
    { r: 'سرگیجه و سردرد', sev: 'common', band: 'common', pct: '۳–۹٪', pctVal: 6, sys: 'عصبی و روانی', act: 'بلند شدن آرام از حالت نشسته.' },
    { r: 'هایپرکالمی و افزایش کراتینین', sev: 'serious', band: 'common', pct: '۱–۶٪', pctVal: 3.2, sys: 'کلیوی', act: 'پایش آزمایشگاهی دوره‌ای.' },
    { r: 'آنژیوادم و سمیت جنینی در بارداری', sev: 'serious', band: 'uncommon', pct: '۰.۱–۰.۷٪', pctVal: 0.3, sys: 'پوستی و ایمنی', act: 'منع مصرف قطعی در بارداری و در سابقه آنژیوادم.' },
  ],
  'db-losartan-50': [
    { r: 'سرگیجه یا افت فشار وضعیتی', sev: 'common', band: 'common', pct: '۳–۷٪', pctVal: 5, sys: 'قلبی-عروقی', act: 'پایش فشار خون در هفته‌های ابتدایی.' },
    { r: 'خستگی یا گرفتگی بینی', sev: 'common', band: 'common', pct: '۱–۴٪', pctVal: 2.5, sys: 'عمومی', act: 'معمولاً خفیف است.' },
    { r: 'هایپرکالمی یا اختلال عملکرد کلیه', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'کلیوی', act: 'کنترل K+ و Cr به‌ویژه با اسپیرونولاکتون یا NSAID.' },
    { r: 'آنژیوادم (کمتر از ACEi) و سمیت جنینی', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'پوستی و ایمنی', act: 'منع مصرف مطلق در بارداری.' },
  ],
  'db-metoprolol-50': [
    { r: 'خستگی و کاهش تحمل ورزش', sev: 'common', band: 'very_common', pct: '۱۰٪', pctVal: 10, sys: 'عمومی', act: 'تنظیم دوز تدریجی؛ عدم قطع ناگهانی.' },
    { r: 'سرگیجه و سردی انتهاها', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6, sys: 'قلبی-عروقی', act: 'بررسی فشار خون و نبض.' },
    { r: 'برادی‌کاردی علامت‌دار یا بلوک قلبی', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'قلبی-عروقی', act: 'پایش نبض <۵۵ یا سنکوپ؛ کاهش تدریجی با نظر متخصص.' },
    { r: 'برونکواسپاسم (در دوز بالا یا آسم کنترل‌نشده)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'تنفسی', act: 'احتیاط در آسم/COPD شدید.' },
  ],
  'db-furosemide-40': [
    { r: 'تکرر ادرار و کم‌آبی خفیف', sev: 'common', band: 'very_common', pct: '۱۰–۲۰٪', pctVal: 15, sys: 'کلیوی', act: 'مصرف صبحگاهی و پایش وزن روزانه.' },
    { r: 'افت فشار وضعیتی و سرگیجه', sev: 'common', band: 'common', pct: '۳–۹٪', pctVal: 6, sys: 'قلبی-عروقی', act: 'تنظیم دوز در صورت دهیدراتاسیون.' },
    { r: 'هیپوکالمی، هیپوناترمی و آریتمی', sev: 'serious', band: 'common', pct: '۵–۱۵٪', pctVal: 9, sys: 'متابولیک و غدد', act: 'پایش دوره‌ای الکترولیت‌ها و بررسی نیاز به مکمل پتاسیم.' },
    { r: 'سمیت گوشی (دوز بالای وریدی سریع)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'چشمی و گوشی', act: 'رعایت سرعت تزریق مجاز.' },
  ],
  'db-spironolactone-25': [
    { r: 'تکرر ادرار و سرگیجه', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6, sys: 'کلیوی', act: 'مصرف همراه غذا و صبح‌ها.' },
    { r: 'ژنیکوماستی یا حساسیت پستان / بی‌نظمی قاعدگی', sev: 'common', band: 'common', pct: '۱–۱۰٪', pctVal: 6, sys: 'متابولیک و غدد', act: 'در صورت عدم تحمل، بررسی جایگزینی با اپلرنون.' },
    { r: 'هایپرکالمی تهدیدکننده حیات', sev: 'serious', band: 'common', pct: '۲–۱۰٪', pctVal: 6, sys: 'متابولیک و غدد', act: 'کنترل K+ و Cr در هفته اول، ماه اول و به‌طور دوره‌ای.' },
  ],
  'db-digoxin-025': [
    { r: 'تهوع، بی‌اشتهایی و دل‌درد (علامت زودرس مسمومیت)', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6.5, sys: 'گوارشی', act: 'اندازه‌گیری فوری سطح سرمی دیگوکسین و پتاسیم.' },
    { r: 'اختلال دید رنگ (زرد/سبزبینی — گزانتوپسیا)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'چشمی و گوشی', act: 'نشانه کلاسیک مسمومیت؛ قطع موقت و ارزیابی اورژانسی.' },
    { r: 'آریتمی‌های بطنی و بلوک AV', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'قلبی-عروقی', act: 'پایش ECG و پیشگیری از هیپوکالمی/هیپومنیزیمی.' },
  ],
  'db-amiodarone-200': [
    { r: 'رسوبات قرنیه (معمولاً بدون آسیب دید)', sev: 'common', band: 'very_common', pct: '۱۰–۹۰٪', pctVal: 45, sys: 'چشمی و گوشی', act: 'معاینه چشمی دوره‌ای؛ در صورت کاهش دید نوروپاتی اپتیک بررسی شود.' },
    { r: 'حساسیت پوستی به نور خورشید', sev: 'common', band: 'very_common', pct: '۱۰–۲۵٪', pctVal: 17, sys: 'پوستی و ایمنی', act: 'استفاده از ضدآفتاب و پوشش محافظ.' },
    { r: 'کم‌کاری یا پرکاری تیروئید', sev: 'serious', band: 'common', pct: '۵–۱۵٪', pctVal: 10, sys: 'متابولیک و غدد', act: 'آزمایش TSH هر ۶ ماه.' },
    { r: 'سمیت ریوی / فیبروز بینابینی ریه', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'تنفسی', act: 'سرفه جدید یا تنگی نفس نیازمند ارزیابی فوری ریه و عکس قفسه سینه.' },
    { r: 'هپاتوتوکسیسیتی و برادی‌کاردی/بلوک قلبی', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'کبدی', act: 'پایش LFT و ECG هر ۶ ماه.' },
  ],
  'db-metformin-500er': [
    { r: 'اسهال، نفخ و تهوع (کمتر در فرم ER)', sev: 'common', band: 'very_common', pct: '۱۰–۲۵٪', pctVal: 17, sys: 'گوارشی', act: 'شروع با دوز پایین همراه شام و افزایش تدریجی هفتگی.' },
    { r: 'طعم فلزی در دهان و بی‌اشتهایی', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'گوارشی', act: 'معمولاً طی چند هفته اول برطرف می‌شود.' },
    { r: 'کمبود ویتامین B12 (در مصرف طولانی)', sev: 'serious', band: 'common', pct: '۵–۱۰٪', pctVal: 7, sys: 'متابولیک و غدد', act: 'پایش سطح B12 سالانه به‌ویژه در علائم نوروپاتی.' },
    { r: 'اسیدوز لاکتیک', sev: 'serious', band: 'very_rare', pct: '<۰.۰۱٪', pctVal: 0.005, sys: 'متابولیک و غدد', act: 'منع مصرف در eGFR<30؛ قطع موقت در بیماری حاد/دهیدراتاسیون.' },
  ],
  'db-empagliflozin-10': [
    { r: 'عفونت قارچی تناسلی (شایع‌تر در خانم‌ها)', sev: 'common', band: 'common', pct: '۳–۹٪', pctVal: 6, sys: 'ادراری-تناسلی', act: 'بهداشت فردی و درمان ضدقارچ در صورت بروز.' },
    { r: 'عفونت دستگاه ادراری و تکرر ادرار', sev: 'common', band: 'common', pct: '۳–۹٪', pctVal: 6, sys: 'ادراری-تناسلی', act: 'مایعات کافی؛ بررسی پیلونفریت در تب و درد پهلو.' },
    { r: 'افت فشار و کم‌آبی (سالمندان/دیورتیک)', sev: 'common', band: 'common', pct: '۱–۳٪', pctVal: 2, sys: 'قلبی-عروقی', act: 'بررسی وضعیت حجم و دوز دیورتیک.' },
    { r: 'کتواسیدوز دیابتی با قند نرمال (Euglycemic DKA)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.06, sys: 'متابولیک و غدد', act: 'قطع موقت ۳ روز قبل از جراحی بزرگ؛ مراجعه فوری با تهوع/استفراغ/درد شکم.' },
  ],
  'db-glibenclamide-5': [
    { r: 'افزایش وزن', sev: 'common', band: 'common', pct: '۲–۱۰٪', pctVal: 6, sys: 'متابولیک و غدد', act: 'تغذیه کنترل‌شده و فعالیت بدنی.' },
    { r: 'تهوع و ناراحتی خفیف گوارشی', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'گوارشی', act: 'مصرف همراه صبحانه.' },
    { r: 'هیپوگلیسمی شدید و طولانی‌مدت', sev: 'serious', band: 'very_common', pct: '۱۰–۲۵٪', pctVal: 16, sys: 'متابولیک و غدد', act: 'پرهیز در سالمندان و CKD؛ جایگزینی با گلی‌کلازید یا گزینه‌های ایمن‌تر.' },
  ],
  'db-insulin-glargine-100': [
    { r: 'واکنش خفیف محل تزریق یا لیپوهیپرتروفی', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'پوستی و ایمنی', act: 'چرخاندن منظم محل تزریق.' },
    { r: 'افزایش وزن خفیف', sev: 'common', band: 'common', pct: '۱–۸٪', pctVal: 4.5, sys: 'متابولیک و غدد', act: 'همراهی با برنامه تغذیه و پایش قند.' },
    { r: 'هیپوگلیسمی شدید (افت قند خون)', sev: 'serious', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 18, sys: 'متابولیک و غدد', act: 'آموزش قانون ۱۵-۱۵، همراه داشتن قند سریع و گلوکاگون در پرخطرها.' },
    { r: 'هیپوکالمی (به‌ویژه در دوز بالا)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'متابولیک و غدد', act: 'پایش پتاسیم در بیماران قلبی یا مصرف دیورتیک.' },
  ],
  'db-levothyroxine-50': [
    { r: 'علائم پرکاری تیروئید در دوز اضافی (تپش قلب، تعریق، لرزش)', sev: 'common', band: 'common', pct: '۱–۱۰٪', pctVal: 5, sys: 'متابولیک و غدد', act: 'اندازه‌گیری TSH و تعدیل دوز؛ هرگز خودسرانه دو برابر نشود.' },
    { r: 'بی‌خوابی یا اضطراب خفیف', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'عصبی و روانی', act: 'مصرف صبح ناشتا با فاصله از غذا و مکمل‌ها.' },
    { r: 'آریتمی قلبی (فیبریلاسیون دهلیزی) یا آنژین', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'قلبی-عروقی', act: 'شروع دوز کم (۱۲.۵–۲۵ میکروگرم) در سالمندان و بیماران قلبی.' },
    { r: 'کاهش تراکم استخوان در سرکوب مزمن TSH', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'عضلانی-اسکلتی', act: 'حفظ TSH در محدوده هدف بالینی.' },
  ],
  'db-omeprazole-20': [
    { r: 'سردرد و اسهال/یبوست', sev: 'common', band: 'common', pct: '۳–۷٪', pctVal: 5, sys: 'گوارشی', act: 'مصرف ۳۰–۶۰ دقیقه پیش از صبحانه.' },
    { r: 'تهوع و درد شکم خفیف', sev: 'common', band: 'common', pct: '۲–۵٪', pctVal: 3.5, sys: 'گوارشی', act: 'معمولاً گذرا است.' },
    { r: 'کمبود منیزیم و ویتامین B12 (مصرف طولانی >۱ سال)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'متابولیک و غدد', act: 'بازبینی ضرورت ادامه درمان طولانی‌مدت.' },
    { r: 'نفریت بینابینی حاد / خطر کولیت C. diff و شکستگی', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'کلیوی', act: 'قطع در صورت بروز اختلال کلیوی یا اسهال مقاوم.' },
  ],
  'db-pantoprazole-40': [
    { r: 'سردرد و اسهال خفیف', sev: 'common', band: 'common', pct: '۲–۶٪', pctVal: 4, sys: 'گوارشی', act: 'مصرف ۳۰ دقیقه قبل از غذا؛ قرص جویده نشود.' },
    { r: 'تهوع، نفخ یا سرگیجه', sev: 'common', band: 'common', pct: '۱–۴٪', pctVal: 2.5, sys: 'گوارشی', act: 'پایش در صورت تداوم.' },
    { r: 'هیپومنیزیمی / کمبود B12 در مصرف مزمن', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'متابولیک و غدد', act: 'پایش دوره‌ای در درمان بالای یک سال.' },
    { r: 'کولیت C. diff یا نفریت بینابینی حاد', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.04, sys: 'کلیوی', act: 'استفاده از کوتاه‌ترین مدت لازم.' },
  ],
  'db-prednisolone-5': [
    { r: 'افزایش اشتها، احتباس مایع و بی‌خوابی', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 20, sys: 'متابولیک و غدد', act: 'مصرف صبحگاهی همراه غذا؛ پایش فشار و وزن.' },
    { r: 'تحریک معده و تغییرات خلقی', sev: 'common', band: 'common', pct: '۵–۱۵٪', pctVal: 9, sys: 'گوارشی', act: 'بررسی نیاز به محافظت معده همراه NSAID.' },
    { r: 'افزایش قند خون (هیپرگلیسمی)', sev: 'serious', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 18, sys: 'متابولیک و غدد', act: 'پایش قند خون به‌ویژه در بیماران دیابتی.' },
    { r: 'سرکوب محور HPA (نارسایی آدرنال در قطع ناگهانی)', sev: 'serious', band: 'common', pct: '۵–۲۰٪', pctVal: 11, sys: 'متابولیک و غدد', act: 'کاهش تدریجی دوز (Tapering) در دوره‌های بیش از ۲ هفته.' },
    { r: 'پوکی استخوان، عفونت‌های فرصت‌طلب و زخم گوارشی', sev: 'serious', band: 'common', pct: '۲–۱۰٪', pctVal: 6, sys: 'عضلانی-اسکلتی', act: 'کلسیم/ویتامین D و ارزیابی تراکم استخوان در مصرف مزمن.' },
  ],
  'db-sertraline-50': [
    { r: 'تهوع، اسهال و سوءهاضمه (اغلب گذرا)', sev: 'common', band: 'very_common', pct: '۱۵–۲۵٪', pctVal: 20, sys: 'گوارشی', act: 'مصرف همراه غذا و شروع با دوز کم.' },
    { r: 'بی‌خوابی یا خواب‌آلودگی و خشکی دهان', sev: 'common', band: 'very_common', pct: '۱۰–۲۰٪', pctVal: 15, sys: 'عصبی و روانی', act: 'تغییر زمان مصرف به صبح یا شب بر اساس پاسخ بیمار.' },
    { r: 'اختلال عملکرد جنسی', sev: 'common', band: 'very_common', pct: '۱۰–۲۰٪', pctVal: 14, sys: 'ادراری-تناسلی', act: 'بررسی و گفت‌وگوی بالینی بدون قطع ناگهانی دارو.' },
    { r: 'افزایش خطر خونریزی (هم‌زمان با NSAID/وارفارین)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'خونی و انعقادی', act: 'احتیاط در مصرف هم‌زمان ضدپلاکت و ضدانعقاد.' },
    { r: 'سندرم سروتونین، هیپوناترمی یا تشدید افکار خودکشی (جوانان)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.06, sys: 'عصبی و روانی', act: 'پایش نزدیک هفته‌های اول درمان و پرهیز از ترکیب با MAOI/لینزولید.' },
  ],
  'db-fluoxetine-20': [
    { r: 'بی‌خوابی، اضطراب اولیه و سردرد', sev: 'common', band: 'very_common', pct: '۱۰–۲۱٪', pctVal: 15, sys: 'عصبی و روانی', act: 'مصرف صبحگاهی و شروع با دوز پایین.' },
    { r: 'تهوع و اسهال', sev: 'common', band: 'very_common', pct: '۱۲–۲۲٪', pctVal: 17, sys: 'گوارشی', act: 'مصرف همراه غذا.' },
    { r: 'اختلال عملکرد جنسی', sev: 'common', band: 'very_common', pct: '۱۰–۲۰٪', pctVal: 14, sys: 'ادراری-تناسلی', act: 'پیگیری و ارزیابی جایگزین‌ها با روانپزشک.' },
    { r: 'سندرم سروتونین و طولانی شدن QT', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'عصبی و روانی', act: 'توجه به نیمه‌عمر بسیار طولانی هنگام تعویض به MAOI.' },
  ],
  'db-valproate-500': [
    { r: 'تهوع، افزایش وزن و لرزش خفیف دست', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 20, sys: 'گوارشی', act: 'مصرف همراه غذا و بررسی فرم آهسته‌رهش.' },
    { r: 'ریزش موی گذرا و خواب‌آلودگی', sev: 'common', band: 'common', pct: '۵–۱۵٪', pctVal: 9, sys: 'عصبی و روانی', act: 'مکمل‌یاری روی/بیوتین تنها با تأیید پزشک.' },
    { r: 'تراتوژنیسیته شدید (نقص لوله عصبی و شناختی جنین)', sev: 'serious', band: 'very_common', pct: '۱۰–۴۰٪', pctVal: 20, sys: 'متابولیک و غدد', act: 'منع مصرف در بارداری و زنان در سنین باروری در نبود جایگزین.' },
    { r: 'هپاتوتوکسیسیتی، پانکراتیت و هیپرآمونمی', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'کبدی', act: 'پایش LFT، پلاکت و آمیلاز/آمونیاک در صورت بی‌حالی یا درد شکم.' },
  ],
  'db-carbamazepine-200': [
    { r: 'سرگیجه، خواب‌آلودگی، دوبینی و آتاکسی', sev: 'common', band: 'very_common', pct: '۱۰–۳۵٪', pctVal: 22, sys: 'عصبی و روانی', act: 'شروع دوز پایین و افزایش تدریجی؛ احتیاط در رانندگی.' },
    { r: 'تهوع و هیپوناترمی خفیف', sev: 'common', band: 'common', pct: '۵–۱۵٪', pctVal: 9, sys: 'متابولیک و غدد', act: 'پایش سدیم سرم به‌ویژه در سالمندان.' },
    { r: 'واکنش شدید پوستی (SJS / TEN — ارتباط با HLA-B*1502)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'پوستی و ایمنی', act: 'قطع فوری با اولین راش یا تب و ارجاع اورژانسی.' },
    { r: 'آنمی آپلاستیک و آگرانولوسیتوز', sev: 'serious', band: 'rare', pct: '<۰.۰۵٪', pctVal: 0.02, sys: 'خونی و انعقادی', act: 'کنترل CBC پایه و دوره‌ای؛ مراجعه با تب یا کبودی.' },
  ],
  'db-lithium-300': [
    { r: 'پرنوشی، پر ادراری و لرزش خفیف دست', sev: 'common', band: 'very_common', pct: '۱۵–۴۰٪', pctVal: 25, sys: 'کلیوی', act: 'مصرف مایعات یکنواخت و پایش سطح سرمی.' },
    { r: 'تهوع، اسهال و افزایش وزن', sev: 'common', band: 'very_common', pct: '۱۰–۲۵٪', pctVal: 17, sys: 'گوارشی', act: 'مصرف همراه غذا و بررسی فرم SR.' },
    { r: 'مسمومیت لیتیوم (پنجره درمانی بسیار باریک)', sev: 'serious', band: 'common', pct: '۱–۱۰٪', pctVal: 5, sys: 'عصبی و روانی', act: 'تداخل شدید با NSAID، تیازید و ACEi؛ لرزش شدید/گیجی نیازمند اورژانس.' },
    { r: 'کم‌کاری تیروئید و کاهش عملکرد کلیه (مصرف مزمن)', sev: 'serious', band: 'common', pct: '۵–۱۵٪', pctVal: 10, sys: 'متابولیک و غدد', act: 'پایش دوره‌ای سطح لیتیوم، TSH و کراتینین.' },
  ],
  'db-methotrexate-2.5': [
    { r: 'تهوع، استوماتیت (زخم دهان) و خستگی', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 18, sys: 'گوارشی', act: 'مصرف هفتگی؛ مکمل فولیک اسید برای کاهش عوارض الزامی است.' },
    { r: 'افزایش آنزیم‌های کبدی', sev: 'common', band: 'common', pct: '۵–۱۵٪', pctVal: 9, sys: 'کبدی', act: 'پایش منظم LFT و پرهیز از الکل.' },
    { r: 'خطر مرگبار مصرف اشتباهی روزانه به‌جای هفتگی', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.08, sys: 'خونی و انعقادی', act: 'ثبت روز مشخص هفته روی برچسب و آموزش کتبی به بیمار.' },
    { r: 'سرکوب مغز استخوان و پنومونیت بینابینی', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.6, sys: 'خونی و انعقادی', act: 'کنترل منظم CBC، کلیه و گزارش تنگی نفس یا سرفه خشک.' },
  ],
  'db-salbutamol-100': [
    { r: 'لرزش دست، تپش قلب و اضطراب خفیف', sev: 'common', band: 'very_common', pct: '۱۰–۲۰٪', pctVal: 14, sys: 'قلبی-عروقی', act: 'آموزش تکنیک صحیح اسپری؛ افزایش نیاز نشانه آسم کنترل‌نشده است.' },
    { r: 'سردرد یا تحریک گلو', sev: 'common', band: 'common', pct: '۲–۸٪', pctVal: 5, sys: 'تنفسی', act: 'شست‌وشوی دهان و استفاده از اسپسر (دم‌یار).' },
    { r: 'تاکی‌کاردی شدید، هیپوکالمی و برونکواسپاسم پارادوکس', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'قلبی-عروقی', act: 'ارزیابی فوری در مصرف بیش‌ازحد اسپری نجات.' },
  ],
  'db-cetirizine-10': [
    { r: 'خواب‌آلودگی خفیف (بیشتر از فکسوفنادین و لوراتادین)', sev: 'common', band: 'very_common', pct: '۱۰–۱۴٪', pctVal: 12, sys: 'عصبی و روانی', act: 'مصرف عصرگاهی و احتیاط در رانندگی.' },
    { r: 'خشکی دهان و خستگی', sev: 'common', band: 'common', pct: '۲–۵٪', pctVal: 3.5, sys: 'گوارشی', act: 'مصرف مایعات کافی.' },
    { r: 'احتباس ادراری یا واکنش حساسیتی پارادوکس', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.04, sys: 'ادراری-تناسلی', act: 'احتیاط در بزرگی پروستات یا نارسایی کلیه.' },
  ],
  'db-montelukast-10': [
    { r: 'سردرد و درد شکم خفیف', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6, sys: 'عصبی و روانی', act: 'معمولاً گذرا است؛ مصرف عصرگاهی در آسم.' },
    { r: 'عفونت تنفسی فوقانی خفیف', sev: 'common', band: 'common', pct: '۲–۷٪', pctVal: 4, sys: 'تنفسی', act: 'مراقبت علامتی.' },
    { r: 'عوارض عصبی-روانی (کابوس، بی‌قراری، افسردگی)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.6, sys: 'عصبی و روانی', act: 'هشدار جعبه‌ای FDA؛ قطع دارو و اطلاع به پزشک با تغییرات خلقی در کودک/بزرگسال.' },
    { r: 'سندرم چورگ-اشتراوس (EGPA)', sev: 'serious', band: 'very_rare', pct: '<۰.۰۱٪', pctVal: 0.005, sys: 'تنفسی', act: 'ائوزینوفیلی، راش و نوروپاتی نیازمند بررسی تخصصی.' },
  ],
  'db-tramadol-50': [
    { r: 'سرگیجه، تهوع، یبوست و خواب‌آلودگی', sev: 'common', band: 'very_common', pct: '۱۵–۳۰٪', pctVal: 22, sys: 'عصبی و روانی', act: 'پرهیز از رانندگی؛ بررسی پیشگیری از یبوست.' },
    { r: 'تعریق و خشکی دهان', sev: 'common', band: 'common', pct: '۵–۱۰٪', pctVal: 7.5, sys: 'عمومی', act: 'تعدیل دوز و اجتناب از الکل/بنزودیازپین.' },
    { r: 'تشنج و سندرم سروتونین', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'عصبی و روانی', act: 'پرهیز از سقف بالای ۴۰۰ میلی‌گرم و تداخل با SSRI/SNRI.' },
    { r: 'سرکوب تنفسی (به‌ویژه در کودکان) و وابستگی', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.08, sys: 'تنفسی', act: 'منع مصرف در کودکان زیر ۱۲ سال.' },
  ],
  'db-ferrous-sulfate': [
    { r: 'یبوست، تیره شدن مدفوع و تهوع', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 20, sys: 'گوارشی', act: 'اطمینان‌بخشی درباره مدفوع تیره؛ در عدم تحمل مصرف یک‌روزدرمیان یا با غذا.' },
    { r: 'درد شکم یا تغییر رنگ موقت دندان (فرم قطره/شربت)', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6, sys: 'گوارشی', act: 'رقیق‌سازی قطره و شست‌وشوی دندان پس از مصرف.' },
    { r: 'مسمومیت حاد مرگبار با آهن در کودکان (بیش‌مصرفی تصادفی)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.06, sys: 'گوارشی', act: 'نگهداری کاملاً دور از دسترس کودکان؛ تماس فوری با اورژانس در بلع تصادفی.' },
  ],
  'db-isotretinoin-20': [
    { r: 'خشکی شدید لب (کیلایت)، پوست، چشم و بینی', sev: 'common', band: 'very_common', pct: '۵۰–۹۰٪', pctVal: 75, sys: 'پوستی و ایمنی', act: 'بالم لب مداوم، مرطوب‌کننده و اشک مصنوعی؛ پرهیز از لنز تماسی.' },
    { r: 'افزایش تری‌گلیسیرید و درد عضلانی/مفصلی', sev: 'common', band: 'very_common', pct: '۱۰–۲۵٪', pctVal: 17, sys: 'متابولیک و غدد', act: 'آزمایش چربی خون و آنزیم‌های کبدی طبق برنامه.' },
    { r: 'تراتوژنیسیته بسیار شدید', sev: 'serious', band: 'very_common', pct: '۲۰–۳۵٪', pctVal: 28, sys: 'متابولیک و غدد', act: 'منع مصرف مطلق در بارداری؛ تست بارداری و پیشگیری مطمئن الزامی.' },
    { r: 'افزایش فشار داخل جمجمه، افسردگی یا پانکراتیت', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.3, sys: 'عصبی و روانی', act: 'پرهیز از تتراسایکلین‌ها (داکسی‌سایکلین) و گزارش سردرد شدید یا تغییرات خلق.' },
  ],
  'db-allopurinol-100': [
    { r: 'راش خفیف پوستی', sev: 'common', band: 'common', pct: '۱–۴٪', pctVal: 2.5, sys: 'پوستی و ایمنی', act: 'قطع فوری دارو و ارزیابی پزشک جهت افتراق از واکنش شدید.' },
    { r: 'تهوع، اسهال یا تحریک حمله نقرس در شروع', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 3, sys: 'گوارشی', act: 'مصرف با غذا و شروع دوز پایین هم‌زمان با پروفیلاکسی حمله.' },
    { r: 'سندرم حساسیت شدید (DRESS / SJS / TEN)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۰.۴٪', pctVal: 0.2, sys: 'پوستی و ایمنی', act: 'قطع فوری و دائمی با راش، تب یا زخم مخاطی.' },
    { r: 'سرکوب مغز استخوان (تداخل مرگبار با آزاتیوپرین)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'خونی و انعقادی', act: 'پرهیز از هم‌زمانی بدون کاهش شدید دوز آزاتیوپرین.' },
  ],
  'db-nitroglycerin-04': [
    { r: 'سردرد ضربان‌دار و گرگرفتگی صورت', sev: 'common', band: 'very_common', pct: '۳۰–۶۰٪', pctVal: 45, sys: 'عصبی و روانی', act: 'مصرف در حالت نشسته؛ در درد پایدار استامینوفن قابل بررسی است.' },
    { r: 'سرگیجه و افت فشار وضعیتی', sev: 'common', band: 'common', pct: '۵–۱۵٪', pctVal: 10, sys: 'قلبی-عروقی', act: 'پرهیز از تغییر وضعیت ناگهانی پس از مصرف زیرزبانی.' },
    { r: 'سنکوپ و افت فشار خون شدید (مخصوصاً با PDE5i)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'قلبی-عروقی', act: 'منع مصرف مطلق با سیلدنافیل (۲۴ ساعت) و تادالافیل (۴۸ ساعت).' },
  ],
  'db-ticagrelor-90': [
    { r: 'تنگی نفس گذرا بدون شواهد قلبی/ریوی', sev: 'common', band: 'very_common', pct: '۱۳–۱۴٪', pctVal: 13.5, sys: 'تنفسی', act: 'معمولاً خفیف است؛ افتراق از نارسایی قلبی یا ادم ریه ضروری است.' },
    { r: 'کبودی و خونریزی خفیف', sev: 'common', band: 'common', pct: '۵–۱۰٪', pctVal: 7.5, sys: 'خونی و انعقادی', act: 'عدم قطع خودسرانه دارو پس از استنت؛ گزارش خونریزی غیرعادی.' },
    { r: 'خونریزی ماژور گوارشی یا داخل جمجمه‌ای', sev: 'serious', band: 'common', pct: '۱–۴٪', pctVal: 2.5, sys: 'خونی و انعقادی', act: 'پرهیز از دوز بالای آسپرین (>۱۰۰ میلی‌گرم روزانه) و مراجعه اورژانسی با ملنا.' },
  ],
  'db-levofloxacin-500': [
    { r: 'تهوع، اسهال و سردرد', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6, sys: 'گوارشی', act: 'رعایت فاصله ۲ تا ۴ ساعته با کلسیم، آهن و آنتی‌اسیدها.' },
    { r: 'التهاب یا پارگی تاندون آشیل (به‌ویژه با کورتون و سالمندان)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'عضلانی-اسکلتی', act: 'قطع فوری دارو و استراحت اندام با درد یا تورم تاندون.' },
    { r: 'طولانی‌شدن فاصله QT و نوسان قند خون', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.08, sys: 'قلبی-عروقی', act: 'پایش دقیق قند خون در بیماران دیابتی و پرهیز از ترکیب داروهای QT.' },
  ],
  'db-ketorolac-10': [
    { r: 'سوءهاضمه، درد معده و تهوع', sev: 'common', band: 'very_common', pct: '۱۰–۲۰٪', pctVal: 15, sys: 'گوارشی', act: 'محدودیت مصرف حداکثر ۵ روز و ترجیحاً همراه غذا یا محافظ معده.' },
    { r: 'سردرد و خواب‌آلودگی', sev: 'common', band: 'common', pct: '۵–۱۲٪', pctVal: 8, sys: 'عصبی و روانی', act: 'احتیاط در رانندگی و پرهیز از ترکیب با سایر NSAIDها.' },
    { r: 'خونریزی یا پرفوراسیون گوارشی و آسیب حاد کلیوی', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'گوارشی', act: 'منع مصرف در زخم فعال، خونریزی، نارسایی کلیه یا بیش از ۵ روز.' },
  ],
  'db-colchicine-1': [
    { r: 'اسهال، تهوع و دل‌پیچه (وابسته به دوز)', sev: 'common', band: 'very_common', pct: '۲۰–۷۵٪', pctVal: 35, sys: 'گوارشی', act: 'نخستین نشانه سمیت است؛ کاهش یا توقف دوز طبق نظر پزشک.' },
    { r: 'میوپاتی، ضعف عضلانی و سرکوب مغز استخوان', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'عضلانی-اسکلتی', act: 'پرهیز از ترکیب با کلاریترومایسین/سیکلوسپورین در نارسایی کلیوی.' },
  ],
  'db-alprazolam-05': [
    { r: 'خواب‌آلودگی، خستگی و اختلال تمرکز', sev: 'common', band: 'very_common', pct: '۳۰–۷۰٪', pctVal: 45, sys: 'عصبی و روانی', act: 'پرهیز از رانندگی و الکل؛ استفاده در کوتاه‌ترین دوره ممکن.' },
    { r: 'سقوط در سالمندان، وابستگی و تضعیف تنفسی با اپیوئید', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'عصبی و روانی', act: 'هرگز ناگهانی قطع نشود (خطر تشنج ترک)؛ پرهیز از هم‌زمانی با ترامادول/مورفین.' },
  ],
  'db-zolpidem-10': [
    { r: 'خواب‌آلودگی صبحگاهی، سرگیجه و سردرد', sev: 'common', band: 'common', pct: '۵–۱۲٪', pctVal: 8, sys: 'عصبی و روانی', act: 'مصرف فقط هنگام داشتن ۷ تا ۸ ساعت زمان خواب کامل.' },
    { r: 'رفتارهای پیچیده حین خواب (راه‌رفتن/رانندگی در خواب)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'عصبی و روانی', act: 'قطع فوری دارو در صورت بروز رفتارهای ناآگاهانه شبانه.' },
  ],
  'db-sildenafil-50': [
    { r: 'سردرد، گرگرفتگی و احتقان بینی', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 18, sys: 'قلبی-عروقی', act: 'معمولاً گذرا است؛ پرهیز از وعده بسیار پرچرب که جذب را به تأخیر می‌اندازد.' },
    { r: 'افت فشار خون مرگبار با نیترات‌ها', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.08, sys: 'قلبی-عروقی', act: 'منع مصرف مطلق تا ۲۴ ساعت پس از مصرف نیتروگلیسیرین یا ایزوسورباید.' },
    { r: 'پریاپیسم (نعوظ بیش از ۴ ساعت) یا افت ناگهانی دید (NAION)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.04, sys: 'ادراری-تناسلی', act: 'مراجعه فوری به اورژانس.' },
  ],
  'db-dabigatran-110': [
    { r: 'سوءهاضمه، سوزش معده و درد شکم', sev: 'common', band: 'very_common', pct: '۱۰–۱۵٪', pctVal: 12, sys: 'گوارشی', act: 'مصرف با یک لیوان آب کامل و ایستاده ماندن به مدت ۳۰ دقیقه؛ کپسول باز نشود.' },
    { r: 'خونریزی ماژور گوارشی یا سیستمیک', sev: 'serious', band: 'common', pct: '۱.۵–۳.۵٪', pctVal: 2.5, sys: 'خونی و انعقادی', act: 'تعدیل دوز در نارسایی کلیه؛ پرهیز از NSAID و آسپرین اضافه.' },
  ],
  'db-sacubitril-valsartan-97': [
    { r: 'افت فشار خون علامت‌دار و سرگیجه', sev: 'common', band: 'very_common', pct: '۱۵–۲۰٪', pctVal: 17, sys: 'قلبی-عروقی', act: 'پایش دقیق فشار خون هنگام شروع و افزایش دوز.' },
    { r: 'افزایش پتاسیم سرم و افزایش کراتینین', sev: 'common', band: 'common', pct: '۵–۱۲٪', pctVal: 8, sys: 'متابولیک و غدد', act: 'چک پتاسیم و عملکرد کلیه ۱ تا ۲ هفته بعد از شروع.' },
    { r: 'آنژیوادم (تورم لب، زبان یا راه هوایی)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۰.۵٪', pctVal: 0.3, sys: 'پوستی و ایمنی', act: 'فاصله اجباری ۳۶ ساعته با ACEi و مراجعه فوری اورژانسی در صورت تورم.' },
  ],
  'db-febuxostat-40': [
    { r: 'شعله‌ورشدن اولیه حمله نقرس و افزایش آنزیم‌های کبدی', sev: 'common', band: 'common', pct: '۳–۸٪', pctVal: 5.5, sys: 'عضلانی-اسکلتی', act: 'قطع‌نکردن دارو در حمله حاد؛ پایش ALT/AST.' },
    { r: 'سرکوب مرگبار مغز استخوان (تداخل با آزاتیوپرین)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'خونی و انعقادی', act: 'منع مصرف مطلق هم‌زمان با آزاتیوپرین یا مرکاپتوپورین.' },
    { r: 'رویدادهای قلبی‌عروقی (هشدار جعبه سیاه FDA)', sev: 'serious', band: 'uncommon', pct: '۰.۵–۱٪', pctVal: 0.7, sys: 'قلبی-عروقی', act: 'گزارش فوری درد قفسه سینه، تنگی نفس یا علائم سکته.' },
  ],
  'db-desmopressin-01': [
    { r: 'سردرد، تهوع و احتقان بینی (در فرم اسپری)', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6, sys: 'عصبی و روانی', act: 'پایش شدت سردرد که می‌تواند نشانه اولیه افت سدیم باشد.' },
    { r: 'هیپوناترمی شدید و مسمومیت با آب (تشنج)', sev: 'serious', band: 'uncommon', pct: '۰.۵–۲٪', pctVal: 1.0, sys: 'متابولیک و غدد', act: 'محدودیت مایعات ۱ ساعت قبل تا ۸ ساعت بعد و پایش سدیم سرم.' },
  ],
  'db-ceftriaxone-1g': [
    { r: 'درد محل تزریق، اسهال و راش پوستی خفیف', sev: 'common', band: 'common', pct: '۲–۷٪', pctVal: 4, sys: 'گوارشی', act: 'تزریق آهسته وریدی یا عمیق عضلانی با رعایت فاصله با کلسیم.' },
    { r: 'واکنش آنافیلاکتیک یا رسوب کلسیم-سفتریاکسون در نوزادان', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.06, sys: 'پوستی و ایمنی', act: 'منع مصرف هم‌زمان با محلول‌های حاوی کلسیم در نوزادان؛ بررسی سابقه آلرژی.' },
    { r: 'اسهال شدید ناشی از کلستریدیوم دیفیسیل (CDAD) و لجن صفراوی', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'گوارشی', act: 'گزارش فوری اسهال خونی یا درد شدید شکم.' },
  ],
  'db-insulin-aspart-100': [
    { r: 'هیپوگلیسمی (لرزش، تعریق سرد، تپش قلب)', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 20, sys: 'متابولیک و غدد', act: 'تزریق بلافاصله قبل از غذا و همراه داشتن قند سریع‌الجذب.' },
    { r: 'هیپوگلیسمی شدید همراه با افت هوشیاری یا تشنج', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'متابولیک و غدد', act: 'تنظیم دوز بر اساس قند خون، کربوهیدرات وعده و فعالیت بدنی.' },
    { r: 'هیپوکالمی و لیپودیستروفی محل تزریق', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'متابولیک و غدد', act: 'چرخش منظم محل تزریق و پایش پتاسیم در دوزهای بالا.' },
  ],
  'db-insulin-nph': [
    { r: 'هیپوگلیسمی به‌ویژه شبانه و افزایش وزن', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 18, sys: 'متابولیک و غدد', act: 'مخلوط‌کردن ملایم پیش از تزریق (غلتاندن، بدون تکان دادن شدید).' },
    { r: 'هیپوگلیسمی شدید و افت هوشیاری', sev: 'serious', band: 'common', pct: '۱–۶٪', pctVal: 3, sys: 'متابولیک و غدد', act: 'آموزش علائم افت قند به بیمار و خانواده و نگهداری گلوکاگون.' },
  ],
  'db-insulin-regular': [
    { r: 'هیپوگلیسمی (به‌ویژه در صورت تأخیر در وعده غذایی)', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 20, sys: 'متابولیک و غدد', act: 'تزریق زیرجلدی معمولاً ۳۰ دقیقه قبل از غذا.' },
    { r: 'هیپوگلیسمی شدید و هیپوکالمی در تزریق وریدی', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'متابولیک و غدد', act: 'پایش مکرر قند خون و پتاسیم سرم در پروتکل بیمارستانی.' },
  ],
  'db-methimazole-5': [
    { r: 'خارش، راش پوستی، تهوع و سردرد', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6, sys: 'پوستی و ایمنی', act: 'در راش خفیف با پزشک مشورت شود.' },
    { r: 'آگرانولوسیتوز (تب، گلودرد و افت شدید گلبول سفید)', sev: 'serious', band: 'rare', pct: '۰.۱–۰.۵٪', pctVal: 0.25, sys: 'خونی و انعقادی', act: 'در صورت تب یا گلودرد فوراً دارو قطع و آزمایش CBC اورژانسی انجام شود.' },
    { r: 'آسیب کبدی کلستاتیک و ناهنجاری جنینی سه‌ماهه اول', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.08, sys: 'کبدی', act: 'در بارداری سه‌ماهه اول پروپیل‌تیواوراسیل (PTU) جایگزین می‌شود.' },
  ],
  'db-propylthiouracil-50': [
    { r: 'راش پوستی، تهوع، طعم فلزی و درد مفاصل', sev: 'common', band: 'common', pct: '۲–۸٪', pctVal: 5, sys: 'پوستی و ایمنی', act: 'مصرف همراه غذا و گزارش علائم مفصلی یا پوستی.' },
    { r: 'نارسایی حاد کبدی و هپاتیت فولمینانت (هشدار جعبه سیاه FDA)', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.08, sys: 'کبدی', act: 'قطع فوری دارو در صورت زردی، ادرار تیره، تهوع شدید یا درد شکم.' },
    { r: 'آگرانولوسیتوز و واسکولیت ANCA-مثبت', sev: 'serious', band: 'uncommon', pct: '۰.۱–۰.۵٪', pctVal: 0.25, sys: 'خونی و انعقادی', act: 'انجام فوری CBC در صورت تب یا گلودرد.' },
  ],
  'db-alendronate-70': [
    { r: 'سوزش معده، سوءهاضمه و درد عضلانی-اسکلتی', sev: 'common', band: 'common', pct: '۴–۱۰٪', pctVal: 7, sys: 'گوارشی', act: 'مصرف کاملاً ناشتا با آب ساده و صاف نشستن/ایستادن حداقل ۳۰ دقیقه.' },
    { r: 'ازوفاژیت شدید، زخم مری و خونریزی گوارشی', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'گوارشی', act: 'قطع دارو و مراجعه فوری در صورت بلع دردناک یا درد قفسه سینه.' },
    { r: 'استئونکروز فک (ONJ) و شکستگی غیرتیپیک فمور', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.05, sys: 'عضلانی-اسکلتی', act: 'بررسی سلامت دندان پیش از شروع درمان و گزارش درد جدید ران/کشاله ران.' },
  ],
  'db-clonazepam-1': [
    { r: 'خواب‌آلودگی، آتاکسی، سرگیجه و ضعف تمرکز', sev: 'common', band: 'very_common', pct: '۱۰–۳۵٪', pctVal: 20, sys: 'عصبی و روانی', act: 'پرهیز از رانندگی و کاهش دوز شروع در سالمندان.' },
    { r: 'وابستگی، سقوط در سالمندان و تضعیف تنفسی با اپیوئیدها', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'عصبی و روانی', act: 'هرگز ناگهانی قطع نشود (خطر تشنج ترک)؛ پرهیز از ترکیب با مخدر.' },
  ],
  'db-diazepam-5': [
    { r: 'خواب‌آلودگی، گیجی و کاهش هماهنگی حرکتی', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 18, sys: 'عصبی و روانی', act: 'نیمه‌عمر بسیار طولانی و تجمع در سالمندان (فهرست Beers).' },
    { r: 'تضعیف تنفسی کشنده (همراه اپیوئید/الکل) و وابستگی', sev: 'serious', band: 'common', pct: '۱–۴٪', pctVal: 2.5, sys: 'عصبی و روانی', act: 'قطع تدریجی تحت نظر پزشک؛ پرهیز از ترکیب با اپیوئیدها.' },
  ],
  'db-lorazepam-1': [
    { r: 'آرام‌بخشی، سرگیجه و عدم تعادل', sev: 'common', band: 'very_common', pct: '۱۰–۲۵٪', pctVal: 16, sys: 'عصبی و روانی', act: 'مناسب‌تر در نارسایی کبدی نسبت به دیازپام ولی با خطر سقوط در سالمندان.' },
    { r: 'تضعیف تنفسی، دلیریوم و سندرم ترک در قطع ناگهانی', sev: 'serious', band: 'common', pct: '۱–۴٪', pctVal: 2.2, sys: 'عصبی و روانی', act: 'پرهیز از ترکیب با اپیوئید و عدم قطع ناگهانی.' },
  ],
  'db-tadalafil-20': [
    { r: 'سردرد، کمردرد، درد عضلانی و سوءهاضمه', sev: 'common', band: 'very_common', pct: '۱۰–۲۰٪', pctVal: 14, sys: 'قلبی-عروقی', act: 'کمردرد معمولاً ظرف ۱۲–۲۴ ساعت ظاهر و طی ۲ روز برطرف می‌شود.' },
    { r: 'افت فشار خون مرگبار با نیترات‌ها', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.08, sys: 'قلبی-عروقی', act: 'منع مصرف مطلق نیترات تا ۴۸ ساعت پس از تادالافیل!' },
    { r: 'پریاپیسم (نعوظ >۴ ساعت) یا کاهش ناگهانی دید/شنوایی', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.04, sys: 'ادراری-تناسلی', act: 'مراجعه فوری به اورژانس.' },
  ],
  'db-verapamil-80': [
    { r: 'یبوست، سرگیجه، سردرد و ادم محیطی', sev: 'common', band: 'very_common', pct: '۱۰–۲۰٪', pctVal: 14, sys: 'گوارشی', act: 'مصرف مایعات و فیبر کافی جهت پیشگیری از یبوست.' },
    { r: 'برادی‌کاردی شدید، بلوک AV و تشدید نارسایی قلبی (HFrEF)', sev: 'serious', band: 'common', pct: '۱–۳٪', pctVal: 2, sys: 'قلبی-عروقی', act: 'پرهیز از مصرف هم‌زمان با بتابلوکرها و منع مصرف در نارسایی سیستولیک قلب.' },
  ],
  'db-glimepiride-2': [
    { r: 'هیپوگلیسمی، سرگیجه و افزایش وزن خفیف', sev: 'common', band: 'very_common', pct: '۱۰–۱۸٪', pctVal: 13, sys: 'متابولیک و غدد', act: 'همراه با اولین وعده غذایی اصلی (صبحانه) مصرف شود.' },
    { r: 'هیپوگلیسمی شدید و طولانی‌مدت به‌ویژه در سالمندان/نارسایی کلیه', sev: 'serious', band: 'common', pct: '۱–۳٪', pctVal: 2, sys: 'متابولیک و غدد', act: 'پایش دقیق قند خون و پرهیز از حذف وعده‌های غذایی.' },
  ],
  'db-meropenem-1000': [
    { r: 'تهوع، اسهال، سردرد و التهاب محل تزریق', sev: 'common', band: 'common', pct: '۲–۶٪', pctVal: 4, sys: 'گوارشی', act: 'پایش علائم گوارشی و تزریق آهسته وریدی.' },
    { r: 'تشنج (به‌ویژه در نارسایی کلیه یا بیماری CNS) و آنافیلاکسی', sev: 'serious', band: 'uncommon', pct: '۰.۱–۰.۸٪', pctVal: 0.4, sys: 'عصبی و روانی', act: 'تعدیل دقیق دوز بر اساس CrCl و منع هم‌زمانی با والپروات (افت شدید سطح والپروات).' },
  ],
  'db-gentamicin-80': [
    { r: 'افزایش گذرای کراتینین سرم و واکنش محل تزریق', sev: 'common', band: 'common', pct: '۵–۱۰٪', pctVal: 7, sys: 'کلیوی', act: 'پایش سریال کراتینین، eGFR و هیدراتاسیون کافی.' },
    { r: 'نفروتوکسیسیتی و اتوتوکسیسیتی برگشت‌ناپذیر (کاهش شنوایی/سرگیجه)', sev: 'serious', band: 'common', pct: '۱–۱۰٪', pctVal: 5, sys: 'چشمی و گوشی', act: 'گزارش فوری وزوز گوش، کاهش شنوایی یا افت حجم ادرار؛ پایش سطح خونی دارو.' },
  ],
  'db-itraconazole-100': [
    { r: 'تهوع، درد شکم، سردرد و راش پوستی', sev: 'common', band: 'common', pct: '۵–۱۲٪', pctVal: 8, sys: 'گوارشی', act: 'کپسول با غذا و پرهیز از PPI (کاهش جذب)؛ محلول ناشتا.' },
    { r: 'نارسایی قلبی (هشدار جعبه سیاه FDA) و آسیب کبدی', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'قلبی-عروقی', act: 'در نارسایی بطنی چپ منع مصرف دارد؛ پایش آنزیم کبدی و تداخلات CYP3A4.' },
  ],
  'db-rifampin-300': [
    { r: 'تغییر رنگ نارنجی-قرمز ادرار، اشک و عرق (بی‌خطر)، تهوع', sev: 'common', band: 'very_common', pct: '۲۰–۵۰٪', pctVal: 30, sys: 'عمومی', act: 'اطلاع‌رسانی به بیمار درباره تغییر رنگ طبیعی مایعات بدن و لنز تماسی.' },
    { r: 'هپاتیت دارویی، ترومبوسیتوپنی و سندرم شبه‌آنفلوانزا', sev: 'serious', band: 'common', pct: '۱–۴٪', pctVal: 2, sys: 'کبدی', act: 'پایش ALT/AST و بیلی‌روبین؛ بررسی تداخل شدید با وارفارین، قرص ضدبارداری و DOAC.' },
  ],
  'db-lamotrigine-50': [
    { r: 'سردرد، سرگیجه، دوبینی، خواب‌آلودگی و راش خوش‌خیم', sev: 'common', band: 'very_common', pct: '۱۰–۲۵٪', pctVal: 16, sys: 'عصبی و روانی', act: 'تیتر بسیار آهسته دوز (به‌ویژه در همراهی با والپروات).' },
    { r: 'سندرم استیونز-جانسون (SJS/TEN) و DRESS (هشدار جعبه سیاه FDA)', sev: 'serious', band: 'uncommon', pct: '۰.۳–۱٪', pctVal: 0.5, sys: 'پوستی و ایمنی', act: 'هرگونه راش پوستی جدید، تاول یا تب نیازمند قطع فوری و ارزیابی اورژانسی است.' },
  ],
  'db-phenytoin-100': [
    { r: 'هیپرپلازی لثه، پرمویی، سرگیجه و نیستاگموس', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 20, sys: 'عصبی و روانی', act: 'رعایت دقیق بهداشت دهان و دندان و پایش سطح سرمی فنی‌توئین.' },
    { r: 'آتاکسی و سمیت عصبی شدید، آریتمی در تزریق سریع و SJS/TEN', sev: 'serious', band: 'uncommon', pct: '۰.۵–۲٪', pctVal: 1.0, sys: 'پوستی و ایمنی', act: 'پایش ECG حین تزریق وریدی و بررسی تداخلات گسترده CYP/پروتئین سرم.' },
  ],
  'db-morphine-10': [
    { r: 'یبوست شدید، تهوع، خواب‌آلودگی و تعریق', sev: 'common', band: 'very_common', pct: '۲۰–۵۰٪', pctVal: 32, sys: 'گوارشی', act: 'تجویز پیشگیرانه ملین در مصرف طولانی و پرهیز از رانندگی.' },
    { r: 'تضعیف تنفسی کشنده و اوردوز (هشدار جعبه سیاه FDA)', sev: 'serious', band: 'common', pct: '۱–۴٪', pctVal: 2.5, sys: 'تنفسی', act: 'پرهیز از هم‌زمانی با بنزودیازپین/الکل؛ دسترسی به نالوکسان در موارد پرخطر.' },
  ],
  'db-levodopa-carbidopa-250': [
    { r: 'تهوع، دیسکینزی و افت فشار خون وضعیتی', sev: 'common', band: 'very_common', pct: '۱۵–۴۰٪', pctVal: 25, sys: 'عصبی و روانی', act: 'مصرف با فاصله از غذای پرپروتئین؛ برخاستن آهسته.' },
    { r: 'توهم، حملات خواب ناگهانی و سندرم شبه‌نورولپتیک بدخیم در قطع ناگهانی', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'عصبی و روانی', act: 'هرگز یک‌باره قطع نشود؛ پایش رفتار و تکانشگری.' },
  ],
  'db-theophylline-200': [
    { r: 'تهوع، بی‌خوابی، لرزش دست و تپش قلب', sev: 'common', band: 'very_common', pct: '۱۰–۲۵٪', pctVal: 16, sys: 'قلبی-عروقی', act: 'پایش پنجره درمانی باریک (سطح سرمی ۱۰–۲۰ یا ۵–۱۵ mcg/mL).' },
    { r: 'آریتمی بطنی و تشنج (سمیت تئوفیلین)', sev: 'serious', band: 'common', pct: '۱–۳٪', pctVal: 2, sys: 'عصبی و روانی', act: 'تداخل شدید با سیپروفلوکساسین و کلاریترومایسین؛ قطع و بررسی فوری سطح سرمی در استفراغ مکرر.' },
  ],
  'db-potassium-chloride-600': [
    { r: 'تهوع، درد معده، نفخ و اسهال', sev: 'common', band: 'common', pct: '۳–۱۰٪', pctVal: 6, sys: 'گوارشی', act: 'حتماً همراه غذا و یک لیوان آب کامل؛ قرص آهسته‌رهش جویده نشود.' },
    { r: 'هایپرکالمی کشنده و زخم یا خونریزی گوارشی', sev: 'serious', band: 'uncommon', pct: '۰.۵–۲٪', pctVal: 1, sys: 'متابولیک و غدد', act: 'پایش پتاسیم سرم به‌ویژه با ACEi/ARB/اسپیرونولاکتون و نارسایی کلیه.' },
  ],
  'db-oxazepam-10': [
    { r: 'خواب‌آلودگی، سرگیجه و عدم تعادل', sev: 'common', band: 'very_common', pct: '۱۰–۲۵٪', pctVal: 16, sys: 'عصبی و روانی', act: 'گزینه ایمن‌تر در سالمندان/نارسایی کبدی نسبت به بنزودیازپین‌های طولانی‌اثر.' },
    { r: 'سقوط، وابستگی و تضعیف تنفسی با اپیوئیدها', sev: 'serious', band: 'common', pct: '۱–۴٪', pctVal: 2, sys: 'عصبی و روانی', act: 'عدم قطع ناگهانی و پرهیز از ترکیب با مخدر یا الکل.' },
  ],
  'db-ivabradine-5': [
    { r: 'فوسفن (درخشش نوری موقت دید) و برادی‌کاردی خفیف', sev: 'common', band: 'very_common', pct: '۱۰–۱۵٪', pctVal: 12, sys: 'چشمی و گوشی', act: 'معمولاً طی ۲ ماه اول برطرف می‌شود؛ احتیاط در رانندگی شبانه.' },
    { r: 'برادی‌کاردی شدید، فیبریلاسیون دهلیزی (AF) و افت هدایت قلبی', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'قلبی-عروقی', act: 'پایش ضربان قلب و منع مصرف در هم‌زمانی با مهارکننده‌های قوی CYP3A4.' },
  ],
  'db-piperacillin-tazobactam-4.5': [
    { r: 'اسهال، تهوع، راش پوستی و التهاب محل تزریق', sev: 'common', band: 'common', pct: '۴–۱۱٪', pctVal: 7, sys: 'گوارشی', act: 'پایش علائم گوارشی و عملکرد کلیه.' },
    { r: 'آنافیلاکسی، CDAD و آسیب حاد کلیوی (به‌ویژه با وانکومایسین)', sev: 'serious', band: 'uncommon', pct: '۰.۵–۲٪', pctVal: 1, sys: 'کلیوی', act: 'بررسی سابقه آلرژی پنی‌سیلین و پایش روزانه کراتینین در ترکیب با وانکومایسین.' },
  ],
  'db-amikacin-500': [
    { r: 'افزایش گذرای کراتینین سرم و واکنش محل تزریق', sev: 'common', band: 'common', pct: '۵–۱۰٪', pctVal: 7, sys: 'کلیوی', act: 'تعدیل دوز بر اساس CrCl و پایش سطح خونی (Peak/Trough).' },
    { r: 'نفروتوکسیسیتی و اتوتوکسیسیتی برگشت‌ناپذیر', sev: 'serious', band: 'common', pct: '۱–۱۰٪', pctVal: 5, sys: 'چشمی و گوشی', act: 'گزارش فوری وزوز گوش، کاهش شنوایی یا کاهش ادرار.' },
  ],
  'db-topiramate-50': [
    { r: 'گزگز دست و پا، کاهش وزن، کندی شناختی و بی‌اشتهایی', sev: 'common', band: 'very_common', pct: '۱۵–۳۵٪', pctVal: 22, sys: 'عصبی و روانی', act: 'نوشیدن آب کافی جهت پیشگیری از سنگ کلیه.' },
    { r: 'اسیدوز متابولیک، گلوکوم زاویه بسته حاد و ناهنجاری جنینی (شکاف کام)', sev: 'serious', band: 'uncommon', pct: '۰.۵–۲٪', pctVal: 1, sys: 'چشمی و گوشی', act: 'پیشگیری مطمئن از بارداری؛ مراجعه فوری در صورت درد/تاری دید حاد چشم.' },
  ],
  'db-olanzapine-5': [
    { r: 'افزایش وزن، خواب‌آلودگی، یبوست و افزایش اشتها', sev: 'common', band: 'very_common', pct: '۱۵–۴۰٪', pctVal: 26, sys: 'متابولیک و غدد', act: 'پایش وزن، قند خون ناشتا و پروفایل لیپیدی.' },
    { r: 'سندرم متابولیک، دیابت، NMS و افزایش مرگ‌ومیر در دمانس سالمندان', sev: 'serious', band: 'common', pct: '۱–۴٪', pctVal: 2, sys: 'عصبی و روانی', act: 'هشدار جعبه سیاه FDA در سالمندان مبتلا به دمانس؛ عدم ترکیب با بنزودیازپین تزریقی.' },
  ],
  'db-risperidone-1': [
    { r: 'خواب‌آلودگی، افزایش وزن، پرولاکتین بالا و لرزش/اکستراپیرامیدال', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 18, sys: 'عصبی و روانی', act: 'پایش علائم حرکتی (EPS) و قند/لیپید سرم.' },
    { r: 'افزایش مرگ‌ومیر در دمانس سالمندان، دیسکینزی تاخیری و NMS', sev: 'serious', band: 'uncommon', pct: '۰.۵–۲٪', pctVal: 1, sys: 'عصبی و روانی', act: 'استفاده از حداقل دوز مؤثر و بررسی ECG در خطر QT.' },
  ],
  'db-haloperidol-5': [
    { r: 'علائم اکستراپیرامیدال (دیستونی، آکاتزی، پارکینسونیسم)', sev: 'common', band: 'very_common', pct: '۱۵–۴۰٪', pctVal: 25, sys: 'عصبی و روانی', act: 'آمادگی برای درمان EPS و پرهیز از دوز بالا در سالمندان.' },
    { r: 'طولانی‌شدن QTc/تورساد، NMS و مرگ‌ومیر در دمانس سالمندان', sev: 'serious', band: 'uncommon', pct: '۰.۵–۲٪', pctVal: 1, sys: 'قلبی-عروقی', act: 'پایش ECG و الکترولیت‌ها به‌ویژه در تزریق وریدی.' },
  ],
  'db-bupropion-150': [
    { r: 'بی‌خوابی، خشکی دهان، اضطراب، سردرد و کاهش وزن', sev: 'common', band: 'very_common', pct: '۱۰–۲۵٪', pctVal: 17, sys: 'عصبی و روانی', act: 'مصرف صبح‌ها جهت کاهش بی‌خوابی؛ قرص SR/XL خرد نشود.' },
    { r: 'تشنج وابسته به دوز و تغییرات خلقی/خودکشی', sev: 'serious', band: 'uncommon', pct: '۰.۱–۰.۴٪', pctVal: 0.25, sys: 'عصبی و روانی', act: 'منع مصرف در سابقه صرع، بی‌اشتهایی عصبی یا پرخوری عصبی.' },
  ],
  'db-ergotamine-caffeine': [
    { r: 'تهوع، استفراغ، سرگیجه و درد عضلانی', sev: 'common', band: 'common', pct: '۵–۱۲٪', pctVal: 8, sys: 'گوارشی', act: 'رعایت دقیق سقف هفتگی مصرف (حداکثر ۶ mg/روز یا ۱۰ mg/هفته).' },
    { r: 'ایسکمی شدید محیطی/قلبی (ارگوتیسم) با مهارکننده‌های CYP3A4', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.08, sys: 'قلبی-عروقی', act: 'منع مصرف مطلق با کلاریترومایسین، تریپتان‌ها (<۲۴ ساعت) و بارداری.' },
  ],
  'db-eplerenone-25': [
    { r: 'سرگیجه، خستگی و افزایش پتاسیم سرم', sev: 'common', band: 'common', pct: '۳–۸٪', pctVal: 5.5, sys: 'متابولیک و غدد', act: 'عوارض هورمونی (ژنیکوماستی) کمتر از اسپیرونولاکتون.' },
    { r: 'هایپرکالمی شدید و تشدید نارسایی کلیه', sev: 'serious', band: 'common', pct: '۱–۴٪', pctVal: 2.5, sys: 'کلیوی', act: 'پایش پتاسیم و کراتینین سرم؛ منع مصرف با مهارکننده قوی CYP3A4.' },
  ],
  'db-liraglutide-6': [
    { r: 'تهوع، استفراغ، اسهال و کاهش اشتها (به‌ویژه در هفته‌های اول)', sev: 'common', band: 'very_common', pct: '۱۵–۴۰٪', pctVal: 26, sys: 'گوارشی', act: 'افزایش تدریجی هفتگی دوز جهت افزایش تحمل گوارشی.' },
    { r: 'پانکراتیت حاد و هشدار تومور مدولاری تیروئید (MTC)', sev: 'serious', band: 'uncommon', pct: '۰.۱–۰.۵٪', pctVal: 0.25, sys: 'گوارشی', act: 'منع مصرف در سابقه شخصی/خانوادگی MTC یا MEN2؛ قطع فوری در درد شدید شکم.' },
  ],
  'db-azathioprine-50': [
    { r: 'تهوع، بی‌اشتهایی، افزایش خفیف آنزیم کبدی و ریزش مو', sev: 'common', band: 'very_common', pct: '۱۰–۲۰٪', pctVal: 14, sys: 'گوارشی', act: 'مصرف همراه غذا؛ بررسی فعالیت TPMT/NUDT15 پیش از شروع.' },
    { r: 'سرکوب شدید مغز استخوان (به‌ویژه با آلوپورینول/فبوکسوستات) و لنفوم', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'خونی و انعقادی', act: 'منع مصرف با فبوکسوستات و کاهش ۷۵٪ دوز با آلوپورینول؛ CBC منظم.' },
  ],
  'db-cyclosporine-100': [
    { r: 'لرزش، هیپرپلازی لثه، پرمویی و فشار خون بالا', sev: 'common', band: 'very_common', pct: '۲۰–۵۰٪', pctVal: 32, sys: 'کلیوی', act: 'پایش سطح سرمی (C0/C2) و پرهیز از تعویض بی‌هماهنگی برندها.' },
    { r: 'نفروتوکسیسیتی، هایپرکالمی، عفونت فرصت‌طلب و بدخیمی', sev: 'serious', band: 'common', pct: '۱۰–۲۵٪', pctVal: 15, sys: 'کلیوی', act: 'تداخلات گسترده CYP3A4؛ پایش سریال کراتینین و پتاسیم.' },
  ],
  'db-tacrolimus-1': [
    { r: 'لرزش، سردرد، بی‌خوابی، اسهال و افزایش قند خون', sev: 'common', band: 'very_common', pct: '۲۰–۵۰٪', pctVal: 30, sys: 'عصبی و روانی', act: 'پایش سطح دره سرمی (Trough) و مصرف منظم در زمان ثابت نسبت به غذا.' },
    { r: 'نفروتوکسیسیتی، دیابت پس از پیوند، هایپرکالمی و عفونت‌های شدید', sev: 'serious', band: 'common', pct: '۱۰–۲۰٪', pctVal: 14, sys: 'کلیوی', act: 'تداخلات شدید CYP3A4 (کلاریترومایسین، آزول‌ها، گریپ‌فروت).' },
  ],
  'db-tamoxifen-20': [
    { r: 'گرگرفتگی، ترشحات واژینال، تهوع و نامنظمی قاعدگی', sev: 'common', band: 'very_common', pct: '۲۰–۶۰٪', pctVal: 38, sys: 'ادراری-تناسلی', act: 'معاینه سالانه زنان و گزارش خونریزی غیرعادی واژینال.' },
    { r: 'ترومبوآمبولی وریدی (DVT/PE)، سرطان اندومتر و سکته مغزی', sev: 'serious', band: 'common', pct: '۱–۳٪', pctVal: 1.8, sys: 'خونی و انعقادی', act: 'هشدار جعبه سیاه FDA؛ پرهیز از مهارکننده‌های قوی CYP2D6 (فلوکستین/پاروکستین).' },
  ],
  'db-nortriptyline-25': [
    { r: 'خشکی دهان، یبوست، خواب‌آلودگی و تاری دید', sev: 'common', band: 'very_common', pct: '۲۰–۴۰٪', pctVal: 28, sys: 'عصبی و روانی', act: 'مصرف شبانه؛ احتیاط در سالمندان (فهرست Beers).' },
    { r: 'آریتمی قلبی (QRS/QT)، افت فشار وضعیتی و سمیت مرگبار در اوردوز', sev: 'serious', band: 'uncommon', pct: '۰.۵–۲٪', pctVal: 1, sys: 'قلبی-عروقی', act: 'انجام ECG در سالمندان/بیماران قلبی و بررسی افکار خودکشی.' },
  ],
  'db-methylphenidate-10': [
    { r: 'کاهش اشتها، بی‌خوابی، سردرد و تپش قلب', sev: 'common', band: 'very_common', pct: '۱۵–۳۵٪', pctVal: 22, sys: 'عصبی و روانی', act: 'مصرف صبح/ظهر؛ پایش قد و وزن در کودکان.' },
    { r: 'سوءمصرف/وابستگی، عوارض قلبی‌عروقی جدی و تشدید روان‌پریشی یا تیک', sev: 'serious', band: 'uncommon', pct: '۰.۵–۲٪', pctVal: 1, sys: 'قلبی-عروقی', act: 'ارزیابی قلبی پیش از شروع؛ منع مصرف با MAOI.' },
  ],
  'db-repaglinide-1': [
    { r: 'هیپوگلیسمی، سردرد و عفونت دستگاه تنفسی فوقانی', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 16, sys: 'متابولیک و غدد', act: 'مصرف ۱۵–۳۰ دقیقه قبل غذا؛ حذف نوبت در صورت حذف وعده غذایی.' },
    { r: 'هیپوگلیسمی شدید (به‌ویژه در همراهی با جم‌فیبروزیل)', sev: 'serious', band: 'uncommon', pct: '۰.۵–۲٪', pctVal: 1, sys: 'متابولیک و غدد', act: 'منع مصرف مطلق با جم‌فیبروزیل.' },
  ],
  'db-interferon-beta-1a-30': [
    { r: 'علائم شبه‌آنفلوانزا (تب، لرز، بدن‌درد) و واکنش محل تزریق', sev: 'common', band: 'very_common', pct: '۳۰–۶۰٪', pctVal: 45, sys: 'عمومی', act: 'تزریق عصر/شب و مصرف استامینوفن یا ایبوپروفن با نظر پزشک.' },
    { r: 'افسردگی شدید، آسیب کبدی و افت گلبول‌های خون', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'کبدی', act: 'پایش دوره‌ای CBC، ALT/AST، TSH و خلق بیمار.' },
  ],
  'db-erythropoietin-4000': [
    { r: 'افزایش فشار خون، سردرد و درد مفاصل', sev: 'common', band: 'very_common', pct: '۱۰–۲۵٪', pctVal: 18, sys: 'قلبی-عروقی', act: 'کنترل فشار خون پیش از شروع و طی درمان.' },
    { r: 'ترومبوز، سکته و مرگ‌ومیر در هدف هموگلوبین بالا (>۱۱ g/dL)', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'خونی و انعقادی', act: 'هشدار جعبه سیاه FDA: پایش دقیق هموگلوبین و ذخیره آهن.' },
  ],
  'db-pramipexole-018': [
    { r: 'تهوع، سرگیجه، ادم مچ پا و خواب‌آلودگی', sev: 'common', band: 'very_common', pct: '۱۵–۳۰٪', pctVal: 22, sys: 'عصبی و روانی', act: 'مصرف همراه غذا؛ تطبیق دقیق دوز پایه و نمک.' },
    { r: 'حملات ناگهانی خواب، توهم، DAWS و اختلال کنترل تکانه', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'عصبی و روانی', act: 'هرگز یک‌باره قطع نشود؛ پرهیز از رانندگی در خواب‌آلودگی.' },
  ],
  'db-amlodipine-valsartan-hctz-5-160-12.5': [
    { r: 'سرگیجه، ادم محیطی، سردرد و تکرر ادرار', sev: 'common', band: 'common', pct: '۴–۱۰٪', pctVal: 7, sys: 'قلبی-عروقی', act: 'مصرف صبح‌ها و برخاستن آهسته.' },
    { r: 'افت فشار شدید، آسیب حاد کلیوی (Triple Whammy) و سمیت جنینی', sev: 'serious', band: 'uncommon', pct: '۰.۵–۲٪', pctVal: 1, sys: 'کلیوی', act: 'منع مصرف مطلق در بارداری؛ پایش پتاسیم، سدیم و کراتینین.' },
  ],
  'db-metformin-glibenclamide-500-2.5': [
    { r: 'تهوع، اسهال، طعم فلزی و افزایش وزن خفیف', sev: 'common', band: 'very_common', pct: '۱۵–۳۰٪', pctVal: 22, sys: 'گوارشی', act: 'مصرف حتماً همراه وعده غذایی.' },
    { r: 'هیپوگلیسمی شدید/طولانی و اسیدوز لاکتیک (eGFR<30)', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'متابولیک و غدد', act: 'منع مصرف در eGFR<30 و همراه داشتن قند سریع‌الجذب.' },
  ],
  'db-naloxone-04': [
    { r: 'علائم ترک حاد اپیوئیدی (تهوع، تعریق، بی‌قراری)', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 18, sys: 'عصبی و روانی', act: 'تیتر آهسته دوز برای بازگشت تنفس.' },
    { r: 'بازگشت تضعیف تنفسی (Renarcotization) و ادم ریوی حاد', sev: 'serious', band: 'common', pct: '۱–۴٪', pctVal: 2, sys: 'تنفسی', act: 'پایش بیمارستانی حداقل ۲–۴ ساعت (طولانی‌تر در متادون).' },
  ],
  'db-mycophenolate-500': [
    { r: 'اسهال، تهوع، لرزش و سردرد', sev: 'common', band: 'very_common', pct: '۲۰–۴۵٪', pctVal: 30, sys: 'گوارشی', act: 'فاصله با آنتی‌اسیدها؛ بررسی اثر PPI.' },
    { r: 'تراتوژن بسیار شدید، سرکوب مغز استخوان و عفونت‌های فرصت‌طلب (PML)', sev: 'serious', band: 'common', pct: '۵–۱۵٪', pctVal: 8, sys: 'خونی و انعقادی', act: 'پیشگیری مطمئن از بارداری و انجام دوره‌ای CBC.' },
  ],
  'db-capecitabine-500': [
    { r: 'سندرم دست‌وپا، اسهال، استوماتیت و تهوع', sev: 'common', band: 'very_common', pct: '۳۰–۶۰٪', pctVal: 45, sys: 'پوستی و ایمنی', act: 'مرطوب‌کننده دست و پا و گزارش فوری تاول یا اسهال مکرر.' },
    { r: 'خونریزی مرگبار با وارفارین و سمیت شدید در کمبود DPD', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'خونی و انعقادی', act: 'هشدار جعبه سیاه FDA؛ پایش مکرر INR و CBC.' },
  ],
  'db-deferasirox-500': [
    { r: 'اسهال، تهوع، درد شکم و راش پوستی', sev: 'common', band: 'very_common', pct: '۱۵–۳۵٪', pctVal: 24, sys: 'گوارشی', act: 'تطبیق دقیق تفاوت دوز فرم حل‌شونده و روکش‌دار.' },
    { r: 'نارسایی کلیه، نارسایی کبدی و خونریزی گوارشی', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'کلیوی', act: 'پایش ماهانه کراتینین، پروتئین ادرار و ALT/AST.' },
  ],
  'db-pyridostigmine-60': [
    { r: 'کرامپ شکمی، اسهال، افزایش بزاق و تعریق', sev: 'common', band: 'very_common', pct: '۱۵–۳۵٪', pctVal: 24, sys: 'گوارشی', act: 'مصرف همراه غذا و حفظ دقیق زمان‌بندی.' },
    { r: 'بحران کولینرژیک (ضعف تنفسی و برادی‌کاردی شدید)', sev: 'serious', band: 'uncommon', pct: '۰.۵–۲٪', pctVal: 1, sys: 'تنفسی', act: 'مراجعه فوری در افزایش ناگهانی ضعف عضلانی یا تنگی نفس.' },
  ],
  'db-misoprostol-200': [
    { r: 'اسهال شدید، کرامپ شکمی و تهوع', sev: 'common', band: 'very_common', pct: '۱۳–۴۰٪', pctVal: 25, sys: 'گوارشی', act: 'پرهیز از آنتی‌اسید حاوی منیزیم.' },
    { r: 'پارگی رحم، خونریزی شدید و سقط در بارداری', sev: 'serious', band: 'common', pct: '۱–۳٪', pctVal: 2, sys: 'ادراری-تناسلی', act: 'هشدار جعبه سیاه FDA؛ منع مصرف مطلق در بارداری خارج از پروتکل بیمارستانی.' },
  ],
  'db-dimethyl-fumarate-240': [
    { r: 'گرگرفتگی پوستی، تهوع، اسهال و درد شکم', sev: 'common', band: 'very_common', pct: '۲۰–۴۰٪', pctVal: 30, sys: 'پوستی و ایمنی', act: 'مصرف همراه غذا گرگرفتگی را کاهش می‌دهد.' },
    { r: 'لنفوپنی شدید، PML و آسیب کبدی', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'خونی و انعقادی', act: 'پایش CBC هر ۶ ماه و بررسی ALT/AST.' },
  ],
  'db-follitropin-alfa-75': [
    { r: 'درد محل تزریق، نفخ لگن و سردرد', sev: 'common', band: 'very_common', pct: '۱۰–۲۵٪', pctVal: 16, sys: 'ادراری-تناسلی', act: 'پایش سونوگرافیک سریال در مرکز ناباروری.' },
    { r: 'سندرم تحریک بیش‌ازحد تخمدان (OHSS) و پیچ‌خوردگی تخمدان', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'ادراری-تناسلی', act: 'مراجعه فوری در افزایش ناگهانی وزن، تنگی نفس یا درد شدید شکم.' },
  ],
  'db-lidocaine-2': [
    { r: 'بی‌حسی موضعی و سرگیجه خفیف', sev: 'common', band: 'common', pct: '۲–۸٪', pctVal: 5, sys: 'عصبی و روانی', act: 'عدم استفاده از فرم اپی‌نفرین‌دار در انتهاها.' },
    { r: 'سمیت سیستمیک بی‌حس‌کننده موضعی (LAST): تشنج و ایست قلبی', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.08, sys: 'قلبی-عروقی', act: 'پایش ECG و علائم اولیه (وزوز گوش، طعم فلزی).' },
  ],
  'db-propofol-10': [
    { r: 'درد محل تزریق، افت فشار خون و آپنه گذرا', sev: 'common', band: 'very_common', pct: '۱۰–۴۰٪', pctVal: 24, sys: 'قلبی-عروقی', act: 'فقط با تجهیزات کامل احیا و مانیتورینگ تنفس.' },
    { r: 'سندرم تزریق پروپوفول (PRIS): اسیدوز، رابدومیولیز و نارسایی قلبی', sev: 'serious', band: 'rare', pct: '<۰.۱٪', pctVal: 0.08, sys: 'متابولیک و غدد', act: 'پایش تری‌گلیسیرید، CK و اسید-باز در انفوزیون طولانی ICU.' },
  ],
  'db-albumin-20': [
    { r: 'تب خفیف، گرگرفتگی، تهوع و کهیر', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'پوستی و ایمنی', act: 'کاهش سرعت تزریق و پایش علائم آلرژیک.' },
    { r: 'اضافه‌بار حجم، ادم ریوی حاد و آنافیلاکسی نادر', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.5, sys: 'قلبی-عروقی', act: 'عدم رقیق‌سازی با آب مقطر و پایش صداهای ریوی.' },
  ],
  'db-ivig-5g': [
    { r: 'سردرد، تب و لرز، درد عضلانی و تهوع', sev: 'common', band: 'very_common', pct: '۲۰–۵۰٪', pctVal: 32, sys: 'عمومی', act: 'شروع آهسته تزریق و هیدراتاسیون کافی.' },
    { r: 'ترومبوآمبولی (DVT/سکته)، آسیب حاد کلیوی و مننژیت آسپتیک', sev: 'serious', band: 'uncommon', pct: '۰.۵–۲٪', pctVal: 1, sys: 'خونی و انعقادی', act: 'هشدار جعبه سیاه FDA؛ پایش کراتینین و علائم ترومبوز.' },
  ],
  'db-neostigmine-05': [
    { r: 'تهوع، کرامپ شکمی و افزایش بزاق/ترشحات', sev: 'common', band: 'very_common', pct: '۱۰–۳۰٪', pctVal: 18, sys: 'گوارشی', act: 'همراهی با آنتی‌کولینرژیک (آتروپین/گلیکوپیرولات).' },
    { r: 'برادی‌کاردی شدید، برونکواسپاسم و بحران کولینرژیک', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'قلبی-عروقی', act: 'پایش ECG و SpO2 در اتاق عمل.' },
  ],
  'db-rocuronium-10': [
    { r: 'تغییرات گذرای فشار خون و تاکی‌کاردی خفیف', sev: 'common', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'قلبی-عروقی', act: 'پایش همودینامیک حین القای بیهوشی.' },
    { r: 'فلج کامل تنفسی و آنافیلاکسی حین بیهوشی', sev: 'serious', band: 'uncommon', pct: '۰.۱–۰.۵٪', pctVal: 0.25, sys: 'تنفسی', act: 'داروی فوق‌پرخطر؛ تنها با تهویه مکانیکی و آرام‌بخشی هم‌زمان.' },
  ],
  'db-atomoxetine-40': [
    { r: 'کاهش اشتها، تهوع، بی‌خوابی و خشکی دهان', sev: 'common', band: 'very_common', pct: '۱۵–۳۰٪', pctVal: 20, sys: 'گوارشی', act: 'مصرف صبح همراه غذا.' },
    { r: 'افکار خودکشی در نوجوانان، آسیب کبدی و افزایش فشار/نبض', sev: 'serious', band: 'uncommon', pct: '۰.۳–۱٪', pctVal: 0.5, sys: 'عصبی و روانی', act: 'هشدار جعبه سیاه FDA؛ پایش خلق و فشار خون.' },
  ],
  'db-liothyronine-25': [
    { r: 'تپش قلب، لرزش دست، بی‌خوابی و تعریق', sev: 'common', band: 'common', pct: '۵–۱۵٪', pctVal: 9, sys: 'متابولیک و غدد', act: 'تیتر آهسته بر اساس TSH و علائم قلبی.' },
    { r: 'آریتمی قلبی، آنژین و مرگ ناگهانی در سوءمصرف برای لاغری', sev: 'serious', band: 'uncommon', pct: '۰.۱–۱٪', pctVal: 0.4, sys: 'قلبی-عروقی', act: 'هشدار جعبه سیاه FDA؛ ممنوعیت مصرف جهت کاهش وزن.' },
  ],
  'db-tetrabenazine-25': [
    { r: 'خواب‌آلودگی، بی‌قراری (آکاتزی) و پارکینسونیسم', sev: 'common', band: 'very_common', pct: '۱۵–۳۵٪', pctVal: 24, sys: 'عصبی و روانی', act: 'تنظیم دوز در مصرف مهارکننده‌های CYP2D6.' },
    { r: 'افسردگی شدید و افکار خودکشی (هشدار جعبه سیاه FDA)', sev: 'serious', band: 'common', pct: '۲–۱۵٪', pctVal: 6, sys: 'عصبی و روانی', act: 'منع مصرف در افسردگی درمان‌نشده؛ پایش نزدیک خلق.' },
  ],
  'db-buserelin-05': [
    { r: 'گرگرفتگی، تعریق شبانه، سردرد و خشکی واژن', sev: 'common', band: 'very_common', pct: '۲۰–۶۰٪', pctVal: 35, sys: 'متابولیک و غدد', act: 'معمولاً ناشی از سرکوب هورمونی است.' },
    { r: 'تشدید موقت علائم اولیه (Flare) و کاهش تراکم استخوان', sev: 'serious', band: 'common', pct: '۱–۵٪', pctVal: 2.5, sys: 'عضلانی-اسکلتی', act: 'پایش تراکم استخوان در درمان طولانی.' },
  ],
};

const SERIOUS_KEYWORDS =
  /آنافیلاکسی|آنژیوادم|خونریزی|استیونز|SJS|TEN|DRESS|رابدومیولیز|سمیت|نارسایی|آریتمی|تورساد|QT|پانکراتیت|کولیت|هپاتیت|یرقان|مسمومیت|تشنج|خودکشی|ترومبوسیتوپنی|آگرانولوسیتوز|سرکوب مغز|تراتوژن|نکروز|مرگ|کشنده|فشار داخل جمجمه|اسیدوز|هیپوگلیسمی شدید|هایپرکالمی|بلوک|فیبروز|پارگی تاندون|پرفوراسیون|زخم گوارشی|هماتوم|HIT|TTP|اپتیک/i;

function inferOrganSystem(text: string): AdrOrganSystem {
  if (/معده|گوارش|تهوع|استفراغ|اسهال|یبوست|شکم|کولیت|طعم|دهان|ملنا|نفخ|سوءهاضمه/.test(text)) return 'گوارشی';
  if (/کبد|یرقان|هپاتیت|ALT|AST|آمونیاک/.test(text)) return 'کبدی';
  if (/کلیه|کلیوی|ادرار|کراتینین|نفریت|تکرر/.test(text)) return 'کلیوی';
  if (/قلب|فشار خون|نبض|تپش|برادی|تاکی|آریتمی|QT|ادم|ورم مچ|آنژین|گرگرفتگی/.test(text)) return 'قلبی-عروقی';
  if (/خونریزی|کبودی|پلاکت|انعقاد|HIT|TTP|آنمی|گلبول|مغز استخوان|INR/.test(text)) return 'خونی و انعقادی';
  if (/راش|پوست|خارش|کهیر|آنژیوادم|آنافیلاکسی|SJS|TEN|DRESS|نور|خشکی لب|ریزش مو|حساسیت/.test(text)) return 'پوستی و ایمنی';
  if (/سرفه|تنفس|آسم|برونکواسپاسم|ریه|پنومونیت/.test(text)) return 'تنفسی';
  if (/سردرد|سرگیجه|خواب|بی‌خوابی|اضطراب|افسردگی|خودکشی|تشنج|نوروپاتی|گزگز|لرزش|دوبینی|خلق/.test(text)) return 'عصبی و روانی';
  if (/قند|تیروئید|پتاسیم|سدیم|منیزیم|اسیدوز|تیروکسین|وزن|ژنیکوماستی|قاعدگی|آدرنال/.test(text)) return 'متابولیک و غدد';
  if (/عضل|تاندون|مفصل|استخوان|رابدومیولیز|CK/.test(text)) return 'عضلانی-اسکلتی';
  if (/جنسی|واژن|پروستات|تناسلی|احتباس ادرار/.test(text)) return 'ادراری-تناسلی';
  if (/چشم|دید|قرنیه|گوش|شنوایی|وزوز/.test(text)) return 'چشمی و گوشی';
  return 'عمومی';
}

function buildFallbackProfile(medication: MedicationItem): AdrProfile {
  const items: AdverseDrugReaction[] = [];
  const seen = new Set<string>();

  for (const effect of medication.safety.commonSideEffects) {
    const clean = effect.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const isSerious = SERIOUS_KEYWORDS.test(clean);
    items.push({
      id: `${medication.id}-se-${items.length + 1}`,
      reaction: clean,
      severity: isSerious ? 'serious' : 'common',
      frequencyBand: 'unknown',
      incidenceLabel: 'نامشخص',
      incidenceSortValue: -1,
      system: inferOrganSystem(clean),
      clinicalAction: isSerious
        ? 'در صورت بروز یا تشدید علائم، مصرف دارو را با نظر پزشک قطع و ارزیابی فوری انجام دهید.'
        : 'پایش بالینی و ارائه مشاوره؛ در صورت تداوم یا آزاردهنده بودن با داروساز یا پزشک بررسی شود.',
      sourceKind: 'label_classified_unknown',
    });
  }

  for (const warning of medication.safety.criticalWarnings) {
    const clean = warning.trim();
    if (!clean || !SERIOUS_KEYWORDS.test(clean)) continue;
    // Keep concise label — avoid duplicating huge multi-sentence notes already in Warnings box.
    const shortLabel = clean.split(/[؛.]/)[0]?.trim() || clean;
    const key = shortLabel.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    items.push({
      id: `${medication.id}-cw-${items.length + 1}`,
      reaction: shortLabel,
      severity: 'serious',
      frequencyBand: 'unknown',
      incidenceLabel: 'نامشخص',
      incidenceSortValue: -1,
      system: inferOrganSystem(clean),
      clinicalAction: 'مورد پرخطر مونوگراف: ارزیابی دقیق پیش از تحویل و آموزش علائم هشدار به بیمار.',
      sourceKind: 'label_classified_unknown',
    });
  }

  return {
    drugId: medication.id,
    hasCuratedIncidence: false,
    referenceNote:
      'دسته‌بندی کیفی از اطلاعات مونوگراف فعلی استخراج شده است؛ درصد دقیق بروز این دارو هنوز ثبت نشده و باید با بروشور رسمی (FDA/SmPC/TTAC) تطبیق داده شود.',
    items,
  };
}

const GENERIC_TO_ADR_ID: Readonly<Record<string, string>> = {
  acetaminophen: 'db-acetaminophen-500',
  paracetamol: 'db-acetaminophen-500',
  'acetaminophen (paracetamol)': 'db-acetaminophen-500',
  ibuprofen: 'db-ibuprofen-400',
  naproxen: 'db-naproxen-500',
  aspirin: 'db-aspirin-80',
  'acetylsalicylic acid': 'db-aspirin-80',
  amoxicillin: 'db-amoxicillin-500',
  'amoxicillin / clavulanate': 'db-coamoxiclav-625',
  'amoxicillin/clavulanate': 'db-coamoxiclav-625',
  'co-amoxiclav': 'db-coamoxiclav-625',
  azithromycin: 'db-azithromycin-500',
  clarithromycin: 'db-clarithromycin-500',
  cefixime: 'db-cefixime-400',
  ciprofloxacin: 'db-ciprofloxacin-500',
  metronidazole: 'db-metronidazole-250',
  'sulfamethoxazole / trimethoprim': 'db-cotrimoxazole-480',
  'sulfamethoxazole / trimethoprim (tmp-smx)': 'db-cotrimoxazole-480',
  'co-trimoxazole': 'db-cotrimoxazole-480',
  'tmp-smx': 'db-cotrimoxazole-480',
  vancomycin: 'db-vancomycin-1000',
  linezolid: 'db-linezolid-600',
  warfarin: 'db-warfarin-5',
  'warfarin sodium': 'db-warfarin-5',
  heparin: 'db-heparin-5000',
  'heparin sodium': 'db-heparin-5000',
  'heparin sodium (unfractionated)': 'db-heparin-5000',
  enoxaparin: 'db-enoxaparin-40',
  rivaroxaban: 'db-rivaroxaban-15',
  apixaban: 'db-apixaban-5',
  clopidogrel: 'db-clopidogrel-75',
  atorvastatin: 'db-atorvastatin-20',
  rosuvastatin: 'db-rosuvastatin-10',
  amlodipine: 'db-amlodipine-5',
  enalapril: 'db-enalapril-10',
  lisinopril: 'db-lisinopril-10',
  losartan: 'db-losartan-50',
  'losartan potassium': 'db-losartan-50',
  metoprolol: 'db-metoprolol-50',
  furosemide: 'db-furosemide-40',
  spironolactone: 'db-spironolactone-25',
  digoxin: 'db-digoxin-025',
  amiodarone: 'db-amiodarone-200',
  metformin: 'db-metformin-500er',
  'metformin hcl': 'db-metformin-500er',
  'metformin hcl er': 'db-metformin-500er',
  empagliflozin: 'db-empagliflozin-10',
  glibenclamide: 'db-glibenclamide-5',
  glyburide: 'db-glibenclamide-5',
  'glibenclamide (glyburide)': 'db-glibenclamide-5',
  'insulin glargine': 'db-insulin-glargine-100',
  levothyroxine: 'db-levothyroxine-50',
  'levothyroxine sodium': 'db-levothyroxine-50',
  omeprazole: 'db-omeprazole-20',
  pantoprazole: 'db-pantoprazole-40',
  prednisolone: 'db-prednisolone-5',
  sertraline: 'db-sertraline-50',
  fluoxetine: 'db-fluoxetine-20',
  'sodium valproate': 'db-valproate-500',
  'valproic acid': 'db-valproate-500',
  'sodium valproate / valproic acid': 'db-valproate-500',
  carbamazepine: 'db-carbamazepine-200',
  lithium: 'db-lithium-300',
  'lithium carbonate': 'db-lithium-300',
  methotrexate: 'db-methotrexate-2.5',
  salbutamol: 'db-salbutamol-100',
  albuterol: 'db-salbutamol-100',
  'salbutamol (albuterol)': 'db-salbutamol-100',
  cetirizine: 'db-cetirizine-10',
  montelukast: 'db-montelukast-10',
  tramadol: 'db-tramadol-50',
  'ferrous sulfate': 'db-ferrous-sulfate',
  isotretinoin: 'db-isotretinoin-20',
  allopurinol: 'db-allopurinol-100',
  nitroglycerin: 'db-nitroglycerin-04',
  ticagrelor: 'db-ticagrelor-90',
  levofloxacin: 'db-levofloxacin-500',
  ketorolac: 'db-ketorolac-10',
  colchicine: 'db-colchicine-1',
  alprazolam: 'db-alprazolam-05',
  zolpidem: 'db-zolpidem-10',
  sildenafil: 'db-sildenafil-50',
  dabigatran: 'db-dabigatran-110',
  'sacubitril / valsartan': 'db-sacubitril-valsartan-97',
  febuxostat: 'db-febuxostat-40',
  desmopressin: 'db-desmopressin-01',
  ceftriaxone: 'db-ceftriaxone-1g',
  'insulin aspart': 'db-insulin-aspart-100',
  'insulin nph': 'db-insulin-nph',
  'insulin regular': 'db-insulin-regular',
  methimazole: 'db-methimazole-5',
  propylthiouracil: 'db-propylthiouracil-50',
  alendronate: 'db-alendronate-70',
  'alendronate sodium': 'db-alendronate-70',
  clonazepam: 'db-clonazepam-1',
  diazepam: 'db-diazepam-5',
  lorazepam: 'db-lorazepam-1',
  tadalafil: 'db-tadalafil-20',
  verapamil: 'db-verapamil-80',
  glimepiride: 'db-glimepiride-2',
  meropenem: 'db-meropenem-1000',
  gentamicin: 'db-gentamicin-80',
  itraconazole: 'db-itraconazole-100',
  rifampin: 'db-rifampin-300',
  lamotrigine: 'db-lamotrigine-50',
  phenytoin: 'db-phenytoin-100',
  morphine: 'db-morphine-10',
  'levodopa / carbidopa': 'db-levodopa-carbidopa-250',
  theophylline: 'db-theophylline-200',
  'potassium chloride': 'db-potassium-chloride-600',
  oxazepam: 'db-oxazepam-10',
  ivabradine: 'db-ivabradine-5',
  'piperacillin / tazobactam': 'db-piperacillin-tazobactam-4.5',
  amikacin: 'db-amikacin-500',
  topiramate: 'db-topiramate-50',
  olanzapine: 'db-olanzapine-5',
  risperidone: 'db-risperidone-1',
  haloperidol: 'db-haloperidol-5',
  bupropion: 'db-bupropion-150',
  'ergotamine / caffeine': 'db-ergotamine-caffeine',
  eplerenone: 'db-eplerenone-25',
  liraglutide: 'db-liraglutide-6',
  azathioprine: 'db-azathioprine-50',
  cyclosporine: 'db-cyclosporine-100',
  tacrolimus: 'db-tacrolimus-1',
  tamoxifen: 'db-tamoxifen-20',
  nortriptyline: 'db-nortriptyline-25',
  methylphenidate: 'db-methylphenidate-10',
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

function normalizeGenericKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Resolve curated ADR profile by exact formulary id, or safe exact generic-name match.
 * Falls back to deterministic qualitative classification with `unknown` incidence — never invents percentages.
 */
export function getAdverseDrugReactions(medication: MedicationItem): AdrProfile {
  const direct = CURATED_RAW[medication.id];
  const mappedId = !direct ? GENERIC_TO_ADR_ID[normalizeGenericKey(medication.genericName)] : undefined;
  const rows = direct ?? (mappedId ? CURATED_RAW[mappedId] : undefined);
  const resolvedId = direct ? medication.id : mappedId;

  if (rows && resolvedId) {
    return {
      drugId: resolvedId,
      hasCuratedIncidence: true,
      referenceNote:
        'محدوده درصد بروز بر اساس دسته‌بندی استاندارد CIOMS و منابع مرجع دارویی (نیازمند تأیید نهایی داروساز با برچسب روز دارو).',
      items: expand(resolvedId, rows),
    };
  }

  return buildFallbackProfile(medication);
}

export function getAdrSummary(profile: AdrProfile) {
  let commonCount = 0;
  let seriousCount = 0;
  let curatedCount = 0;
  for (const item of profile.items) {
    if (item.severity === 'serious') seriousCount++;
    else commonCount++;
    if (item.sourceKind === 'curated_reference') curatedCount++;
  }
  return {
    total: profile.items.length,
    commonCount,
    seriousCount,
    curatedCount,
    hasCuratedIncidence: profile.hasCuratedIncidence,
  };
}

export function getCuratedAdrDrugIds(): string[] {
  return Object.keys(CURATED_RAW);
}
