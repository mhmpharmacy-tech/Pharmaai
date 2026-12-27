import type { FormularyDrugRecord } from './types';
import { MONOGRAPH_ENRICHMENTS_B } from './monographEnrichmentsB';

export interface MonographPatch {
  addCriticalWarnings?: string[];
  addCommonSideEffects?: string[];
  addMonitoring?: string[];
  addDosageForms?: string[];
  addPatientCounseling?: string[];
}

/**
 * Targeted clinical monograph enrichments for high-impact formulary drugs.
 * Only appends genuinely drug-specific clinical pearls, monitoring criteria,
 * adverse effects, and Iranian-market dosage forms — never generic boilerplate.
 */
export const MONOGRAPH_ENRICHMENTS: Record<string, MonographPatch> = {
  'db-warfarin-5': {
    addCriticalWarnings: [
      'مصرف هم‌زمان با آنتی‌بیوتیک‌هایی مثل کوتریموکسازول، مترونیدازول، سیپروفلوکساسین و کلاریترومایسین یا آمیودارون و فلوکونازول می‌تواند INR را به‌سرعت بالا ببرد.',
      'تغییر ناگهانی مصرف سبزیجات برگ‌سبز (ویتامین K)، مصرف الکل یا استامینوفن مداوم بالای ۲ گرم/روز نیاز به پایش مجدد INR دارد.',
    ],
    addMonitoring: [
      'پایش علائم خونریزی (ادرار قرمز، مدفوع قیری، سردرد شدید ناگهانی، کبودی وسیع)',
      'بازبینی INR طی ۳ تا ۷ روز پس از هر تغییر دوز یا افزودن/قطع داروی هم‌زمان',
    ],
  },
  'db-aspirin-80': {
    addMonitoring: ['بررسی علائم خونریزی گوارشی (درد اپی‌گاستر، مدفوع سیاه) و هموگلوبین در مصرف مزمن'],
    addPatientCounseling: ['قرص‌های انتریک‌کوتد را نجوید و همراه یا بلافاصله بعد از غذا با آب کافی مصرف کنید.'],
  },
  'db-clopidogrel-75': {
    addMonitoring: ['بررسی پایبندی بیمار به مصرف روزانه به‌ویژه طی ۱۲ ماه نخست پس از استنت‌گذاری قلبی'],
  },
  'db-rosuvastatin-10': {
    addMonitoring: ['قند خون ناشتا/HbA1c در افراد مستعد دیابت در مصرف طولانی دوز بالا'],
  },
  'db-amlodipine-5': {
    addMonitoring: ['بازبینی نبض و افت فشار خون در ترکیب با سایر داروهای کاهنده فشار'],
  },
  'db-valsartan-80': {
    addMonitoring: ['بررسی علائم افت فشار وضعیتی به‌ویژه در ۲ هفته اول شروع یا افزایش دوز'],
    addPatientCounseling: ['در صورت سرگیجه هنگام برخاستن، به‌آرامی از جای خود بلند شوید؛ پیش از بارداری فوراً با پزشک مشورت کنید.'],
  },
  'db-enalapril-10': {
    addMonitoring: ['بررسی بروز سرفه خشک مداوم و سابقه آنژیوادم'],
    addPatientCounseling: ['در صورت بروز سرفه خشک آزاردهنده خودسرانه دارو را قطع نکنید؛ پزشک می‌تواند گزینه ARB را بررسی کند.'],
  },
  'db-spironolactone-25': {
    addMonitoring: ['پایش علائم هایپرکالمی (ضعف عضلانی، تپش قلب نامنظم) و فشار خون'],
    addPatientCounseling: ['در مصرف هم‌زمان با لوزارتان، والزارتان یا انالاپریل آزمایش خون دوره‌ای پتاسیم را به تعویق نیندازید.'],
  },
  'db-furosemide-40': {
    addMonitoring: ['بررسی علائم کم‌آبی، گرفتگی عضلانی و کاهش شنوایی در دوزهای بالای تزریقی'],
    addPatientCounseling: ['به دلیل اثر ادرارآور، مصرف دارو در ساعات پایانی شب باعث اختلال خواب می‌شود.'],
  },
  'db-levothyroxine-50': {
    addCommonSideEffects: ['تپش قلب و اضطراب (در دوز بیش از حد)', 'بی‌خوابی و تعریق', 'خستگی/افزایش وزن (در دوز کمتر از نیاز)'],
    addMonitoring: ['بررسی علائم بالینی پرکاری یا کم‌کاری تیروئید در هر ویزیت'],
    addPatientCounseling: ['همواره یک برند ثابت را مصرف کنید و پیش از تغییر برند با پزشک یا داروساز مشورت نمایید.'],
  },
  'db-empagliflozin-10': {
    addMonitoring: ['بررسی علائم کتواسیدوز دیابتی (تهوع، درد شکم، تنفس عمیق) حتی در قند خون نرمال'],
  },
  'db-glibenclamide-5': {
    addCommonSideEffects: ['گرسنگی شدید و لرزش', 'گیجی در افت قند شبانه'],
    addMonitoring: ['پرسش از افت قند شبانه یا صبحگاهی به‌ویژه در سالمندان'],
    addPatientCounseling: ['در مصرف هم‌زمان با کوتریموکسازول یا فلوکونازول قند خون را بسیار نزدیک‌تر کنترل کنید.'],
  },
  'db-digoxin-025': {
    addCommonSideEffects: ['تهوع، بی‌اشتهایی و استفراغ (علائم اولیه مسمومیت)', 'اختلال دید (هاله زرد-سبز)', 'برادی‌کاردی و آریتمی'],
    addMonitoring: ['پتاسیم، منیزیم و کراتینین سرم (افت پتاسیم سمیت دیگوکسین را شدیداً افزایش می‌دهد)', 'ضربان قلب (نبض پیش از مصرف)'],
    addPatientCounseling: ['در صورت تهوع بی‌دلیل، تاری یا زردی دید یا کندی نبض زیر ۶۰، پیش از مصرف نوبت بعدی با پزشک تماس بگیرید.'],
  },
  'db-amiodarone-200': {
    addMonitoring: ['تست‌های تیروئید (TSH) و کبد (LFT) هر ۶ ماه، نوار قلب (QTc) و بررسی علائم تنفسی/بینایی'],
    addCriticalWarnings: ['نیمه‌عمر بسیار طولانی (چند هفته تا ماه) دارد؛ تداخل با وارفارین و دیگوکسین حتی هفته‌ها پس از قطع باقی می‌ماند.'],
  },
  'db-rivaroxaban-15': {
    addDosageForms: ['قرص‌های ۱۰، ۱۵ و ۲۰ میلی‌گرم و ۲.۵ میلی‌گرم (دوز عروقی)'],
    addMonitoring: ['CBC، کراتینین/CrCl و بررسی مصرف همراه غذا در دوزهای ۱۵ و ۲۰ میلی‌گرم'],
  },
  'db-apixaban-5': {
    addDosageForms: ['قرص‌های ۲.۵ و ۵ میلی‌گرم'],
    addMonitoring: ['کراتینین/CrCl، سن و وزن بیمار جهت صحت دوز ۲.۵ یا ۵ میلی‌گرم', 'هموگلوبین و علائم خونریزی'],
    addPatientCounseling: ['قرص را بدون نظر پزشک قطع نکنید؛ در صورت نیاز به جراحی یا دندان‌پزشکی اطلاع دهید.'],
  },
  'db-ticagrelor-90': {
    addDosageForms: ['قرص‌های ۶۰ و ۹۰ میلی‌گرم'],
    addMonitoring: ['بررسی تنگی نفس گذرا، برادی‌آریتمی و دوز آسپرین هم‌زمان (نباید بیش از ۱۰۰ میلی‌گرم روزانه باشد)'],
  },
  'db-acetaminophen-500': {
    addCommonSideEffects: [
      'در دوز درمانی بسیار کم‌عارضه است',
      'در دوز بالا: تهوع، تعریق و خطر سمیت شدید کبدی',
      'واکنش‌های پوستی یا حساسیت نادر (راش، کهیر؛ در موارد بسیار نادر SJS/TEN)',
    ],
    addMonitoring: ['جمع کل استامینوفن مصرفی روزانه از تمام داروهای ترکیبی سرماخوردگی و مسکن'],
    addPatientCounseling: ['در بیماران کبدی، کم‌وزن یا مصرف‌کننده الکل حداکثر دوز روزانه معمولاً به ۲ تا ۳ گرم کاهش می‌یابد.'],
  },
  'db-ibuprofen-400': {
    addMonitoring: ['فشار خون، عملکرد کلیه در مصرف طولانی و بررسی مصرف هم‌زمان ضدانعقادها یا لیتیوم'],
  },
  'db-naproxen-500': {
    addMonitoring: ['علائم خونریزی گوارشی، فشار خون و کراتینین در مصرف مزمن'],
    addPatientCounseling: ['برای کاهش تحریک معده همراه غذا یا شیر و با کمترین دوز مؤثر برای کوتاه‌ترین مدت مصرف شود.'],
  },
  'db-diclofenac-50': {
    addMonitoring: ['ریسک قلبی‌عروقی، فشار خون، عملکرد کلیه و آنزیم‌های کبدی در مصرف طولانی'],
    addPatientCounseling: ['در بیماران قلبی، زخم معده یا مصرف‌کننده وارفارین/آپیکسابان بدون تجویز پزشک استفاده نشود.'],
  },
  'db-celecoxib-200': {
    addDosageForms: ['کپسول ۱۰۰ و ۲۰۰ میلی‌گرم'],
    addMonitoring: ['فشار خون، ریسک ترومبوتیک قلبی و عملکرد کلیه'],
    addPatientCounseling: ['در صورت سابقه حساسیت شدید به سولفونامیدها یا بیماری قلبی فعال پیش از مصرف با پزشک مشورت کنید.'],
  },
  'db-tramadol-50': {
    addMonitoring: ['خطر تشنج، سندرم سروتونین در مصرف همراه SSRI/SNRI و خواب‌آلودگی/تضعیف تنفسی'],
    addPatientCounseling: ['از مصرف هم‌زمان با آرام‌بخش‌ها (بنزودیازپین‌ها)، الکل و رانندگی پس از مصرف اکیداً خودداری کنید.'],
  },
  'db-sertraline-50': {
    addDosageForms: ['قرص‌های ۵۰ و ۱۰۰ میلی‌گرم'],
    addMonitoring: ['پایش علائم تشدید اضطراب/افکار خودآسیبی در هفته‌های نخست و سدیم سرم در سالمندان'],
  },
  'db-fluoxetine-20': {
    addMonitoring: ['پایش بی‌خوابی، اضطراب اولیه و تداخل با داروهای CYP2D6 (مثل ترامادول و متوپرولول)'],
    addPatientCounseling: ['به دلیل اثر محرک خفیف معمولاً صبح‌ها مصرف شود؛ اثر کامل ضدافسردگی ۴ تا ۶ هفته طول می‌کشد.'],
  },
  'db-gabapentin-300': {
    addMonitoring: ['عملکرد کلیه جهت تنظیم دوز، سرگیجه و خطر سقوط در سالمندان'],
  },
  'db-amoxicillin-500': {
    addMonitoring: ['بررسی سابقه حساسیت به پنی‌سیلین و بروز اسهال شدید یا راش پوستی'],
    addPatientCounseling: ['سوسپانسیون آماده‌شده را پیش از هر نوبت خوب تکان دهید و در دمای توصیه‌شده روی برچسب نگهداری کنید.'],
  },
  'db-coamoxiclav-625': {
    addMonitoring: ['تطبیق دقیق نسبت آموکسی‌سیلین به کلاولانات برای پیشگیری از دوبرابر شدن کلاولانات و اسهال شدید'],
  },
  'db-clarithromycin-500': {
    addMonitoring: ['بررسی فاصله QT در بیماران قلبی و مرور تداخل با استاتین‌ها، وارفارین، املودیپین و کلشی‌سین'],
  },
  'db-ciprofloxacin-500': {
    addMonitoring: ['علائم درد تاندون (آشیل)، نوروپاتی محیطی و تداخل با کلسیم/آهن/آنتی‌اسید/تیزانیدین'],
  },
  'db-levofloxacin-500': {
    addMonitoring: ['درد تاندون، تغییرات قند خون در بیماران دیابتی و فاصله QT قلبی'],
  },
  'db-doxycycline-100': {
    addDosageForms: ['کپسول و قرص ۱۰۰ میلی‌گرم'],
    addMonitoring: ['حساسیت شدید به نور خورشید و فاصله مصرف با لبنیات، آهن، کلسیم و ایزوترتینوئین'],
  },
  'db-cotrimoxazole-480': {
    addMonitoring: ['پتاسیم سرم (در همراهی با ACEi/ARB/اسپیرونولاکتون)، راش پوستی، CBC و قند خون در مصرف‌کنندگان سولفونیل‌اوره'],
    addPatientCounseling: ['در طول درمان مایعات فراوان بنوشید و در صورت بروز راش پوستی یا تاول فوراً دارو را قطع و مراجعه کنید.'],
  },
  'db-metronidazole-250': {
    addMonitoring: ['عدم مصرف الکل تا ۴۸-۷۲ ساعت پس از اتمام دوره و افزایش INR در مصرف‌کنندگان وارفارین'],
    addPatientCounseling: ['طعم فلزی دهان و تیرگی بی‌خطر ادرار ممکن است رخ دهد؛ دارو را همراه غذا مصرف کنید.'],
  },
  'db-cefixime-400': {
    addMonitoring: ['پاسخ بالینی طی ۷۲ ساعت و بررسی اسهال شدید مداوم'],
    addPatientCounseling: ['دوره کامل آنتی‌بیوتیک را حتی پس از بهبود تب و علائم تا انتها مصرف کنید.'],
  },
  'db-nitrofurantoin-100': {
    addDosageForms: ['کپسول ماکروکریستال/رهش کنترل‌شده ۵۰ و ۱۰۰ میلی‌گرم'],
    addMonitoring: ['عملکرد کلیه (در CrCl زیر ۳۰ اثربخشی کاهش و سمیت افزایش می‌یابد) و علائم تنفسی در مصرف طولانی'],
  },
  'db-omeprazole-20': {
    addMonitoring: ['تداخل CYP2C19 با کلوپیدوگرل و پایش منیزیم/ویتامین B12 در مصرف طولانی‌تر از ۱ سال'],
  },
  'db-pantoprazole-40': {
    addCommonSideEffects: ['سردرد', 'اسهال یا نفخ خفیف', 'کمبود منیزیم یا ویتامین B12 در مصرف طولانی'],
    addMonitoring: ['منیزیم و B12 در مصرف طولانی‌مدت؛ بررسی اندیکاسیون ادامه درمان'],
  },
  'db-famotidine-40': {
    addCriticalWarnings: ['در نارسایی کلیوی (CrCl زیر ۵۰) دوز باید کاهش یابد (خطر گیجی و هذیان در سالمندان).'],
    addMonitoring: ['بهبود علائم معده و بررسی علائم هشدار (کاهش وزن، بلع دردناک، خونریزی)'],
    addPatientCounseling: ['در مقایسه با امپرازول تداخل بسیار کمتری با کلوپیدوگرل دارد.'],
  },
  'db-salbutamol-100': {
    addMonitoring: ['تعداد دفعات مصرف اسپری در هفته (مصرف بیش از ۲ بار در هفته نشانه کنترل ناکافی آسم است)'],
  },
  'db-cetirizine-10': {
    addMonitoring: ['بررسی خواب‌آلودگی خفیف و تنظیم دوز در نارسایی کلیوی'],
    addPatientCounseling: ['در صورت ایجاد خواب‌آلودگی، مصرف دارو را به ساعات عصر یا شب منتقل کنید.'],
  },
  'db-montelukast-10': {
    addMonitoring: ['پرسش فعال از والدین/بیمار درباره کابوس، بی‌قراری یا تغییر خلق'],
    addPatientCounseling: ['برای رفع فوری تنگی نفس مؤثر نیست؛ همیشه اسپری نجات (سالبوتامول) همراه داشته باشید.'],
  },
  'db-captopril-25': {
    addDosageForms: ['قرص‌های ۲۵ و ۵۰ میلی‌گرم'],
    addMonitoring: ['پتاسیم، کراتینین، فشار خون و بروز سرفه خشک'],
  },
  'db-lisinopril-10': {
    addDosageForms: ['قرص‌های ۵، ۱۰ و ۲۰ میلی‌گرم'],
    addMonitoring: ['پتاسیم، کراتینین و سابقه آنژیوادم'],
    addPatientCounseling: ['در صورت بارداری یا تصمیم به بارداری فوراً با پزشک تماس بگیرید.'],
  },
  'db-bisoprolol-5': {
    addDosageForms: ['قرص‌های ۲.۵، ۵ و ۱۰ میلی‌گرم'],
    addMonitoring: ['نبض، فشار خون و وضعیت تنفسی در بیماران دارای سابقه آسم/COPD'],
    addPatientCounseling: ['بدون نظر پزشک مصرف دارو را ناگهانی قطع نکنید.'],
  },
  'db-carvedilol-625': {
    addDosageForms: ['قرص‌های ۳.۱۲۵، ۶.۲۵، ۱۲.۵ و ۲۵ میلی‌گرم'],
    addMonitoring: ['نبض، فشار خون وضعیتی و علائم نارسایی قلبی (تورم پا/تنگی نفس)'],
    addPatientCounseling: ['همراه غذا مصرف کنید تا جذب آهسته‌تر شده و احتمال افت فشار و سرگیجه کاهش یابد.'],
  },
  'db-hctz-50': {
    addMonitoring: ['الکترولیت‌ها (سدیم، پتاسیم، کلسیم)، اسید اوریک و فشار خون'],
    addPatientCounseling: ['مصرف در صبح از تکرر ادرار شبانه جلوگیری می‌کند؛ از ضدآفتاب مناسب در نور شدید استفاده کنید.'],
  },
  'db-gemfibrozil-300': {
    addDosageForms: ['کپسول ۳۰۰ و قرص ۶۰۰ میلی‌گرم'],
    addMonitoring: ['تری‌گلیسیرید، آنزیم‌های کبدی و پرهیز از ترکیب با استاتین‌ها'],
    addPatientCounseling: ['۳۰ دقیقه پیش از صبحانه و شام مصرف شود؛ درد عضلانی غیرعادی را سریعاً گزارش دهید.'],
  },
  'db-methyldopa-250': {
    addDosageForms: ['قرص ۲۵۰ و ۵۰۰ میلی‌گرم'],
    addMonitoring: ['فشار خون مادر و علائم پره‌اکلامپسی، آنزیم‌های کبدی و CBC'],
  },
  'db-cefazolin-1g': {
    addDosageForms: ['ویال تزریقی ۵۰۰ میلی‌گرم و ۱ گرم'],
    addMonitoring: ['عملکرد کلیه و سابقه حساسیت شدید به بتالاکتام‌ها'],
    addPatientCounseling: ['بروز خارش، کهیر یا تنگی نفس حین یا پس از تزریق باید فوری گزارش شود.'],
  },
  'db-colchicine-1': {
    addCommonSideEffects: ['درد و کرامپ شکمی', 'استفراغ در دوزهای بالاتر'],
    addMonitoring: ['تداخل شدید با کلاریترومایسین/استاتین‌ها و علائم مسمومیت گوارشی (اسهال شدید)'],
  },
  // --- Complete remaining w < 2 and se < 3 monographs ---
  'db-mebeverine-135': {
    addCriticalWarnings: ['در ایلئوس فلجی یا انسداد روده مصرف نشود؛ برای درد شکم همراه تب، خونریزی یا کاهش وزن نیازمند بررسی پزشک است.'],
    addCommonSideEffects: ['راش پوستی و کهیر (نادر)', 'سرگیجه خفیف', 'ناراحتی خفیف معده'],
    addMonitoring: ['بهبود کرامپ شکمی و بررسی علائم هشدار گوارشی'],
  },
  'db-alum-mg-s': {
    addCriticalWarnings: ['آنتی‌اسیدها جذب لووتیروکسین، سیپروفلوکساسین، داکسی‌سایکلین، آهن و ایتراکونازول را شدیداً کاهش می‌دهند (حداقل ۲ تا ۴ ساعت فاصله).'],
    addCommonSideEffects: ['یبوست (ناشی از آلومینیوم)', 'اسهال (ناشی از منیزیم)', 'طعم گچی در دهان'],
    addMonitoring: ['پایش عملکرد کلیه در مصرف طولانی و رعایت فاصله زمانی با سایر داروها'],
  },
  'db-loratadine-10': {
    addCriticalWarnings: ['در نارسایی شدید کبدی یا کلیوی (CrCl زیر ۳۰) معمولاً دوز به ۱۰ میلی‌گرم یک‌روزدرمیان کاهش می‌یابد.'],
    addCommonSideEffects: ['سردرد خفیف', 'خشکی دهان', 'خستگی نادر'],
    addMonitoring: ['پاسخ علائم آلرژی و بررسی نیاز به اسپری استروئیدی بینی'],
  },
  'db-desloratadine-5': {
    addCriticalWarnings: ['در نارسایی شدید کلیوی یا کبدی فاصله مصرف ممکن است به یک‌روزدرمیان افزایش یابد.'],
    addCommonSideEffects: ['سردرد', 'خشکی دهان', 'خستگی خفیف'],
    addMonitoring: ['کنترل علائم رینیت آلرژیک یا کهیر مزمن'],
  },
  'db-oxymetazoline-005': {
    addCriticalWarnings: ['مصرف بیش از ۳ تا ۵ روز متوالی باعث احتقان بازگشتی شدید (Rhinitis Medicamentosa) می‌شود.'],
    addCommonSideEffects: ['سوزش و خشکی بینی', 'عطسه', 'احتقان بازگشتی در مصرف طولانی'],
    addMonitoring: ['محدود کردن دقیق مدت مصرف به حداکثر ۳ تا ۵ روز'],
  },
  'db-calcium-d': {
    addCriticalWarnings: ['حداقل ۲ تا ۴ ساعت فاصله از لووتیروکسین، آهن، آلندرونات و آنتی‌بیوتیک‌های کینولونی/داکسی‌سایکلین رعایت شود.'],
    addCommonSideEffects: ['یبوست', 'نفخ و گاز شکمی', 'افزایش خطر سنگ کلیه در دوزهای بالا'],
    addMonitoring: ['سطح سرمی کلسیم و ویتامین D در مصرف مزمن و بیماران دارای سابقه سنگ کلیه'],
  },
  'db-magnesium-oxide-400': {
    addCriticalWarnings: ['در نارسایی شدید کلیوی (CrCl زیر ۳۰) خطر هایپرمنیزیمی و ضعف عضلانی/آریتمی وجود دارد.'],
    addCommonSideEffects: ['اسهال و شل شدن مدفوع', 'دل‌درد خفیف', 'تهوع'],
  },
  'db-clotrimazole-1': {
    addCommonSideEffects: ['سوزش خفیف موضعی', 'قرمزی و خارش گذرا', 'تحریک پوست در پوست آسیب‌دیده'],
    addMonitoring: ['بهبود ضایعه قارچی و پرهیز از تماس کرم واژینال با کاندوم لاتکس'],
  },
  'db-linagliptin-5': {
    addCommonSideEffects: ['عفونت خفیف دستگاه تنفس فوقانی', 'گرفتگی بینی', 'سردرد (درد شدید شکم به دلیل پانکراتیت نادر بررسی شود)'],
    addMonitoring: ['HbA1c و علائم افت قند در مصرف همراه سولفونیل‌اوره یا انسولین'],
  },
  'db-insulin-glargine-100': {
    addCommonSideEffects: ['افت قند خون (هیپوگلیسمی)', 'افزایش وزن', 'لیپوهیپرتروفی در محل تزریق مکرر'],
    addMonitoring: ['قند خون ناشتا، HbA1c و چرخش محل تزریق'],
  },
  'db-insulin-aspart-100': {
    addCommonSideEffects: ['افت سریع قند خون', 'افزایش وزن', 'واکنش خفیف محل تزریق'],
    addMonitoring: ['قند خون پس از غذا، HbA1c و هماهنگی دقیق با زمان صرف غذا'],
  },
  'db-bisacodyl-5': {
    addCommonSideEffects: ['دل‌پیچه و کرامپ شکمی', 'اسهال', 'اختلال الکترولیتی در مصرف بیش از حد'],
    addMonitoring: ['محدود کردن مصرف به دوره‌های کوتاه‌مدت و رعایت فاصله با شیر و آنتی‌اسید'],
  },
  'db-fluticasone-nasal': {
    addCommonSideEffects: ['خشکی و سوزش بینی', 'خونریزی خفیف بینی (اپیستاکسی)', 'طعم ناخوشایند'],
    addMonitoring: ['نحوه پاشش به دیواره جانبی بینی (دور از تیغه میانی)'],
  },
  'db-fexofenadine-180': {
    addCommonSideEffects: ['سردرد', 'تهوع خفیف', 'سرگیجه نادر'],
    addMonitoring: ['پرهیز از مصرف هم‌زمان با آب پرتقال/سیب/گریپ‌فروت و آنتی‌اسیدها'],
  },
  'db-acetylcysteine-600': {
    addCommonSideEffects: ['تهوع و بوی گوگردی ناخوشایند', 'سوزش معده', 'اسهال خفیف'],
    addMonitoring: ['مصرف همراه آب فراوان و بررسی سابقه زخم معده یا آسم'],
  },
  'db-finasteride-5': {
    addCommonSideEffects: ['کاهش میل جنسی', 'اختلال نعوظ', 'کاهش حجم مایع منی'],
    addMonitoring: ['آنتی‌ژن PSA (دارو سطح PSA را حدود ۵۰٪ کاهش می‌دهد) و منع تماس خانم‌های باردار با قرص شکسته'],
  },
  'db-hydrocortisone-1': {
    addCommonSideEffects: ['سوزش خفیف موضعی', 'خشکی پوست', 'نازک شدن پوست در مصرف طولانی'],
    addMonitoring: ['پرهیز از مصرف طولانی روی صورت یا نواحی چین‌دار بدون نظر پزشک'],
  },
  'db-mupirocin-2': {
    addCommonSideEffects: ['سوزش خفیف', 'خارش موضعی', 'خشکی پوست'],
    addMonitoring: ['بهبود عفونت پوستی طی ۳ تا ۵ روز'],
  },
  'db-artificial-tears': {
    addCommonSideEffects: ['تاری دید گذرا پس از چکاندن', 'سوزش بسیار خفیف', 'احساس چسبندگی پلک در فرم ژل'],
    addMonitoring: ['استفاده از فرم بدون نگهدارنده در نیاز بیش از ۴ بار در روز'],
  },
  'db-vitamin-d3-50000': {
    addCommonSideEffects: ['در دوز درمانی بسیار کم‌عارضه است', 'در مصرف بیش از حد: تهوع، یبوست و هایپرکلسمی', 'سنگ کلیه در دوزهای مزمن غیرضروری'],
    addMonitoring: ['سطح سرمی 25-OH-Vitamin D پیش از تمدید دوره‌های ۵۰ هزار واحدی'],
  },
  'db-ferrous-sulfate': {
    addCommonSideEffects: ['مدفوع تیره/سیاه (بی‌خطر)', 'یبوست و دل‌درد', 'تهوع'],
    addMonitoring: ['CBC، فریتین و فاصله ۲ تا ۴ ساعته از لووتیروکسین، کلسیم و آنتی‌بیوتیک‌های کینولونی'],
  },
  'db-folic-acid-1': {
    addCommonSideEffects: ['بسیار کم‌عارضه در دوز معمول', 'تهوع خفیف (نادر)', 'نفخ خفیف'],
    addMonitoring: ['رد کمبود هم‌زمان ویتامین B12 در کم‌خونی مگالوبلاستیک'],
  },
  'db-zinc-sulfate-220': {
    addCommonSideEffects: ['تحریک معده در مصرف ناشتا', 'کمبود مس در مصرف طولانی بالای ۴۰ میلی‌گرم المنتال'],
  },
  'db-vitamin-b12-1000': {
    addCommonSideEffects: ['قرمزی/خارش خفیف (نادر)', 'تصحیح کمبود شدید می‌تواند پتاسیم سرم را موقتاً پایین بیاورد'],
    addMonitoring: ['سطح سرمی ویتامین B12 و هماتوکریت در کم‌خونی مگالوبلاستیک'],
    addPatientCounseling: ['فرم زیرزبانی یا خوراکی دوز بالا در بسیاری از بیماران پس از تصحیح اولیه مؤثر است؛ در مصرف طولانی متفورمین یا PPI سطح B12 بررسی شود.'],
  },
  // --- Round 3: High-impact monitoring & counseling enrichment ---
  'db-metoprolol-50': {
    addMonitoring: ['نبض استراحت (اطلاع به پزشک اگر زیر ۵۵-۶۰) و فشار خون', 'بررسی تنگی نفس یا خس‌خس سینه در بیماران آسم/COPD'],
  },
  'db-nitroglycerin-04': {
    addMonitoring: ['تعداد دفعات نیاز به قرص زیرزبانی در هفته و فشار خون', 'بررسی مصرف سیلدنافیل/تادالافیل طی ۲۴-۴۸ ساعت گذشته'],
  },
  'db-propranolol-10': {
    addMonitoring: ['ضربان قلب، فشار خون و کنترل علائم میگرن/لرزش/تیروتوکسیکوز', 'پایش قند خون در بیماران دیابتی (پنهان شدن تپش قلب)'],
  },
  'db-diltiazem-60': {
    addMonitoring: ['نبض، فشار خون و نوار قلب (PR interval) در ترکیب با بتابلوکر یا دیگوکسین', 'بررسی تورم مچ پا و یبوست'],
    addPatientCounseling: ['قرص‌های آهسته‌رهش (SR/CD) را نشکنید و نجوید؛ از مصرف مکرر آب گریپ‌فروت بپرهیزید.'],
  },
  'db-fenofibrate-200': {
    addMonitoring: ['پروفیل لیپید (به‌ویژه تری‌گلیسیرید)، کراتینین و آنزیم‌های کبدی', 'بررسی INR در مصرف‌کنندگان وارفارین'],
    addPatientCounseling: ['فرم‌های غیرمیکرونی را همراه غذا مصرف کنید؛ در مقایسه با جم‌فیبروزیل تداخل کمتری با استاتین‌ها دارد.'],
  },
  'db-sacubitril-valsartan-97': {
    addMonitoring: ['پتاسیم، کراتینین، فشار خون و بررسی فاصله حداقل ۳۶ ساعته از آخرین دوز ACEi'],
  },
  'db-dabigatran-110': {
    addMonitoring: ['کراتینین/CrCl (حذف ۸۰٪ کلیوی) و علائم خونریزی گوارشی', 'عدم نگهداری کپسول خارج از بلیستر اصلی به دلیل حساسیت شدید به رطوبت'],
  },
  'db-isosorbide-mononitrate-20': {
    addMonitoring: ['فشار خون، سردرد ناشی از گشاد شدن عروق و رعایت فاصله آزاد از نیترات (Nitrate-free interval)', 'رد مصرف هم‌زمان سیلدنافیل/تادالافیل'],
  },
  'db-dapagliflozin-10': {
    addMonitoring: ['eGFR، فشار خون/کم‌آبی در سالمندان و علائم کتواسیدوز دیابتی حتی در قند خون نرمال'],
  },
  'db-glimepiride-2': {
    addMonitoring: ['قند خون ناشتا/HbA1c و پایش افت قند شبانه در سالمندان و نارسایی کلیه'],
  },
  'db-gliclazide-30mr': {
    addMonitoring: ['قند خون ناشتا، HbA1c و علائم هیپوگلیسمی هنگام مصرف آنتی‌بیوتیک‌های هم‌زمان'],
    addPatientCounseling: ['قرص‌های MR را همراه صبحانه و به‌طور کامل ببلعید (از خرد کردن یا جویدن پرهیز کنید).'],
  },
  'db-sitagliptin-100': {
    addMonitoring: ['تنظیم دوز بر اساس eGFR و پایش درد شدید شکمی مداوم (پانکراتیت نادر)'],
    addPatientCounseling: ['قابل مصرف با یا بدون غذا است؛ در ترکیب با انسولین یا سولفونیل‌اوره قند خون نزدیک‌تر کنترل شود.'],
  },
  'db-pioglitazone-30': {
    addMonitoring: ['وزن، ورم پا و علائم نارسایی قلبی (در نارسایی قلبی پیشرفته منع مصرف دارد)', 'آنزیم‌های کبدی پایه و ریسک شکستگی استخوان'],
    addPatientCounseling: ['افزایش سریع وزن یا تنگی نفس شبانه را فوراً به پزشک گزارش دهید.'],
  },
  'db-methimazole-5': {
    addMonitoring: ['TSH/FT4 هر ۴ تا ۶ هفته تا تثبیت و LFT در صورت بروز زردی', 'بررسی تب، گلودرد و زخم دهان (نشانه هشدار آگرانولوسیتوز نادر)'],
    addPatientCounseling: ['در صورت تب بی‌دلیل یا گلودرد شدید، دارو را متوقف کرده و سریعاً برای آزمایش CBC مراجعه کنید.'],
  },
  'db-propylthiouracil-50': {
    addPatientCounseling: ['تب، گلودرد، زردی چشم/پوست یا تیرگی ادرار را بدون تأخیر گزارش دهید و آزمایش CBC/LFT انجام دهید.'],
  },
  'db-insulin-nph': {
    addMonitoring: ['قند خون ناشتا و پیش از شام، HbA1c و بازبینی چرخش محل تزریق'],
  },
  'db-insulin-regular': {
    addMonitoring: ['قند خون پیش و پس از غذا و هماهنگی زمان تزریق (۳۰ دقیقه قبل غذا)'],
    addPatientCounseling: ['انسولین رگولار شفاف است؛ در صورت کدر بودن یا تغییر رنگ مصرف نشود و با قند پایین تزریق نگردد.'],
  },
  'db-prednisolone-5': {
    addMonitoring: ['فشار خون، قند خون (به‌ویژه بعدازظهر)، وزن و علائم تحریک/خونریزی گوارشی در دوره‌های طولانی'],
  },
  'db-dexamethasone-05': {
    addMonitoring: ['قند خون، فشار خون، پتاسیم و علائم گوارشی در مصرف بیش از چند روز'],
    addPatientCounseling: ['در مصرف بیش از ۱ تا ۲ هفته دارو را ناگهانی قطع نکنید و معمولاً همراه غذا در ساعات صبح مصرف شود.'],
  },
  'db-alendronate-70': {
    addMonitoring: ['سطح کلسیم و ویتامین D پیش از شروع، سلامت دهان/دندان و علائم درد شدید استخوانی یا سوزش مری'],
  },
  'db-ceftriaxone-1g': {
    addMonitoring: ['پرهیز از ترکیب/تزریق هم‌زمان با کلسیم وریدی (به‌ویژه در نوزادان) و بررسی سابقه حساسیت به بتالاکتام‌ها'],
  },
  'db-clindamycin-150': {
    addMonitoring: ['بررسی اسهال شدید یا خونی (خطر کولیت Clostridioides difficile) حتی هفته‌ها پس از اتمام دوره'],
  },
  'db-cephalexin-500': {
    addMonitoring: ['پاسخ بالینی طی ۷۲ ساعت و عملکرد کلیه در دوزهای بالا یا سالمندان'],
    addPatientCounseling: ['دوره کامل آنتی‌بیوتیک را تا پایان مصرف کنید؛ در صورت اسهال آبکی شدید یا راش پوستی با پزشک تماس بگیرید.'],
  },
  'db-cefuroxime-500': {
    addMonitoring: ['فاصله با آنتی‌اسید/کاهنده‌های اسید معده و بررسی اسهال یا حساسیت پوستی'],
    addPatientCounseling: ['قرص را حتماً همراه غذا مصرف کنید تا جذب آن به‌طور کامل انجام شود و آن را خرد نکنید (طعم بسیار تلخ).'],
  },
  'db-erythromycin-400': {
    addMonitoring: ['فاصله QT قلبی و مرور تداخل CYP3A4 با استاتین‌ها، وارفارین، دیگوکسین و کلشی‌سین'],
    addPatientCounseling: ['برای کاهش درد و تهوع معده، در صورت تحمل‌نکردن ناشتا می‌توان همراه کمی غذا مصرف کرد.'],
  },
  'db-vancomycin-1000': {
    addPatientCounseling: ['سرخی یا خارش گردن و بالاتنه حین تزریق معمولاً مربوط به سرعت بالای انفوزیون است و باید فوری به کادر درمان اطلاع داده شود.'],
  },
  'db-meropenem-1000': {
    addMonitoring: ['عملکرد کلیه جهت تعدیل دوز و بررسی عدم مصرف هم‌زمان با والپروات (افت شدید سطح ضدتشنج)'],
    addPatientCounseling: ['سابقه تشنج یا حساسیت شدید به پنی‌سیلین و کارباپنم‌ها پیش از تزریق باید اطلاع داده شود.'],
  },
  'db-gentamicin-80': {
    addMonitoring: ['کراتینین سرم، خروجی ادرار و علائم وزوز گوش/سرگیجه/افت شنوایی'],
    addPatientCounseling: ['در صورت وزوز گوش، کاهش شنوایی یا کاهش محسوس حجم ادرار فوراً به پزشک اطلاع دهید.'],
  },
  'db-rifampin-300': {
    addMonitoring: ['آنزیم‌های کبدی (LFT)، CBC و مرور تداخل با تمام داروهای هم‌زمان (ضدانعقادها، OCP، ضدصرع‌ها)'],
  },
  'db-fluconazole-150': {
    addMonitoring: ['تداخل شدید با وارفارین، سولفونیل‌اوره‌ها و داروهای طولانی‌کننده QT و LFT در دوره‌های طولانی'],
    addPatientCounseling: ['بسیاری از داروهای قلبی و رقیق‌کننده‌ها با فلوکونازول تداخل دارند؛ تمام داروهای مصرفی خود را به داروساز بگویید.'],
  },
  'db-acyclovir-400': {
    addMonitoring: ['هیدراتاسیون کافی، عملکرد کلیه (تنظیم دوز در CKD) و علائم عصبی در سالمندان'],
    addPatientCounseling: ['در طول درمان آب فراوان بنوشید تا از رسوب دارو در کلیه جلوگیری شود.'],
  },
  'db-valacyclovir-500': {
    addMonitoring: ['کراتینین/CrCl در سالمندان و پایش هیدراتاسیون کافی در دوزهای بالا'],
    addPatientCounseling: ['با شروع نخستین علائم سوزش یا تاول تبخال/زونا مصرف آن بیشترین اثربخشی را دارد؛ آب کافی بنوشید.'],
  },
  'db-domperidone-10': {
    addMonitoring: ['فاصله QT، پتاسیم سرم و محدودکردن دوز/مدت (حداکثر ۳۰ میلی‌گرم/روز برای کوتاه‌ترین مدت)'],
    addPatientCounseling: ['معمولاً ۱۵ تا ۳۰ دقیقه پیش از غذا مصرف می‌شود؛ در صورت تپش قلب یا سرگیجه شدید مصرف را متوقف و مراجعه کنید.'],
  },
  'db-ondansetron-4': {
    addMonitoring: ['فاصله QT در بیماران قلبی، هیپوکالمی یا مصرف هم‌زمان سایر داروهای QT-prolonging'],
    addPatientCounseling: ['یبوست و سردرد از عوارض شایع آن است؛ با مایعات کافی مصرف شود.'],
  },
  'db-metoclopramide-10': {
    addMonitoring: ['پایش علائم اکستراپیرامیدال (لرزش، سفتی عضله، حرکات غیرارادی) و محدودکردن مصرف به کمتر از ۱۲ هفته'],
    addPatientCounseling: ['در بیماران پارکینسون نباید مصرف شود؛ در صورت لرزش یا انقباض غیرارادی صورت/گردن فوراً مراجعه کنید.'],
  },
  'db-allopurinol-100': {
    addMonitoring: ['اسید اوریک سرم، کراتینین و پایش بروز راش پوستی/تب (توقف فوری در حساسیت شدید پوستی)'],
  },
  'db-sumatriptan-50': {
    addMonitoring: ['فشار خون، سابقه بیماری عروق کرونر/سکته و رد مصرف ارگوتامین طی ۲۴ ساعت'],
    addPatientCounseling: ['در شروع سردرد میگرنی مصرف شود؛ در صورت درد فشاری قفسه سینه، تنگی نفس یا ضعف یک‌طرفه فوراً به اورژانس مراجعه کنید.'],
  },
  'db-lithium-300': {
    addMonitoring: ['سطح سرمی لیتیوم (۱۲ ساعت پس از دوز)، TSH، کراتینین، کلسیم و پایش علائم مسمومیت (لرزش خشن، استفراغ، گیجی)'],
  },
  'db-valproate-500': {
    addMonitoring: ['آنزیم‌های کبدی، پلاکت/CBC، آمونیاک در گیجی و مشاوره منع بارداری در زنان سنین باروری'],
    addPatientCounseling: ['بدون نظر پزشک ناگهانی قطع نکنید؛ در صورت درد شدید شکم، زردی، کبودی یا خواب‌آلودگی غیرعادی سریعاً مراجعه نمایید.'],
  },
  'db-carbamazepine-200': {
    addMonitoring: ['سدیم سرم، CBC، آنزیم‌های کبدی و راش پوستی شدید (SJS/TEN)'],
    addPatientCounseling: ['مصرف با غذا عوارض گوارشی را کم می‌کند؛ با بسیاری از داروها از جمله قرص‌های ضدبارداری و ضدانعقادها تداخل دارد.'],
  },
  'db-phenytoin-100': {
    addMonitoring: ['سطح سرمی فنی‌توئین (تصحیح با آلبومین)، CBC، آنزیم‌های کبدی و سلامت لثه'],
  },
  'db-levetiracetam-500': {
    addMonitoring: ['عملکرد کلیه جهت تنظیم دوز و بررسی تغییرات خلقی (تحریک‌پذیری، افسردگی، پرخاشگری)'],
    addPatientCounseling: ['تغییر خلق غیرمعمول یا افکار آسیب به خود را به پزشک اطلاع دهید و دارو را بدون نظر پزشک قطع نکنید.'],
  },
  'db-methotrexate-2.5': {
    addMonitoring: ['CBC، LFT و کراتینین سرم به‌صورت دوره‌ای؛ تأیید اکید مصرف «هفتگی» نه روزانه'],
  },
  'db-isotretinoin-20': {
    addMonitoring: ['تست بارداری پیش و طی درمان، LFT، پروفیل چربی و پایش تغییرات خلقی/خشکی شدید پوست'],
  },
  'db-levodopa-carbidopa-250': {
    addMonitoring: ['دیسکینزی، افت فشار خون وضعیتی، توهم و فاصله از غذای پرپروتئین/مکمل آهن'],
  },
  'db-symbicort-160': {
    addMonitoring: ['تعداد دفعات استفاده، تکنیک صحیح استنشاق و بررسی کاندیدیازیس دهانی/صدای گرفته'],
  },
  'db-seretide-250': {
    addMonitoring: ['تکنیک صحیح دم عمیق، کنترل علائم آسم/COPD و معاینه دهان از نظر برفک قارچی'],
    addPatientCounseling: ['پس از هر بار استفاده دهان را با آب بشویید و بیرون بریزید؛ برای رفع حمله فوری تنگی نفس از سالبوتامول استفاده کنید.'],
  },
  'db-tamsulosin-04': {
    addMonitoring: ['فشار خون وضعیتی (به‌ویژه در دوز اول و همراهی با سیلدنافیل/تادالافیل) و اطلاع به جراح پیش از عمل آب‌مروارید'],
    addPatientCounseling: ['حدود ۳۰ دقیقه پس از همان وعده غذایی روزانه مصرف کنید؛ کپسول را نجوید یا باز نکنید.'],
  },
  'db-sildenafil-50': {
    addMonitoring: ['رد قطعی مصرف نیترات‌ها (نیتروگلیسیرین/ایزوسورباید)، فشار خون و سابقه قلبی'],
    addPatientCounseling: ['هرگز با نیتروگلیسیرین یا ایزوسورباید مصرف نشود؛ در صورت کاهش ناگهانی بینایی یا شنوایی فوراً مراجعه کنید.'],
  },
  'db-tadalafil-20': {
    addMonitoring: ['رد مصرف نیترات‌ها (حداقل ۴۸ ساعت فاصله)، فشار خون و عملکرد کلیه/کبد'],
    addPatientCounseling: ['اثر آن تا ۳۶ ساعت باقی می‌ماند؛ تا ۴۸ ساعت پس از مصرف هیچ داروی نیتراتی نباید استفاده شود.'],
  },
};

function mergeUnique(base: string[], additions?: string[]): string[] {
  if (!additions || additions.length === 0) return base;
  const seen = new Set(base.map((x) => x.trim()));
  const next = [...base];
  for (const item of additions) {
    const trimmed = item.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      next.push(trimmed);
    }
  }
  return next;
}

export function applyMonographEnrichments(
  records: FormularyDrugRecord[]
): FormularyDrugRecord[] {
  return records.map((record) => {
    const patchA = MONOGRAPH_ENRICHMENTS[record.id];
    const patchB = MONOGRAPH_ENRICHMENTS_B[record.id];
    if (!patchA && !patchB) return record;
    const patches = [patchA, patchB].filter(Boolean) as MonographPatch[];
    let criticalWarnings = record.safety.criticalWarnings;
    let commonSideEffects = record.safety.commonSideEffects;
    let monitoring = record.safety.monitoring;
    let dosageFormsAndVariations = record.usage.dosageFormsAndVariations;
    let patientCounseling = record.usage.patientCounseling;
    for (const patch of patches) {
      criticalWarnings = mergeUnique(criticalWarnings, patch.addCriticalWarnings);
      commonSideEffects = mergeUnique(commonSideEffects, patch.addCommonSideEffects);
      monitoring = mergeUnique(monitoring, patch.addMonitoring);
      dosageFormsAndVariations = mergeUnique(dosageFormsAndVariations, patch.addDosageForms);
      patientCounseling = mergeUnique(patientCounseling, patch.addPatientCounseling);
    }
    return {
      ...record,
      safety: {
        ...record.safety,
        criticalWarnings,
        commonSideEffects,
        monitoring,
      },
      usage: {
        ...record.usage,
        dosageFormsAndVariations,
        patientCounseling,
      },
    };
  });
}
