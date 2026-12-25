/**
 * Quick-reference tables transcribed from "Pediatric Dosing 5th Edition"
 * (گردآوری: دکتر فرشاد عابدی، رزیدنت فارماکوتراپی علوم پزشکی مشهد، ویرایش پنجم — ۴ صفحه).
 *
 * Clinical safety framing:
 * - Preserved faithfully for pharmacist cross-checking alongside Iranian syrup concentrations.
 * - Includes explicit modern safety warnings where older/local quick-reference tables list
 *   agents restricted in young children (e.g., OTC cough/cold syrups <6 yrs, loperamide,
 *   metoclopramide, domperidone, oral salbutamol).
 * - Never replaces weight/age verification, renal adjustment, or official current labeling.
 */

export const PEDIATRIC_5TH_SOURCE_META = {
  titleFa: 'راهنمای سریع دوزینگ اطفال (ویرایش پنجم)',
  authorFa: 'دکتر فرشاد عابدی (رزیدنت فارماکوتراپی، دانشگاه علوم پزشکی مشهد)',
  edition: 'ویرایش ۵',
  disclaimerFa:
    'این جدول مرجع سریع جهت تطبیق داروساز است. در داروهای ضدسرفه/سرماخوردگی بدون نسخه زیر ۶ سال، لوپرامید، متوکلوپرامید و دومپریدون حتماً محدودیت‌های ایمنی جدید بررسی شود.',
} as const;

export interface AmoxMultiplierRow {
  formulationFa: string;
  standardFactorFa: string;
  standardExampleFa: string;
  highFactorFa: string;
  highExampleFa: string;
}

export const AMOX_COAMOX_TABLE: AmoxMultiplierRow[] = [
  {
    formulationFa: 'آموکسی‌سیلین (125) / کوآموکسی‌کلاو (156)',
    standardFactorFa: '1.8 × وزن (mL/day)',
    standardExampleFa: '۸ کیلوگرم ← ۱۵ سی‌سی روزانه (۵ سی‌سی TDS)',
    highFactorFa: '3.6 × وزن (mL/day)',
    highExampleFa: '۴ کیلوگرم ← ۱۵ سی‌سی روزانه (۵ سی‌سی TDS)',
  },
  {
    formulationFa: 'آموکسی‌سیلین (200) / کوآموکسی‌کلاو (228)',
    standardFactorFa: '1 × وزن (mL/day)',
    standardExampleFa: '۱۰ کیلوگرم ← ۱۰ سی‌سی روزانه (۵ سی‌سی BD)',
    highFactorFa: '2 × وزن (mL/day)',
    highExampleFa: '۵ کیلوگرم ← ۱۰ سی‌سی روزانه (۵ سی‌سی BD)',
  },
  {
    formulationFa: 'آموکسی‌سیلین (250) / کوآموکسی‌کلاو (312)',
    standardFactorFa: '0.9 × وزن (mL/day)',
    standardExampleFa: '۱۶ کیلوگرم ← ۱۵ سی‌سی روزانه (۵ سی‌سی TDS)',
    highFactorFa: '1.8 × وزن (mL/day)',
    highExampleFa: '۸ کیلوگرم ← ۱۵ سی‌سی روزانه (۵ سی‌سی TDS)',
  },
  {
    formulationFa: 'آموکسی‌سیلین (400) / کوآموکسی‌کلاو (457)',
    standardFactorFa: '0.5 × وزن (mL/day)',
    standardExampleFa: '۲۰ کیلوگرم ← ۱۰ سی‌سی روزانه (۵ سی‌سی BD)',
    highFactorFa: '1 × وزن (mL/day)',
    highExampleFa: '۱۰ کیلوگرم ← ۱۰ سی‌سی روزانه (۵ سی‌سی BD)',
  },
  {
    formulationFa: 'کوآموکسی‌کلاو (643)',
    standardFactorFa: '0.4 × وزن (mL/day)',
    standardExampleFa: '۲۵ کیلوگرم ← ۱۰ سی‌سی روزانه (۵ سی‌سی BD)',
    highFactorFa: '0.8 × وزن (mL/day)',
    highExampleFa: '۱۲.۵ کیلوگرم ← ۱۰ سی‌سی روزانه (۵ سی‌سی BD)',
  },
];

export interface QuickFormulaRow {
  group: 'antibiotic' | 'general';
  drugFa: string;
  strengthFa: string;
  formulaFa: string;
  exampleFa: string;
  safetyNoteFa?: string;
}

export const PEDIATRIC_QUICK_FORMULAS: QuickFormulaRow[] = [
  // Antibiotics / Antiparasitics (Page 2)
  { group: 'antibiotic', drugFa: 'آزیترومایسین (فارنژیت)', strengthFa: '100 mg/5mL', formulaFa: '0.6 × وزن × ۵ روز', exampleFa: '۱۰ کیلو ← ۶ سی‌سی ۵ روز' },
  { group: 'antibiotic', drugFa: 'آزیترومایسین (پنومونی/اوتیت ۵روزه)', strengthFa: '100 mg/5mL', formulaFa: 'روز اول 0.5×وزن، روز ۲–۵ 0.25×وزن', exampleFa: '۱۰ کیلو ← ۵ سی‌سی روز ۱، ۲.۵ روز ۲–۵' },
  { group: 'antibiotic', drugFa: 'آزیترومایسین (اوتیت ۳روزه / تک‌دوز)', strengthFa: '100 mg/5mL', formulaFa: '0.5×وزن × ۳ روز | تک‌دوز 1.5×وزن', exampleFa: '۱۰ کیلو ← ۵ سی‌سی ۳روزه | ۱۵ سی‌سی تک‌دوز' },
  { group: 'antibiotic', drugFa: 'آزیترومایسین (فارنژیت)', strengthFa: '200 mg/5mL', formulaFa: '0.3 × وزن × ۵ روز', exampleFa: '۲۰ کیلو ← ۶ سی‌سی ۵ روز' },
  { group: 'antibiotic', drugFa: 'آزیترومایسین (پنومونی/اوتیت ۵روزه)', strengthFa: '200 mg/5mL', formulaFa: 'روز اول 0.25×وزن، روز ۲–۵ 0.12×وزن', exampleFa: '۲۰ کیلو ← ۵ سی‌سی روز ۱، ۲.۵ روز ۲–۵' },
  { group: 'antibiotic', drugFa: 'آزیترومایسین (اوتیت ۳روزه / تک‌دوز)', strengthFa: '200 mg/5mL', formulaFa: '0.25×وزن × ۳ روز | تک‌دوز 0.75×وزن', exampleFa: '۲۰ کیلو ← ۵ سی‌سی ۳روزه | ۱۵ سی‌سی تک‌دوز' },
  { group: 'antibiotic', drugFa: 'اریترومایسین', strengthFa: '200 mg/5mL', formulaFa: '0.25 × وزن QID', exampleFa: '۱۰ کیلو ← ۲.۵ سی‌سی QID' },
  { group: 'antibiotic', drugFa: 'کلاریترومایسین', strengthFa: '125 / 250 mg/5mL', formulaFa: '125: 0.3×وزن BD | 250: 0.15×وزن BD', exampleFa: '۱۰ کیلو (125) ← ۳ سی‌سی BD' },
  { group: 'antibiotic', drugFa: 'کلیندامایسین', strengthFa: '75 mg/5mL', formulaFa: '0.33 تا 0.66 × وزن TDS/QID', exampleFa: '۱۵ کیلو ← ۵ تا ۱۰ سی‌سی TDS/QID' },
  { group: 'antibiotic', drugFa: 'سفیکسیم', strengthFa: '100 mg/5mL', formulaFa: '0.2 × وزن BD', exampleFa: '۱۰ کیلو ← ۲ سی‌سی BD' },
  { group: 'antibiotic', drugFa: 'سفالکسین', strengthFa: '125 / 250 mg/5mL', formulaFa: '125: 0.5×وزن QID | 250: 0.25×وزن QID', exampleFa: '۱۰ کیلو (125) ← ۵ سی‌سی QID' },
  { group: 'antibiotic', drugFa: 'مترونیدازول', strengthFa: '125 mg/5mL', formulaFa: '0.3 × وزن BD', exampleFa: '۱۰ کیلو ← ۳ سی‌سی BD', safetyNoteFa: 'بسته به اندیکاسیون (ژیاردیا/بی‌هوازی/آمیب) دوز دقیق با مرجع اصلی کنترل شود.' },
  { group: 'antibiotic', drugFa: 'کوتریموکسازول', strengthFa: '40/200 mg/5mL', formulaFa: '0.5 × وزن BD', exampleFa: '۱۰ کیلو ← ۵ سی‌سی BD' },
  { group: 'antibiotic', drugFa: 'نیتروفورانتوئین', strengthFa: '50 mg/5mL', formulaFa: '0.15 × وزن QID', exampleFa: '۱۰ کیلو ← ۱.۵ سی‌سی QID' },
  { group: 'antibiotic', drugFa: 'پیروینیوم', strengthFa: '50 mg/5mL', formulaFa: '0.5 × وزن تک‌دوز', exampleFa: '۱۰ کیلو ← ۵ سی‌سی تک‌دوز' },

  // General Pediatrics (Page 3)
  { group: 'general', drugFa: 'آهن المنتال (قطره/شربت)', strengthFa: 'بر حسب mg المنتال', formulaFa: 'پیشگیری: 1 mg/kg QD | درمان: 3 mg/kg QD', exampleFa: '۱۰ کیلو ← ۱۰ mg پیشگیری / ۳۰ mg درمان' },
  { group: 'general', drugFa: 'استامینوفن', strengthFa: 'شربت 125mg/5mL | قطره 120mg/mL', formulaFa: 'شربت: 0.5×وزن | قطره: 0.1×وزن (Q4h/QID)', exampleFa: '۱۰ کیلو ← ۵ سی‌سی شربت / ۱ سی‌سی قطره', safetyNoteFa: 'غلظت قطره (100 یا 120 mg/mL) روی جعبه کنترل شود.' },
  { group: 'general', drugFa: 'اندانسترون', strengthFa: 'آمپول 4mg/2mL | شربت 4mg/5mL', formulaFa: 'آمپول: 0.05–0.1×وزن | شربت: 0.25×وزن TDS', exampleFa: '۱۰ کیلو ← ۰.۵–۱ سی‌سی IV/IM | ۲.۵ سی‌سی TDS' },
  { group: 'general', drugFa: 'ایبوپروفن', strengthFa: 'سوسپ 100mg/5mL | قطره 40mg/mL', formulaFa: 'سوسپ: 0.25–0.5×وزن | قطره: 0.12–0.25×وزن (QID/TDS)', exampleFa: '۱۰ کیلو ← ۲.۵–۵ سی‌سی سوسپ هر ۶–۸ ساعت' },
  { group: 'general', drugFa: 'دومپریدون', strengthFa: 'سوسپ 5mg/5mL', formulaFa: '0.25 × وزن QD/BD/TDS', exampleFa: '۱۰ کیلو ← ۲.۵ سی‌سی', safetyNoteFa: 'هشدار جدید: محدودیت مصرف به دلیل خطر QT و شواهد محدود اثربخشی در اطفال.' },
  { group: 'general', drugFa: 'سالبوتامول (شربت)', strengthFa: '2 mg/5mL', formulaFa: '0.25 × وزن TDS', exampleFa: '۱۰ کیلو ← ۲.۵ سی‌سی TDS', safetyNoteFa: 'هشدار جدید: فرم استنشاقی ارجح است و شربت خوراکی توصیه روتین نمی‌شود.' },
  { group: 'general', drugFa: 'متوکلوپرامید (قطره)', strengthFa: '4 mg/mL', formulaFa: '0.5 × وزن «قطره» TDS/QID', exampleFa: '۱۰ کیلو ← ۵ قطره هر ۶–۸ ساعت', safetyNoteFa: 'هشدار: خطر عوارض اکستراپیرامیدال؛ در زیر ۱ سال منع و در کودکان خردسال احتیاط شدید.' },
  { group: 'general', drugFa: 'دایمتیکون (قطره)', strengthFa: '40 mg/mL', formulaFa: '2 × وزن «قطره» TDS/QID', exampleFa: '۱۰ کیلو ← ۲۰ قطره هر ۶–۸ ساعت' },
  { group: 'general', drugFa: 'فاموتیدین', strengthFa: 'سوسپ 40mg/5mL', formulaFa: '0.0625 × وزن BD', exampleFa: '۱۶ کیلو ← ۱ سی‌سی هر ۱۲ ساعت' },
  { group: 'general', drugFa: 'لاکتولوز', strengthFa: '10 g/15mL', formulaFa: '1 تا 1.5 × وزن QD/BD', exampleFa: '۱۰ کیلو ← ۱۰ تا ۱۵ سی‌سی روزانه یا BD' },
  { group: 'general', drugFa: 'هیدروکسی‌زین', strengthFa: '10 mg/5mL', formulaFa: '0.25 × وزن TDS', exampleFa: '۱۰ کیلو ← ۲.۵ سی‌سی TDS' },
  { group: 'general', drugFa: 'نیستاتین (قطره)', strengthFa: '100,000 U/mL', formulaFa: '<3m: 1mL QID | 3m–1y: 2mL QID | >1y: 5mL QID', exampleFa: 'بر اساس سن' },
  { group: 'general', drugFa: 'لوپرامید (شربت)', strengthFa: '2 mg/5mL', formulaFa: 'حاد روز ۱: 2–6y: 5mL TDS | 6–8y: 10mL BD | 8–12y: 10mL TDS (مزمن: 0.5×وزن BD)', exampleFa: 'اسهال مسافرتی ۶–۱۲y: ۱۰mL ابتدا سپس ۵mL (حداکثر ۲۰–۳۰mL/روز)', safetyNoteFa: 'هشدار ایمنی مهم: در زیر ۲ سال منع مصرف و در اسهال خونی یا تب‌دار عفونی نباید مصرف شود.' },
];

export interface AgeBandSyrupRow {
  drugFa: string;
  strengthFa: string;
  age0to6m?: string;
  age6to12m?: string;
  age1to2y?: string;
  age2to3y?: string;
  age3to4y?: string;
  age4to5y?: string;
  age5to6y?: string;
  age6to12y?: string;
  otcCautionUnder6?: boolean;
}

export const AGE_BAND_SYRUP_TABLE: AgeBandSyrupRow[] = [
  { drugFa: 'اکسپکتورانت', strengthFa: '100 / 2 / 30', age2to3y: '1.5 mL QID', age3to4y: '1.5 mL QID', age4to5y: '2.5 mL QID', age5to6y: '2.5 mL QID', age6to12y: '5 mL QID', otcCautionUnder6: true },
  { drugFa: 'برم‌هگزین', strengthFa: '4', age2to3y: '2.5 mL TDS', age3to4y: '2.5 mL TDS', age4to5y: '2.5 mL TDS', age5to6y: '2.5 mL TDS', age6to12y: '5 mL TDS', otcCautionUnder6: true },
  { drugFa: 'پسودوافدرین', strengthFa: '30', age2to3y: '1.5 mL QID', age3to4y: '1.5 mL QID', age4to5y: '2.5 mL QID', age5to6y: '2.5 mL QID', age6to12y: '5 mL QID', otcCautionUnder6: true },
  { drugFa: 'تئوفیلین جی', strengthFa: '50 / 30', age2to3y: '2 mL TDS', age3to4y: '2 mL TDS', age4to5y: '3 mL TDS', age5to6y: '3 mL TDS', age6to12y: '4 mL TDS', otcCautionUnder6: true },
  { drugFa: 'دس‌لوراتادین', strengthFa: '2.5', age6to12m: '2 mL QD', age1to2y: '2.5 mL QD', age2to3y: '2.5 mL QD', age3to4y: '2.5 mL QD', age4to5y: '2.5 mL QD', age5to6y: '2.5 mL QD', age6to12y: '5 mL QD' },
  { drugFa: 'دکسترومتورفان', strengthFa: '15', age2to3y: '2.5 mL QID', age3to4y: '2.5 mL QID', age4to5y: '2.5 mL QID', age5to6y: '2.5 mL QID', age6to12y: '5 mL QID', otcCautionUnder6: true },
  { drugFa: 'دی‌سیکلومین', strengthFa: '10', age6to12m: '2.5 mL TDS', age1to2y: '2.5 mL TDS', age2to3y: '5 mL TDS', age3to4y: '5 mL TDS', age4to5y: '5 mL TDS', age5to6y: '5 mL TDS', otcCautionUnder6: true },
  { drugFa: 'دیفن‌هیدرامین', strengthFa: '12.5', age2to3y: '2.5 mL QID', age3to4y: '2.5 mL QID', age4to5y: '2.5 mL QID', age5to6y: '2.5 mL QID', age6to12y: '5 mL QID', otcCautionUnder6: true },
  { drugFa: 'زینک سولفات/گلوکونات', strengthFa: '5', age0to6m: '2 mL QD', age6to12m: '3 mL QD', age1to2y: '5 mL QD', age2to3y: '7.5 mL QD', age3to4y: '7.5 mL QD', age4to5y: '7.5 mL QD', age5to6y: '7.5 mL QD', age6to12y: '10 mL QD' },
  { drugFa: 'ستیریزین', strengthFa: '5', age6to12m: '2.5 mL QD', age1to2y: '2.5 mL BD', age2to3y: '2.5 mL BD', age3to4y: '2.5 mL BD', age4to5y: '2.5 mL BD', age5to6y: '2.5 mL BD', age6to12y: '5 mL BD' },
  { drugFa: 'سرماخوردگی اطفال', strengthFa: '0.67 / 10', age2to3y: '4 mL QID', age3to4y: '4 mL QID', age4to5y: '4 mL QID', age5to6y: '4 mL QID', age6to12y: '8 mL QID', otcCautionUnder6: true },
  { drugFa: 'فکسوفنادین', strengthFa: '30', age6to12m: '2.5 mL BD', age1to2y: '2.5 mL BD', age2to3y: '5 mL BD', age3to4y: '5 mL BD', age4to5y: '5 mL BD', age5to6y: '5 mL BD', age6to12y: '5 mL BD' },
  { drugFa: 'کتوتیفن', strengthFa: '1', age6to12m: '2.5 mL QD', age1to2y: '2.5 mL QD', age2to3y: '2.5 mL QD', age3to4y: '5 mL QD', age4to5y: '5 mL QD', age5to6y: '5 mL QD' },
  { drugFa: 'گایافنزین', strengthFa: '100', age6to12m: '2 mL Q4h', age1to2y: '2 mL Q4h', age2to3y: '2.5–5 mL Q4h', age3to4y: '2.5–5 mL Q4h', age4to5y: '2.5–5 mL Q4h', age5to6y: '2.5–5 mL Q4h', age6to12y: '5–10 mL Q4h', otcCautionUnder6: true },
  { drugFa: 'لوراتادین', strengthFa: '5', age2to3y: '2.5 mL BD', age3to4y: '2.5 mL BD', age4to5y: '2.5 mL BD', age5to6y: '2.5 mL BD', age6to12y: '5 mL BD' },
  { drugFa: 'مونته‌لوکاست', strengthFa: 'قرص جویدنی', age1to2y: '4 mg QD', age2to3y: '4 mg QD', age3to4y: '4 mg QD', age4to5y: '4 mg QD', age5to6y: '4 mg QD', age6to12y: '5 mg QD' },
];

export const OSELTAMIVIR_TABLE = [
  { groupFa: 'زیر ۱ سال (<۳ ماه)', regimenFa: '2.5 mL — QD (پیشگیری) یا BD (درمان)' },
  { groupFa: 'زیر ۱ سال (۳ تا ۶ ماه)', regimenFa: '3 mL — QD (پیشگیری) یا BD (درمان)' },
  { groupFa: 'زیر ۱ سال (۶ تا ۱۲ ماه)', regimenFa: '4 mL — QD (پیشگیری) یا BD (درمان)' },
  { groupFa: 'بالای ۱ سال (<۱۵ کیلوگرم)', regimenFa: '5 mL — QD (پیشگیری) یا BD (درمان)' },
  { groupFa: 'بالای ۱ سال (۱۵ تا ۲۴ کیلوگرم)', regimenFa: '7.5 mL — QD (پیشگیری) یا BD (درمان)' },
  { groupFa: 'بالای ۱ سال (۲۴ تا ۴۰ کیلوگرم)', regimenFa: '10 mL — QD (پیشگیری) یا BD (درمان)' },
] as const;

/** Key food/administration pharmacokinetic tips from MedFacts 2004 that aren't drug-drug pairs. */
export const MEDFACTS_ADMINISTRATION_TIPS = [
  { drugFa: 'کاپتوپریل (Captopril)', tipFa: 'غذا جذب گوارشی آن را کاهش می‌دهد؛ ۱ ساعت قبل از غذا مصرف شود.', source: 'MedFacts 2004, p.10' },
  { drugFa: 'سیپروفلوکساسین / نورفلوکساسین', tipFa: 'شیر و لبنیات جذب را کاهش می‌دهند؛ با فاصله حداقل ۲ ساعت از لبنیات و کاتیون‌ها مصرف شوند.', source: 'MedFacts 2004, p.22' },
  { drugFa: 'ایتراکونازول (کپسول)', tipFa: 'غذا/نوشیدنی اسیدی (کولا) جذب آن را افزایش می‌دهد؛ بلافاصله پس از غذا مصرف شود.', source: 'MedFacts 2004, p.25' },
  { drugFa: 'اریترومایسین (استئارات / غیراِنتریک)', tipFa: 'غذا جذب را کاهش می‌دهد؛ حداقل ۲ ساعت قبل یا بعد از غذا مصرف شود.', source: 'MedFacts 2004, p.21' },
  { drugFa: 'پنی‌سیلین خوراکی', tipFa: 'غذا جذب را کاهش یا به تأخیر می‌اندازد؛ حداقل ۲ ساعت قبل یا بعد از غذا (یا طبق بروشور نوع نمک).', source: 'MedFacts 2004, p.21' },
  { drugFa: 'آب گریپ‌فروت', tipFa: 'مهار CYP3A4 روده‌ای: خطر تداخل با فلودیپین، استاتین‌ها (به‌جز پراواستاتین/فلوواستاتین)، بنزودیازپین‌های اکسیداتیو، سیکلوسپورین، کاربامازپین و ضدقارچ‌های آزول.', source: 'MedFacts 2004, pp.13,24,32,45,53,54' },
  { drugFa: 'اتانول (الکل)', tipFa: 'واکنش دی‌سولفیرام با مترونیدازول و برخی سفالوسپورین‌ها؛ تشدید سمیت کبدی استامینوفن، افت قند با انسولین/سولفونیل‌اوره و تضعیف شدید CNS با بنزودیازپین‌ها.', source: 'MedFacts 2004, pp.58–59' },
] as const;
