import type { ObservedCatalogAddition as Entry } from './observedCatalogAdditions';

type DarooyabRow = readonly [
  path: string, group: number, brand: string, brandFa: string, company: string, form: string,
  ingredient: string, strength?: string, volumeMl?: number, variant?: string,
];
const drugs: readonly DarooyabRow[] = [
  ["1228045035/HYDROXYCHLOROQUINE-RUZDAROU-200MG-TAB", 10, "Hydroxychloroquine Ruz Darou", "هیدروکسی‌کلروکین روزدارو", "روز دارو", "قرص", "Hydroxychloroquine", "200 mg"],
  ["1228045929/METROVAGE-0-75-70G-VAG-GEL", 14, "Metrovage", "متروواگ", "پارس دارو", "ژل واژینال", "Metronidazole", "0.75%", undefined, "۷۰ گرم"],
  ["1228026911/ALBUMIN-(HUMAN)-ZLB-Injection,Solution-5,100ml", 17, "Albumin Human ZLB", "آلبومین انسانی زد‌ال‌بی", "ZLB Bioplasma", "محلول تزریقی", "Albumin", "5%", 100],
  ["1228053627/NALOXONE-TD-0-4MG-1ML-AMP", 21, "Naloxone TD", "نالوکسان تیدی", "تولید دارو", "آمپول", "Naloxone", "0.4 mg/mL", 1],
  ["1228064180/SODIUM-CHLORIDE-0-9-GHAZI-250ML-INF-P-BOTTLE", 29, "Sodium Chloride Ghazi", "سدیم کلراید قاضی", "شهید قاضی", "محلول انفوزیون", "Sodium Chloride", "0.9%", 250],
  ["1228131769/MINIRIN-MELT-Tablet-120-mcg,Sublingual", 33, "Minirin Melt", "مینیرین ملت", "Ferring", "قرص زیرزبانی", "Desmopressin", "120 mcg"],
  ["1228107276/POWERMAN-DELTAZEX-10-65ML-SPRAY", 35, "Powerman Deltazex", "پاورمن دلتازکس", "دلتا دارو", "اسپری موضعی", "Lidocaine", "10%", 65],
  ["1228120596/MISOGLANDIN-100MCG-TAB", 44, "Misoglandin", "میزوگلندین", "سامی‌ساز", "قرص", "Misoprostol", "100 mcg"],
  ["1228089350/OVUSTOP-L-TAB", 46, "Ovustop-L", "اووستاپ ال", "ایران هورمون", "قرص", "Contraceptive LD"],
  ["1228046148/INTRATECT-Injection-50-mg-ml,50-ml(2-5-g)", 51, "Intratect", "اینتراتکت", "Biotest", "محلول تزریقی وریدی", "Immune Globulin Intravenous", "50 mg/mL", 50],
  ["1228025037/Livergol140-F-C-Tablet", 52, "Livergol 140", "لیورگل ۱۴۰", "گل دارو", "قرص", "Silybum marianum"],
  ["1228068270/DONEPT-10MG-TAB", 54, "Donept", "دونپت", "سامی‌ساز", "قرص", "Donepezil", "10 mg"],
  ["1228076121/BRIMONIDINE-Drop,Ophthalmic-0-2,5-ml", 56, "Brimonidine Bausch & Lomb", "بریمونیدین باوش اند لومب", "Bausch & Lomb", "قطره چشمی", "Brimonidine", "0.2%", 5],
  ["1228092787/TAMUSIN-0-4MG-CAP", 57, "Tamusin", "تاموسین", "رازک", "کپسول", "Tamsulosin", "0.4 mg"],
  ["9729054049423493/ACHORA-25MG-TAB", 58, "Achora", "آکورا", "تهران شیمی", "قرص", "Tetrabenazine", "25 mg"],
  ["534895533724694/DAILYEAST-Capsule", 60, "Dailyeast", "دیلیست", "زیست تخمیر", "کپسول", "Saccharomyces boulardii"],
];

type SellerRow = readonly [
  path: string, section: NonNullable<Entry['directorySection']>, type: Entry['productType'],
  brand: string, brandFa: string, company: string, form: string,
  strength?: string, volumeMl?: number, variant?: string, exactListing?: string,
];
const retail: readonly SellerRow[] = [
  ["cosmetic-teeth-whitening-933/powder-whitening-toothpowder-7760", "care", "بهداشتی", "Whitening Toothpowder", "پودر سفیدکننده دندان نعنایی روژین", "روژین", "پودر", undefined, undefined, "۵۰ گرم"],
  ["cosmetic-dentures-192/box-denture-box-18230", "care", "بهداشتی", "Denture Box", "جعبه دندان مصنوعی داکترز مید", "داکترز مید", "جعبه"],
  ["cosmetic-breath-freshener-1148/tablet-breath-freshener-14387", "care", "بهداشتی", "Breath Freshener", "قرص خوشبوکننده دهان روژین", "روژین", "قرص"],
  ["cosmetic-lipstick-907/lip-stick-luminous-lip-gloss-12-16799", "care", "بهداشتی", "Luminous Lip Gloss 12", "رژ لب مایع لومینوس شماره ۱۲", "آریان کیمیاتک", "رژ لب", undefined, 9.0],
  ["cosmetic-baby-nasal-cleaner-1162/nasal-cleaner-nasal-aspirator-12153", "children", "بهداشتی", "Nasal Aspirator", "پوار بینی فیروز", "فیروز", "پوار بینی"],
  ["cosmetic-teether-1150/baby-teether-silicone-soothing-teether-246-18695", "children", "بهداشتی", "Silicone Soothing Teether 246", "دندانگیر سیلیکونی مدل ۲۴۶", "کالا کودک توس", "دندان گیر"],
  ["cosmetic-hair-straightener-917/hair-straightener-hair-straighter-hp8350-3908", "devices", "بهداشتی", "Hair Straighter HP8350", "اتوی مو فیلیپس مدل HP8350", "فیلیپس", "اتو مو"],
  ["orthopedic-compression-stockings-809/compression-stockings-anti-embolism-stocking-34139", "devices", "تجهیزات پزشکی", "Anti Embolism Stocking", "جوراب ضدآمبولی بالای زانو مدل ۵۱۰۰", "همیار طب کسری", "جوراب واریس"],
  ["cosmetic-disinfection-of-surfaces-1387/solution-behsimide-c-22362", "care", "بهداشتی", "Behsimide C", "بهسیمید سی", "داروسازی بهسا", "محلول", undefined, 250.0],
  ["orthopedic-sacral-cinch-belt-821/back-support-neoprene-lumbosacral-support-4030-20930", "devices", "تجهیزات پزشکی", "Neoprene Lumbosacral Support 4030", "کمربند طبی سخت نئوپرنی مدل ۴۰۳۰", "همیار طب کسری", "کمر بند طبی", undefined, undefined, undefined, "dk-2493"],
  ["cosmetic-lip-line-910/lip-pencil-sensitive-lip-liner-12133", "care", "بهداشتی", "Sensitive Lip Liner", "مداد لب پرینس آف دیزرت", "پرینس آف دیزرت", "مداد لب"],
  ["cosmetic-women-body-splash-928/body-splash-silky-touch-body-splash-5857", "care", "بهداشتی", "Silky Touch Body Splash", "بادی اسپلش سیلکی تاچ مای", "مای", "بادی اسپلش", undefined, 200.0, undefined, "dk-1939"],
  ["orthopedic-hernia-truss2-1428/hernia-truss-hernia-truss-4173-33393", "devices", "تجهیزات پزشکی", "Hernia Truss 4173", "فتق‌بند مدل ۴۱۷۳", "همیار طب کسری", "فتق بند", undefined, undefined, undefined, "dk-2492"],
  ["orthopedic-simple-shin-support-1112/shin-support-elastic-knee-and-shin-support-34152", "devices", "تجهیزات پزشکی", "Elastic Knee And Shin Support", "ساق‌بند و زانوبند مدل ۵۰۷۱", "همیار طب کسری", "ساق بند", undefined, undefined, undefined, "dk-2491"],
  ["orthopedic-comfortable-collar-784/cervical-collar-soft-cervical-collar-1010-20964", "devices", "تجهیزات پزشکی", "Soft Cervical Collar 1010", "گردن‌بند طبی نرم مدل ۱۰۱۰", "همیار طب کسری", "گردنبند طبی", undefined, undefined, undefined, "dk-2477"],
  ["supplement-womens-multivitamins-1005/tablet-well-woman-original-1222", "nutrition", "مکمل", "Well Woman Original", "ول وومن اورجینال", "ویتا آریا", "قرص"],
  ["supplement-mens-multivitamins-1004/tablet-well-man-original-1223", "nutrition", "مکمل", "Well Man Original", "ول من اورجینال", "ویتا آریا", "قرص"],
  ["supplement-pregnancy-and-lactation-multivitamins-1006/tablet-lactawell-12829", "nutrition", "مکمل", "Lactawell", "لاکتاول", "زیست اروند فارمد", "قرص"],
  ["supplement-multivitamins-for-the-elderly-1007/tablet-a-z-multivitamin-50-for-women-20870", "nutrition", "مکمل", "A Z Multivitamin +50 For Women", "مولتی‌ویتامین A–Z بانوان بالای ۵۰ سال", "حکیمان طب کار", "قرص"],
  ["supplement-diabetic-multivitamins-1009/softgel-diafit-1156", "nutrition", "مکمل", "DiaFit", "دیافیت", "حکیمان طب کار", "سافت ژل"],
  ["supplement-kidney-multivitamins-1010/tablet-nephrovit-20025", "nutrition", "مکمل", "Nephrovit", "نفروویت", "اسوه", "قرص"],
  ["supplement-b-complex-vitamin-1035/tablet-neurodinon-17005", "nutrition", "مکمل", "Neurodinon", "نورودینون", "مهبان دارو", "قرص"],
  ["supplement-biotin-1026/capsule-biotihealth-1000-14017", "nutrition", "مکمل", "BiotiHealth 1000", "بیوتی هلث ۱۰۰۰", "امید پارسینا دماوند", "کپسول", "1000 mcg"],
  ["supplement-folic-acid-1027/tablet-quali-fol-17400", "nutrition", "مکمل", "Quali Fol", "کوالی فول", "رازان فارمد ایرانیان", "قرص"],
  ["supplement-vitamin-b12-1028/tablet-eurhovital-vitamin-b12-500-mcg--18316", "nutrition", "مکمل", "Eurhovital Vitamin B12 500 mcg", "ویتامین ب۱۲ یوروویتال ۵۰۰", "حکیمان طب کار", "قرص", "500 mcg"],
  ["supplement-vitamin-c-1031/effervescent-tablet-eurho-vital-vitamin-c-1000-mg-7508", "nutrition", "مکمل", "Eurho vital Vitamin C 1000 mg", "ویتامین ث جوشان یوروویتال ۱۰۰۰", "یورو او تی سی فارما", "قرص جوشان", "1000 mg"],
  ["supplement-vitamin-d-1032/tablet-vitamin-d3-1000-iu-5351", "nutrition", "مکمل", "Vitamin D3 1000 IU", "ویتامین د۳ هلث اید ۱۰۰۰", "نیک اختر آریا", "قرص", "1000 IU"],
  ["supplement-vitamin-e-971/softgel-vitamin-e-400-iu-softgel-capsules-27712", "nutrition", "مکمل", "Vitamin E 400 IU Softgel Capsules", "ویتامین ای ۴۰۰", "حکیمان طب کار", "سافت ژل", "400 IU"],
  ["supplement-calcium-1020/tablet-osteo-quinone-5525", "nutrition", "مکمل", "Osteo Quinone", "استئوکینون", "آرین سلامت سینا", "قرص"],
  ["supplement-magnesium-1024/tablet-magnitense-33346", "nutrition", "مکمل", "Magnitense", "مگنیتنس", "رامونا دارو", "قرص"],
  ["supplement-selenium-1023/capsule-selen-plus-60-1145", "nutrition", "مکمل", "Selen Plus 60", "سلن پلاس", "حکیمان طب کار", "کپسول"],
  ["supplement-essential-fatty-acids-973/softgel-eurho-vital-omega-3-12871", "nutrition", "مکمل", "Eurho Vital Omega 3", "امگا ۳ یوروویتال", "حکیمان طب کار", "سافت ژل"],
  ["supplement-q10-1012/softgel-coq10-red-100-mg-5099", "nutrition", "مکمل", "CoQ10 Red 100 mg", "کوکیوتن قرمز ۱۰۰", "آدونیس کیش", "سافت ژل", "100 mg"],
];

export const SOURCE_CATEGORY_VARIANT_BATCH: readonly Entry[] = [
  ...drugs.map(([path,martindaleGroup,brand,brandFa,labelCompany,form,ingredient,strength,volumeMl,variant]): Entry => ({
    id: 'library-darooyab-' + path.split('/')[0], source:'darooyab', productType:'دارو',
    sourceUrl:'https://www.darooyab.ir/B-' + path, martindaleGroup,brand,brandFa,labelCompany,form,ingredient,strength,volumeMl,variant,
  })),
  ...retail.map(([path,directorySection,productType,brand,brandFa,labelCompany,form,strength,volumeMl,variant,exactListing]): Entry => ({
    id:'library-darukade-' + path.slice(path.lastIndexOf('-')+1), source:'darukade',
    sourceUrl:'https://darukade.com/products/' + path,
    publicListingNodes:exactListing ? [exactListing] : undefined,
    directorySection,productType,brand,brandFa,labelCompany,form,strength,volumeMl,variant,
  })),
];
