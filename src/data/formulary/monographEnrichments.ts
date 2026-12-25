import type { FormularyDrugRecord } from './types';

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
    addCommonSideEffects: ['در دوز درمانی بسیار کم‌عارضه است', 'در دوز بالا: تهوع، تعریق و خطر سمیت شدید کبدی'],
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
    addMonitoring: ['تداخل شدید با کلاریترومایسین/استاتین‌ها و علائم مسمومیت گوارشی (اسهال شدید)'],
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
    const patch = MONOGRAPH_ENRICHMENTS[record.id];
    if (!patch) return record;
    return {
      ...record,
      safety: {
        ...record.safety,
        criticalWarnings: mergeUnique(record.safety.criticalWarnings, patch.addCriticalWarnings),
        commonSideEffects: mergeUnique(record.safety.commonSideEffects, patch.addCommonSideEffects),
        monitoring: mergeUnique(record.safety.monitoring, patch.addMonitoring),
      },
      usage: {
        ...record.usage,
        dosageFormsAndVariations: mergeUnique(
          record.usage.dosageFormsAndVariations,
          patch.addDosageForms
        ),
        patientCounseling: mergeUnique(record.usage.patientCounseling, patch.addPatientCounseling),
      },
    };
  });
}
