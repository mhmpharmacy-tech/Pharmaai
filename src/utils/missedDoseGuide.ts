import type { MedicationItem } from '../types/pharmacy';

export type DosingFrequencyKey =
  | 'once_daily'
  | 'twice_daily'
  | 'three_times_daily'
  | 'four_times_daily'
  | 'weekly'
  | 'prn';

export type MissedDoseRiskTier =
  | 'high_alert'
  | 'strict_interval'
  | 'as_needed'
  | 'standard';

export type MissedDoseScenario =
  | 'early'
  | 'near_next'
  | 'multiple_missed';

export interface FrequencyOption {
  readonly key: DosingFrequencyKey;
  readonly labelFa: string;
  readonly intervalHours: number | null;
  readonly cutoffText: string;
}

export const DOSING_FREQUENCY_OPTIONS: readonly FrequencyOption[] = [
  { key: 'once_daily', labelFa: 'یک‌بار در روز', intervalHours: 24, cutoffText: 'حدود ۱۲ ساعت تا نوبت بعد' },
  { key: 'twice_daily', labelFa: 'هر ۱۲ ساعت', intervalHours: 12, cutoffText: 'حدود ۴ تا ۶ ساعت تا نوبت بعد' },
  { key: 'three_times_daily', labelFa: 'هر ۸ ساعت', intervalHours: 8, cutoffText: 'حدود ۲ تا ۳ ساعت تا نوبت بعد' },
  { key: 'four_times_daily', labelFa: 'هر ۶ ساعت', intervalHours: 6, cutoffText: 'حدود ۱ تا ۲ ساعت تا نوبت بعد' },
  { key: 'weekly', labelFa: 'هفتگی', intervalHours: 168, cutoffText: 'پروتکل اختصاصی دارو' },
  { key: 'prn', labelFa: 'بر حسب نیاز', intervalHours: null, cutoffText: 'برنامه ثابت ندارد' },
];

export interface MissedDoseGuide {
  readonly drugId: string;
  readonly isCurated: boolean;
  readonly riskTier: MissedDoseRiskTier;
  readonly riskLabelFa: string;
  readonly detectedFrequency: DosingFrequencyKey;
  readonly takeNowRule: string;
  readonly skipRule: string;
  readonly neverDoubleRule: string;
  readonly escalationRule: string;
  readonly specialNote: string | null;
  readonly monographNote: string;
}

export interface ScenarioVerdict {
  readonly tone: 'action' | 'skip' | 'urgent' | 'neutral';
  readonly headline: string;
  readonly detail: string;
}

interface RawMissedDoseProtocol {
  riskTier: MissedDoseRiskTier;
  defaultFrequency?: DosingFrequencyKey;
  takeNowRule: string;
  skipRule: string;
  neverDoubleRule: string;
  escalationRule: string;
  specialNote?: string;
}

const CURATED_PROTOCOLS: Readonly<Record<string, RawMissedDoseProtocol>> = {
  'db-warfarin-5': {
    riskTier: 'high_alert',
    defaultFrequency: 'once_daily',
    takeNowRule: 'اگر همان روز یادتان آمد، دوز فراموش‌شده را فوراً مصرف کنید.',
    skipRule: 'اگر تا روز بعد یادتان نیامد، نوبت فراموش‌شده را حذف کنید و فقط دوز همان روز را بگیرید.',
    neverDoubleRule: 'هرگز برای جبران، دو دوز وارفارین را در یک روز مصرف نکنید (خطر خونریزی شدید).',
    escalationRule: 'اگر ۱ روز کامل یا بیشتر فراموش شد، در مراجع بعدی کلینیک ضدانعقاد/پزشک را مطلع کنید تا نیاز به بررسی INR ارزیابی شود.',
    specialNote: 'تغییرات مصرف وارفارین باید در دفترچه INR بیمار ثبت شود.',
  },
  'db-apixaban-5': {
    riskTier: 'high_alert',
    defaultFrequency: 'twice_daily',
    takeNowRule: 'به‌محض یادآوری در همان روز مصرف شود و سپس برنامه هر ۱۲ ساعت ادامه یابد.',
    skipRule: 'اگر تقریباً زمان نوبت بعدی رسیده است، نوبت فراموش‌شده حذف شود.',
    neverDoubleRule: 'هرگز دو قرص هم‌زمان برای جبران دوز فراموش‌شده مصرف نکنید.',
    escalationRule: 'در صورت فراموشی ۲ نوبت متوالی یا بروز علائم خونریزی/ترومبوز فوراً با پزشک تماس بگیرید.',
  },
  'db-rivaroxaban-15': {
    riskTier: 'high_alert',
    defaultFrequency: 'once_daily',
    takeNowRule: 'دوز ۱۵/۲۰ میلی‌گرم روزانه: اگر همان روز یادتان آمد همراه غذا مصرف کنید. (در فاز شروع دو بار در روز: برای رسیدن به ۳۰ میلی‌گرم روزانه با نظر پزشک.)',
    skipRule: 'در مصرف روزانه اگر به روز بعد موکول شد، دوز دیروز را حذف کنید.',
    neverDoubleRule: 'در رژیم نگهدارنده یک‌بار در روز، هرگز دو دوز را در یک روز دو برابر نکنید.',
    escalationRule: 'اگر بیش از یک روز مصرف نشد، برای جلوگیری از خطر لخته شدن خون فوراً با پزشک یا داروساز مشورت کنید.',
  },
  'db-dabigatran-110': {
    riskTier: 'high_alert',
    defaultFrequency: 'twice_daily',
    takeNowRule: 'اگر بیش از ۶ ساعت به نوبت بعدی باقی مانده است، دوز فراموش‌شده را مصرف کنید.',
    skipRule: 'اگر ۶ ساعت یا کمتر به نوبت بعدی مانده، آن نوبت را کاملاً حذف کنید.',
    neverDoubleRule: 'هرگز دو کپسول را هم‌زمان برای جبران دوز مصرف نکنید.',
    escalationRule: 'در صورت فراموشی مکرر یا ۲ نوبت پیاپی، برای ارزیابی خطر سکته/ترومبوز با پزشک تماس بگیرید.',
  },
  'db-heparin-5000': {
    riskTier: 'high_alert',
    defaultFrequency: 'twice_daily',
    takeNowRule: 'تزریق هپارین باید طبق پروتکل بالینی یا برنامه ثابت پزشک انجام شود؛ در تأخیر کوتاه فوراً با تیم درمان هماهنگ کنید.',
    skipRule: 'در صورت نزدیک بودن نوبت بعدی، بدون تأیید پزشک/پرستار تزریق اضافه انجام ندهید.',
    neverDoubleRule: 'هرگز دو دوز هپارین را هم‌زمان تزریق نکنید.',
    escalationRule: 'هرگونه دوز فراموش‌شده تزریقی نیازمند هماهنگی با پزشک یا داروساز بیمارستانی است.',
  },
  'db-enoxaparin-40': {
    riskTier: 'high_alert',
    defaultFrequency: 'once_daily',
    takeNowRule: 'اگر ظرف چند ساعت پس از موعد یادتان آمد، بلافاصله تزریق کنید و ساعت جدید را مبنا قرار دهید.',
    skipRule: 'اگر تقریباً زمان تزریق بعدی رسیده است، نوبت فراموش‌شده را حذف کنید.',
    neverDoubleRule: 'هرگز دو سرنگ انوکساپارین را برای جبران هم‌زمان تزریق نکنید.',
    escalationRule: 'پیش از جراحی یا در صورت فراموشی بیش از یک نوبت با پزشک معالج تماس بگیرید.',
  },
  'db-methotrexate-2.5': {
    riskTier: 'high_alert',
    defaultFrequency: 'weekly',
    takeNowRule: 'اگر تنها ۱ تا ۲ روز از روز هفتگی گذشته است، دوز را مصرف و روز هفتگی را مطابق دستور پزشک ادامه دهید.',
    skipRule: 'اگر ۳ روز یا بیشتر از روز هفتگی گذشته، دوز را حذف کنید تا در نوبت هفته بعد مصرف شود.',
    neverDoubleRule: 'هشدار حیاتی: متوترکسات غیرانکولوژی هفتگی است؛ هرگز دو دوز هفتگی را نزدیک به هم یا روزانه مصرف نکنید (خطر مسمومیت مرگبار).',
    escalationRule: 'در صورت شک درباره آخرین نوبت مصرفی یا خطای مصرف، فوراً با پزشک یا داروساز تماس بگیرید.',
    specialNote: 'روز مشخص هفته باید به‌طور ثابت در برنامه مصرف بیمار ثبت شود.',
  },
  'db-alendronate-70': {
    riskTier: 'strict_interval',
    defaultFrequency: 'weekly',
    takeNowRule: 'اگر قرص هفتگی را فراموش کردید، فقط یک قرص را صبح روز بعد از یادآوری به‌صورت ناشتا با یک لیوان آب و نشستن/ایستادن حداقل ۳۰ دقیقه‌ای مصرف کنید.',
    skipRule: 'سپس به همان روز قبلی هفته‌تان برگردید؛ هرگز دو قرص در یک روز مصرف نشود.',
    neverDoubleRule: 'هرگز برای جبران فراموشی دو قرص در یک روز مصرف نکنید.',
    escalationRule: 'اگر بیش از یک هفته مصرف نشده یا مشکل بلع/سوزش شدید مری دارید با پزشک مشورت کنید.',
  },
  'db-insulin-glargine-100': {
    riskTier: 'high_alert',
    defaultFrequency: 'once_daily',
    takeNowRule: 'بر اساس قند خون فعلی و مدت تأخیر: در تأخیر کوتاه معمولاً می‌توان با پایش قند تزریق کرد؛ حتماً پروتکل شخصی پزشک بررسی شود.',
    skipRule: 'اگر به زمان دوز بعدی نزدیک است، از تزریق دوز اضافی بدون محاسبه خودداری کنید.',
    neverDoubleRule: 'هرگز دوز انسولین را برای جبران دو برابر نکنید (خطر هیپوگلیسمی شدید).',
    escalationRule: 'در صورت افت/افزایش شدید قند، تهوع/استفراغ یا فراموشی طولانی، فوراً با پزشک تماس بگیرید.',
  },
  'db-insulin-aspart-100': {
    riskTier: 'high_alert',
    defaultFrequency: 'three_times_daily',
    takeNowRule: 'انسولین سریع‌الاثر وابسته به وعده غذا است؛ اگر در ابتدای غذا یا بلافاصله بعد یادتان آمد بر اساس قند و کربوهیدرات طبق دستور پزشک تزریق کنید.',
    skipRule: 'اگر وعده غذا حذف شده یا ساعت‌ها از آن گذشته و قند طبیعی است، دوز را حذف کنید.',
    neverDoubleRule: 'هرگز دو دوز انسولین سریع‌الاثر را هم‌زمان (Stacking) تزریق نکنید.',
    escalationRule: 'در قند بالای ۲۵۰ همراه علائم کتواسیدوز یا افت قند <۷۰ فوراً اقدام پزشکی انجام دهید.',
  },
  'db-insulin-regular': {
    riskTier: 'high_alert',
    defaultFrequency: 'three_times_daily',
    takeNowRule: 'اگر نزدیک وعده غذایی است بر اساس قند خون فعلی و برنامه اصلاحی پزشک عمل کنید.',
    skipRule: 'اگر وعده غذا خورده نشده یا زمان نوبت بعدی نزدیک است، تزریق اضافی انجام ندهید.',
    neverDoubleRule: 'هرگز دوز انسولین رگولار را دو برابر نکنید.',
    escalationRule: 'در صورت نوسان شدید قند خون با تیم دیابت/پزشک تماس بگیرید.',
  },
  'db-glibenclamide-5': {
    riskTier: 'high_alert',
    defaultFrequency: 'once_daily',
    takeNowRule: 'فقط در صورتی مصرف شود که هم‌زمان وعده غذایی میل کنید.',
    skipRule: 'اگر غذا نمی‌خورید یا به نوبت بعدی نزدیک هستید، دوز را حذف کنید.',
    neverDoubleRule: 'هرگز دوز را دو برابر نکنید (خطر شدید افت قند طولانی‌مدت).',
    escalationRule: 'در صورت تعریق سرد، لرزش یا گیجی قند خون را چک کرده و قند سریع مصرف کنید.',
  },
  'db-glimepiride-2': {
    riskTier: 'high_alert',
    defaultFrequency: 'once_daily',
    takeNowRule: 'تنها همراه اولین وعده غذایی اصلی مصرف شود.',
    skipRule: 'اگر وعده غذایی باقی نمانده یا نزدیک نوبت فردا هستید، دوز را حذف کنید.',
    neverDoubleRule: 'هرگز دو قرص را برای جبران هم‌زمان مصرف نکنید.',
    escalationRule: 'در صورت تکرار فراموشی یا افت قند خون با پزشک مشورت کنید.',
  },
  'db-metformin-500er': {
    riskTier: 'standard',
    defaultFrequency: 'once_daily',
    takeNowRule: 'به‌محض یادآوری همراه غذا یا میان‌وعده مصرف کنید.',
    skipRule: 'اگر زمان نوبت بعدی نزدیک است، نوبت فراموش‌شده را حذف کنید.',
    neverDoubleRule: 'هرگز دوز را دو برابر نکنید (افزایش شدید عوارض گوارشی).',
    escalationRule: 'در بیماری حاد، استفراغ یا دهیدراتاسیون برای قطع موقت با پزشک هماهنگ کنید.',
  },
  'db-levothyroxine-50': {
    riskTier: 'strict_interval',
    defaultFrequency: 'once_daily',
    takeNowRule: 'اگر همان روز یادتان آمد، با معده خالی (۳۰ تا ۶۰ دقیقه قبل از غذا یا ۴ ساعت بعد از غذا) مصرف کنید.',
    skipRule: 'اگر تقریباً زمان دوز فردا رسیده است، دوز امروز را حذف کنید و تنها ۱ نوبت روزانه مصرف نمایید.',
    neverDoubleRule: 'بدون نظر پزشک دو دوز هم‌زمان مصرف نکنید (خطر تپش قلب و آریتمی در سالمندان/قلبی‌ها).',
    escalationRule: 'اگر چند روز متوالی فراموش شد یا باردار هستید با پزشک غدد تماس بگیرید.',
    specialNote: 'حداقل ۴ ساعت فاصله با آهن، کلسیم و آنتی‌اسید رعایت شود.',
  },
  'db-lamotrigine-50': {
    riskTier: 'high_alert',
    defaultFrequency: 'twice_daily',
    takeNowRule: 'به‌محض یادآوری مصرف کنید، مگر این‌که زمان نوبت بعدی نزدیک باشد.',
    skipRule: 'اگر کمتر از نصف فاصله تا نوبت بعدی مانده، فقط نوبت بعدی را سر ساعت بگیرید.',
    neverDoubleRule: 'هرگز برای جبران دو دوز را هم‌زمان مصرف نکنید.',
    escalationRule: 'هشدار مهم: اگر بیش از ۵ روز مصرف نشده باشد، شروع مجدد نیازمند تیتر کردن مجدد توسط پزشک است (خطر واکنش پوستی شدید SJS/TEN).',
    specialNote: 'در قطع >۵ روز هرگز دوز کامل قبلی را خودسرانه شروع نکنید.',
  },
  'db-valproate-500': {
    riskTier: 'high_alert',
    defaultFrequency: 'twice_daily',
    takeNowRule: 'به‌محض یادآوری همراه غذا مصرف شود.',
    skipRule: 'اگر زمان نوبت بعدی نزدیک است، نوبت فراموش‌شده حذف گردد.',
    neverDoubleRule: 'هرگز دوز را برای جبران دو برابر نکنید.',
    escalationRule: 'در صورت فراموشی ≥۲ نوبت یا بروز تشنج فوراً با پزشک متخصص مغز و اعصاب تماس بگیرید.',
  },
  'db-carbamazepine-200': {
    riskTier: 'high_alert',
    defaultFrequency: 'twice_daily',
    takeNowRule: 'به‌محض یادآوری مصرف شود.',
    skipRule: 'اگر زمان نوبت بعدی نزدیک است، دوز فراموش‌شده حذف شود.',
    neverDoubleRule: 'هرگز دو برابر مصرف نشود (خطر سرگیجه شدید، دوبینی و مسمومیت عصبی).',
    escalationRule: 'اگر بیش از یک نوبت فراموش شد یا تشنج رخ داد، فوراً با پزشک تماس بگیرید.',
  },
  'db-phenytoin-100': {
    riskTier: 'high_alert',
    defaultFrequency: 'three_times_daily',
    takeNowRule: 'به‌محض یادآوری مصرف کنید.',
    skipRule: 'اگر کمتر از ۴ ساعت به نوبت بعدی باقی مانده است، دوز فراموش‌شده را حذف کنید.',
    neverDoubleRule: 'هرگز دو برابر مصرف نکنید (پنجره درمانی بسیار باریک).',
    escalationRule: 'در فراموشی مکرر یا بروز تشنج فوراً با پزشک تماس بگیرید.',
  },
  'db-lithium-300': {
    riskTier: 'high_alert',
    defaultFrequency: 'twice_daily',
    takeNowRule: 'اگر کمتر از نصف فاصله گذشته مصرف کنید.',
    skipRule: 'اگر زمان نوبت بعدی نزدیک است (مثلاً <۳ ساعت مانده)، صرف‌نظر کنید.',
    neverDoubleRule: 'هشدار حیاتی: هرگز دوز لیتیوم را دو برابر نکنید (خطر مسمومیت شدید و تهدیدکننده حیات).',
    escalationRule: 'در صورت فراموشی ≥۲ نوبت، تعریق شدید/اسهال یا لرزش شدید با پزشک تماس بگیرید.',
  },
  'db-digoxin-025': {
    riskTier: 'high_alert',
    defaultFrequency: 'once_daily',
    takeNowRule: 'اگر کمتر از ۱۲ ساعت از زمان معمول گذشته است، دوز را مصرف کنید.',
    skipRule: 'اگر بیش از ۱۲ ساعت گذشته، دوز را حذف کنید و نوبت بعدی را سر ساعت بگیرید.',
    neverDoubleRule: 'هرگز دو دوز را هم‌زمان مصرف نکنید (پنجره درمانی باریک و خطر آریتمی).',
    escalationRule: 'در صورت فراموشی ۲ روز متوالی یا بروز تهوع/زردبینی با پزشک قلب تماس بگیرید.',
  },
  'db-metoprolol-50': {
    riskTier: 'high_alert',
    defaultFrequency: 'twice_daily',
    takeNowRule: 'اگر فاصله کافی تا نوبت بعد مانده است، بلافاصله مصرف کنید.',
    skipRule: 'فرم تارتارات: اگر <۴ ساعت مانده حذف شود. فرم سوکسینات آهسته‌رهش: اگر به روز بعد نزدیک است حذف شود.',
    neverDoubleRule: 'هرگز دو برابر مصرف نکنید (خطر برادی‌کاردی و افت شدید فشار خون).',
    escalationRule: 'عدم قطع خودسرانه دارو؛ فراموشی چند روز متوالی خطر تپش قلب بازگشتی و تشدید آنژین دارد.',
  },
  'db-clonidine-02': {
    riskTier: 'high_alert',
    defaultFrequency: 'twice_daily',
    takeNowRule: 'به‌محض یادآوری مصرف شود تا از جهش فشار خون جلوگیری شود.',
    skipRule: 'اگر تقریباً زمان نوبت بعدی است، دوز فراموش‌شده را حذف کنید.',
    neverDoubleRule: 'هرگز دو دوز کلونیدین را هم‌زمان مصرف نکنید.',
    escalationRule: 'هشدار جدی: فراموشی ۲ تا ۳ نوبت متوالی یا قطع ناگهانی خطر بحران فشار خون بازگشتی دارد؛ فوراً با پزشک تماس بگیرید.',
  },
  'db-prednisolone-5': {
    riskTier: 'strict_interval',
    defaultFrequency: 'once_daily',
    takeNowRule: 'اگر در همان روز صبح/ظهر یادتان آمد، همراه غذا مصرف کنید.',
    skipRule: 'اگر نزدیک شب یا نوبت فردا است، دوز فراموش‌شده را حذف کنید (برای پیشگیری از بی‌خوابی).',
    neverDoubleRule: 'بدون دستور پزشک دوز را دو برابر نکنید.',
    escalationRule: 'در مصرف مزمن بیش از ۲ هفته، قطع خودسرانه ممنوع است؛ در فراموشی چندروزه با پزشک مشورت کنید.',
  },
  'db-coc-ld': {
    riskTier: 'strict_interval',
    defaultFrequency: 'once_daily',
    takeNowRule: '۱ قرص فراموش‌شده: به‌محض یادآوری مصرف کنید (حتی اگر ۲ قرص در یک روز شود) و بقیه بسته را ادامه دهید.',
    skipRule: '۲ قرص یا بیشتر: آخرین قرص فراموش‌شده را مصرف و قرص‌های قبلی فراموش‌شده را کنار بگذارید.',
    neverDoubleRule: 'بیش از راهنمای رسمی بروشور قرص اضافه مصرف نکنید.',
    escalationRule: 'در فراموشی ≥۲ قرص فعال (یا تأخیر >۴۸ ساعت)، ۷ روز روش پیشگیری کمکی و مشاوره با داروساز/پزشک ضروری است.',
  },
  'db-amoxicillin-500': {
    riskTier: 'strict_interval',
    defaultFrequency: 'three_times_daily',
    takeNowRule: 'به‌محض یادآوری مصرف کنید و فاصله نوبت بعدی را متعادل تنظیم نمایید.',
    skipRule: 'اگر کمتر از ۲ ساعت به نوبت بعدی مانده، نوبت فراموش‌شده را حذف کنید.',
    neverDoubleRule: 'هرگز دو دوز آنتی‌بیوتیک را هم‌زمان مصرف نکنید.',
    escalationRule: 'برای حفظ اثربخشی و پیشگیری از مقاومت میکروبی، کل دوره درمان را کامل کنید.',
  },
  'db-coamoxiclav-625': {
    riskTier: 'strict_interval',
    defaultFrequency: 'three_times_daily',
    takeNowRule: 'به‌محض یادآوری همراه غذا یا میان‌وعده مصرف کنید.',
    skipRule: 'اگر نزدیک نوبت بعدی است (کمتر از ۲ ساعت)، نوبت قبلی حذف شود.',
    neverDoubleRule: 'هرگز دو قرص را برای جبران هم‌زمان مصرف نکنید (خطر شدید اسهال کلاولانات).',
    escalationRule: 'اگر چند نوبت فراموش شد و علائم عفونت بدتر شده، با پزشک مشورت کنید.',
  },
  'db-azithromycin-500': {
    riskTier: 'strict_interval',
    defaultFrequency: 'once_daily',
    takeNowRule: 'به‌محض یادآوری در همان روز مصرف شود.',
    skipRule: 'اگر تا فردا یادتان نیامد، نوبت فراموش‌شده را حذف و برنامه را ادامه دهید.',
    neverDoubleRule: 'هرگز دو دوز را در یک روز دو برابر نکنید (خطر گوارشی و QT).',
    escalationRule: 'طول دوره معمولاً کوتاه (۳ تا ۵ روز) است؛ کل بسته را مطابق نسخه کامل کنید.',
  },
  'db-paroxetine-20': {
    riskTier: 'strict_interval',
    defaultFrequency: 'once_daily',
    takeNowRule: 'به‌محض یادآوری در همان روز مصرف کنید.',
    skipRule: 'اگر تا صبح روز بعد یادتان نیامد، نوبت فراموش‌شده را حذف کنید.',
    neverDoubleRule: 'هرگز دو دوز را هم‌زمان مصرف نکنید.',
    escalationRule: 'به دلیل نیمه‌عمر کوتاه، فراموشی حتی ۱ تا ۲ روز می‌تواند علائم قطع (سرگیجه، شوک الکتریکی خفیف، تهوع) ایجاد کند.',
  },
  'db-nitroglycerin-04': {
    riskTier: 'as_needed',
    defaultFrequency: 'prn',
    takeNowRule: 'فرم زیرزبانی فقط هنگام درد قفسه سینه (بر حسب نیاز) مصرف می‌شود و دوز فراموش‌شده ندارد.',
    skipRule: 'در نبود درد قفسه سینه نیاز به مصرف ندارد.',
    neverDoubleRule: 'در حمله درد قفسه سینه حداکثر ۳ قرص با فاصله ۵ دقیقه مصرف شود.',
    escalationRule: 'اگر درد پس از دوز اول یا ۵ دقیقه تسکین نیافت، فوراً با اورژانس ۱۱۵ تماس بگیرید.',
  },
  'db-salbutamol-100': {
    riskTier: 'as_needed',
    defaultFrequency: 'prn',
    takeNowRule: 'اسپری سالبوتامول معمولاً به‌عنوان داروی نجات بر حسب تنگی نفس یا پیش از ورزش مصرف می‌شود.',
    skipRule: 'اگر برای کنترل منظم تجویز نشده، دوز فراموش‌شده تعریف نمی‌شود.',
    neverDoubleRule: 'پاف اضافه بدون دستور پزشک مصرف نکنید (خطر لرزش و تپش قلب).',
    escalationRule: 'افزایش نیاز به اسپری نجات نشانه کنترل ناکافی آسم است و نیازمند بررسی فوری پزشک می‌باشد.',
  },
  'db-rizatriptan-10': {
    riskTier: 'as_needed',
    defaultFrequency: 'prn',
    takeNowRule: 'فقط هنگام شروع حمله میگرن مصرف می‌شود و دوز فراموش‌شده ندارد.',
    skipRule: 'در نبود سردرد میگرنی مصرف نکنید.',
    neverDoubleRule: 'سقف مجاز روزانه و فاصله حداقل ۲ ساعته بین دوزها رعایت شود.',
    escalationRule: 'در صورت تداوم سردرد شدید یا علائم عصبی جدید به پزشک مراجعه کنید.',
  },
  'db-sumatriptan-50': {
    riskTier: 'as_needed',
    defaultFrequency: 'prn',
    takeNowRule: 'فقط بر حسب نیاز هنگام شروع حمله میگرن مصرف می‌شود.',
    skipRule: 'در نبود حمله مصرف نکنید.',
    neverDoubleRule: 'بدون فاصله حداقل ۲ ساعت دوز دوم مصرف نشود و سقف مجاز روزانه رعایت شود.',
    escalationRule: 'در صورت درد قفسه سینه یا سردرد ناگهانی غیرمعمول فوراً مراجعه کنید.',
  },
  'db-furosemide-40': {
    riskTier: 'standard',
    defaultFrequency: 'once_daily',
    takeNowRule: 'اگر در ساعات روز (پیش از عصر) یادتان آمد مصرف کنید.',
    skipRule: 'اگر عصر دیرهنگام یا شب یادتان آمد، برای پیشگیری از تکرر ادرار شبانه صرف‌نظر کنید.',
    neverDoubleRule: 'هرگز دو برابر مصرف نکنید (خطر کم‌آبی، افت فشار و هیپوکالمی).',
    escalationRule: 'در صورت افزایش ناگهانی وزن (>۱ کیلو در روز) یا تنگی نفس، با پزشک قلب تماس بگیرید.',
  },
  'db-spironolactone-25': {
    riskTier: 'standard',
    defaultFrequency: 'once_daily',
    takeNowRule: 'اگر در طول روز یادتان آمد همراه غذا مصرف کنید.',
    skipRule: 'اگر نزدیک خواب یا نوبت بعدی است، دوز فراموش‌شده را حذف کنید.',
    neverDoubleRule: 'هرگز دوز را دو برابر نکنید (خطر افزایش پتاسیم خون).',
    escalationRule: 'پایش دوره‌ای پتاسیم و کراتینین سرم را ادامه دهید.',
  },
  'db-omeprazole-20': {
    riskTier: 'standard',
    defaultFrequency: 'once_daily',
    takeNowRule: 'اگر در همان روز یادتان آمد پیش از وعده غذایی مصرف کنید.',
    skipRule: 'اگر نزدیک نوبت بعدی است، صرف‌نظر کنید.',
    neverDoubleRule: 'دوز را برای جبران دو برابر نکنید.',
    escalationRule: 'در صورت تداوم علائم ریفلاکس یا علائم هشدار (بلع دردناک/خونریزی) به پزشک مراجعه کنید.',
  },
  'db-pantoprazole-40': {
    riskTier: 'standard',
    defaultFrequency: 'once_daily',
    takeNowRule: 'اگر در همان روز یادتان آمد قبل از غذا مصرف کنید (قرص جویده نشود).',
    skipRule: 'اگر تقریباً زمان دوز بعدی رسیده، صرف‌نظر کنید.',
    neverDoubleRule: 'دوز را برای جبران دو برابر نکنید.',
    escalationRule: 'در مصرف طولانی‌مدت بیش از ۱ سال نیاز به ادامه درمان را با پزشک بازبینی کنید.',
  },
};

const GENERIC_TO_PROTOCOL_ID: Readonly<Record<string, string>> = {
  warfarin: 'db-warfarin-5',
  'warfarin sodium': 'db-warfarin-5',
  apixaban: 'db-apixaban-5',
  rivaroxaban: 'db-rivaroxaban-15',
  dabigatran: 'db-dabigatran-110',
  heparin: 'db-heparin-5000',
  'heparin sodium (unfractionated)': 'db-heparin-5000',
  enoxaparin: 'db-enoxaparin-40',
  methotrexate: 'db-methotrexate-2.5',
  alendronate: 'db-alendronate-70',
  'alendronate sodium': 'db-alendronate-70',
  'insulin glargine': 'db-insulin-glargine-100',
  'insulin aspart': 'db-insulin-aspart-100',
  'insulin regular': 'db-insulin-regular',
  glibenclamide: 'db-glibenclamide-5',
  'glibenclamide (glyburide)': 'db-glibenclamide-5',
  glimepiride: 'db-glimepiride-2',
  metformin: 'db-metformin-500er',
  'metformin hcl er': 'db-metformin-500er',
  levothyroxine: 'db-levothyroxine-50',
  'levothyroxine sodium': 'db-levothyroxine-50',
  lamotrigine: 'db-lamotrigine-50',
  'sodium valproate': 'db-valproate-500',
  'sodium valproate / valproic acid': 'db-valproate-500',
  carbamazepine: 'db-carbamazepine-200',
  phenytoin: 'db-phenytoin-100',
  lithium: 'db-lithium-300',
  'lithium carbonate': 'db-lithium-300',
  digoxin: 'db-digoxin-025',
  metoprolol: 'db-metoprolol-50',
  clonidine: 'db-clonidine-02',
  prednisolone: 'db-prednisolone-5',
  'ethinylestradiol / levonorgestrel': 'db-coc-ld',
  amoxicillin: 'db-amoxicillin-500',
  'amoxicillin / clavulanate': 'db-coamoxiclav-625',
  azithromycin: 'db-azithromycin-500',
  paroxetine: 'db-paroxetine-20',
  nitroglycerin: 'db-nitroglycerin-04',
  salbutamol: 'db-salbutamol-100',
  'salbutamol (albuterol)': 'db-salbutamol-100',
  rizatriptan: 'db-rizatriptan-10',
  sumatriptan: 'db-sumatriptan-50',
  furosemide: 'db-furosemide-40',
  spironolactone: 'db-spironolactone-25',
  omeprazole: 'db-omeprazole-20',
  pantoprazole: 'db-pantoprazole-40',
};

const RISK_LABELS_FA: Readonly<Record<MissedDoseRiskTier, string>> = {
  high_alert: 'پرخطر — دقت ویژه داروساز',
  strict_interval: 'زمان‌بندی حساس',
  as_needed: 'مصرف بر حسب نیاز (PRN)',
  standard: 'رژیم معمول',
};

export function detectDosingFrequency(text: string): DosingFrequencyKey {
  const s = (text || '').toLowerCase();
  if (/هفتگ|هفته‌ای|یک‌بار در هفته|یک بار در هفته|weekly/.test(s)) return 'weekly';
  if (/بر حسب نیاز|هنگام درد|هنگام شروع|هنگام تب|prn|as needed|در صورت نیاز/.test(s)) return 'prn';
  if (/هر\s*[۶6]\s*ساعت|۴\s*بار|چهار\s*بار|qid|4\s*times/.test(s)) return 'four_times_daily';
  if (/هر\s*[۸8]\s*ساعت|۳\s*بار|سه\s*بار|tid|3\s*times/.test(s)) return 'three_times_daily';
  if (/هر\s*(۱۲|12)\s*ساعت|۲\s*بار|دو\s*بار|دو\s*نوبت|bid|2\s*times/.test(s)) return 'twice_daily';
  return 'once_daily';
}

function defaultGenericRules(freq: DosingFrequencyKey, isHighAlert: boolean): RawMissedDoseProtocol {
  const opt = DOSING_FREQUENCY_OPTIONS.find((o) => o.key === freq) ?? DOSING_FREQUENCY_OPTIONS[0];
  if (freq === 'prn') {
    return {
      riskTier: 'as_needed',
      takeNowRule: 'این دارو معمولاً بر حسب نیاز مصرف می‌شود و برنامه ثابت برای دوز فراموش‌شده ندارد.',
      skipRule: 'در نبود علامت، دوز اضافه مصرف نکنید.',
      neverDoubleRule: 'حداکثر دوز مجاز روزانه و حداقل فاصله بین نوبت‌ها را رعایت کنید.',
      escalationRule: 'اگر علائم کنترل نمی‌شود یا نیاز به مصرف مکرر پیدا کردید با پزشک مشورت کنید.',
    };
  }
  if (freq === 'weekly') {
    return {
      riskTier: isHighAlert ? 'high_alert' : 'strict_interval',
      takeNowRule: 'در داروهای هفتگی، جبران دوز فراموش‌شده باید دقیقاً مطابق بروشور رسمی محصول یا نظر داروساز انجام شود.',
      skipRule: 'اگر به روز هفتگی بعدی نزدیک است، از مصرف نزدیک دو دوز هفتگی خودداری کنید.',
      neverDoubleRule: 'هرگز دو دوز هفتگی را هم‌زمان یا با فاصله کوتاه مصرف نکنید.',
      escalationRule: 'برای تعیین دقیق روز جدید مصرف با داروساز یا پزشک معالج هماهنگ کنید.',
    };
  }
  return {
    riskTier: isHighAlert ? 'high_alert' : 'standard',
    takeNowRule: `اگر بیش از نصف فاصله (${opt.cutoffText}) به نوبت بعدی باقی مانده است، دوز را مصرف کنید.`,
    skipRule: `اگر کمتر از ${opt.cutoffText} مانده است، نوبت فراموش‌شده را حذف کنید و نوبت بعدی را سر ساعت بگیرید.`,
    neverDoubleRule: 'هرگز برای جبران فراموشی، دو دوز را هم‌زمان مصرف نکنید.',
    escalationRule: isHighAlert
      ? 'به دلیل پرخطر بودن دارو، در صورت فراموشی ≥۱ نوبت با پزشک یا داروساز مشورت کنید.'
      : 'اگر چند نوبت متوالی فراموش شد یا علائم بیماری تشدید یافت، با پزشک یا داروساز تماس بگیرید.',
  };
}

export function buildMissedDoseGuide(
  medication: MedicationItem,
  activeSchedule?: string
): MissedDoseGuide {
  const genericKey = medication.genericName.trim().toLowerCase().replace(/\s+/g, ' ');
  const direct = CURATED_PROTOCOLS[medication.id];
  const mappedId = !direct ? GENERIC_TO_PROTOCOL_ID[genericKey] : undefined;
  const curated = direct ?? (mappedId ? CURATED_PROTOCOLS[mappedId] : undefined);
  const resolvedId = direct ? medication.id : mappedId ?? medication.id;

  const scheduleSource =
    activeSchedule?.trim() ||
    medication.customDosingSchedule?.trim() ||
    medication.dosing.prescribedRegimen?.trim() ||
    medication.usage.timing ||
    medication.dosing.adultDose;

  const detectedFrequency = activeSchedule?.trim() || medication.customDosingSchedule?.trim()
    ? detectDosingFrequency(scheduleSource)
    : curated?.defaultFrequency ?? detectDosingFrequency(scheduleSource);

  const protocol = curated ?? defaultGenericRules(detectedFrequency, Boolean(medication.safety.highAlert));

  return {
    drugId: resolvedId,
    isCurated: Boolean(curated),
    riskTier: protocol.riskTier,
    riskLabelFa: RISK_LABELS_FA[protocol.riskTier],
    detectedFrequency,
    takeNowRule: protocol.takeNowRule,
    skipRule: protocol.skipRule,
    neverDoubleRule: protocol.neverDoubleRule,
    escalationRule: protocol.escalationRule,
    specialNote: protocol.specialNote ?? null,
    monographNote: medication.usage.missedDose,
  };
}

export function evaluateMissedDoseScenario(
  guide: MissedDoseGuide,
  frequency: DosingFrequencyKey,
  scenario: MissedDoseScenario
): ScenarioVerdict {
  const opt = DOSING_FREQUENCY_OPTIONS.find((o) => o.key === frequency) ?? DOSING_FREQUENCY_OPTIONS[0];

  if (frequency === 'prn' || guide.riskTier === 'as_needed') {
    return {
      tone: 'neutral',
      headline: 'برنامه دوز فراموش‌شده ثابت ندارد',
      detail: guide.takeNowRule,
    };
  }

  if (scenario === 'multiple_missed') {
    return {
      tone: 'urgent',
      headline: 'نیازمند تماس با پزشک یا داروساز پیش از ادامه',
      detail: `${guide.escalationRule} ${guide.neverDoubleRule}`,
    };
  }

  if (frequency === 'weekly') {
    if (scenario === 'early') {
      return {
        tone: guide.riskTier === 'high_alert' ? 'urgent' : 'action',
        headline: 'بررسی دقیق پروتکل هفتگی پیش از مصرف',
        detail: guide.takeNowRule,
      };
    }
    return {
      tone: 'skip',
      headline: 'از نوبت فراموش‌شده صرف‌نظر کنید',
      detail: guide.skipRule,
    };
  }

  if (scenario === 'early') {
    if (guide.isCurated) {
      return {
        tone: guide.riskTier === 'high_alert' ? 'urgent' : 'action',
        headline: 'مطابق راهنمای اختصاصی دارو اقدام کنید',
        detail: guide.takeNowRule,
      };
    }
    return {
      tone: 'action',
      headline: 'دوز فراموش‌شده را همین حالا مصرف کنید',
      detail: `چون فاصله کافی (${opt.cutoffText}) باقی مانده، مصرف الآن قابل قبول است؛ سپس برنامه منظم را ادامه دهید.`,
    };
  }

  return {
    tone: 'skip',
    headline: 'این نوبت را حذف کنید (صرف‌نظر شود)',
    detail: `${guide.skipRule} ${guide.neverDoubleRule}`,
  };
}
