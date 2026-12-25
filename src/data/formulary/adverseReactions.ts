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
