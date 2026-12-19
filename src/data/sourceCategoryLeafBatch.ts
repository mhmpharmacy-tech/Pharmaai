import type { ObservedCatalogAddition as Entry } from './observedCatalogAdditions';

type RetailRow = readonly [
  path: string, section: NonNullable<Entry['directorySection']>, type: Entry['productType'],
  titleEn: string, titleFa: string, form: string, labelCompany?: string,
];

// Only identity fields from individual product pages linked by the public category pages.
// No selected shop variant, price, availability, usage claim or clinical fields are copied.
const entries: readonly RetailRow[] = [
  ["cosmetic-kids-sunscreen-861/cream-kids-sunblock-cream-spf30-sun-safe-4794", "care", "بهداشتی", "Kids Sunblock Cream SPF30 Sun Safe", "کرم ضد آفتاب کودکان SPF30 سان سیف", "کرم", "پارس حیان"],
  ["cosmetic-after-sun-883/gel-aloevera-gel-94-4780", "care", "بهداشتی", "Aloevera Gel 94", "ژل آلوئه ورا ۹۴ درصد", "ژل", "دکتر اخوی"],
  ["cosmetic-sensitive-skin-sunscreen-760/fluid-physical-sunblock-fluid-spf50-10554", "care", "بهداشتی", "Physical Sunblock Fluid SPF50", "فلوئید ضد آفتاب فیزیکال SPF50", "فلوئید", "پارس حیان"],
  ["cosmetic-dry-skin-sunscreen-3/cream-tinted-sunscreen-cream-spf50-for-dry-skin-14263", "care", "بهداشتی", "Tinted Sunscreen Cream SPF50 For Dry Skin", "کرم ضد آفتاب رنگی SPF50 پوست خشک", "کرم", "اسپادانا دارو مینا"],
  ["cosmetic-normal-and-combination-skin-sunscreen-888/cream-tinted-sun-pro-sunscreen-cream-spf30-1576", "care", "بهداشتی", "Tinted Sun Pro Sunscreen Cream SPF30", "کرم ضد آفتاب رنگی SPF30 سان پرو", "کرم", "دکتر اخوی"],
  ["cosmetic-make-up-pad-1105/pad-nela-makeup-pads-50-21619", "care", "بهداشتی", "Nela Makeup Pads 50", "پد آرایشی نلا ۵۰ عددی", "پد", "نلا"],
  ["cosmetic-oily-skin-moisturizer-62/gel-cream-sebuvise-moisturizing-and-repairing-cream-gel-16466", "care", "بهداشتی", "Sebuvise Moisturizing And Repairing Cream Gel", "کرم ژل مرطوب کننده و بازسازی کننده سبووایز", "کرم ژل", "پارس حیان"],
  ["cosmetic-sensitive-skin-moisturizer-66/cream-rosalift-cream-7359", "care", "بهداشتی", "Rosalift Cream", "کرم پوست حساس رزالیفت", "کرم", "کیمیا فارمد گیتی گستر"],
  ["supplement-vitamin-b1-1029/tablet-nevazin-150-mg-21469", "nutrition", "مکمل", "Nevazin 150 mg", "نوازین ۱۵۰ میلی گرمی", "قرص", "پارس گیتا دارو"],
  ["supplement-vitamin-b2-1166/tablet-eurho-vital-vitamin-b2-24339", "nutrition", "مکمل", "Eurho Vital Vitamin B2", "ویتامین ب۲ یورو ویتال", "قرص", "حکیمان طب کار"],
  ["supplement-vitamin-b3-1367/tablet-vitamin-b3-26622", "nutrition", "مکمل", "Vitamin B3", "ویتامین ب۳", "قرص", "حکیمان طب کار"],
  ["supplement-vitamin-b5-1217/sr-tablet-panthonic-gold-21554", "nutrition", "مکمل", "Panthonic Gold", "پانتونیک گلد ویتامین ب ۵", "قرص آهسته رهش", "داروسازی جالینوس"],
  ["supplement-vitamin-b6-1091/tablet-eurho-vital-vitamin-b6-60-24081", "nutrition", "مکمل", "Eurho Vital Vitamin B6 60", "ویتامین B۶ یوروویتال ۶۰ عددی", "قرص", "حکیمان طب کار"],
  ["supplement-chromium-1025/tablet-chrom-200-mcg-19847", "nutrition", "مکمل", "Chrom 200 mcg", "کروم ۲۰۰ میکروگرم", "قرص", "حکیمان طب کار"],
  ["supplement-resveratrol-1016/capsule-quetrol-raha-resveratrol-250-24244", "nutrition", "مکمل", "Quetrol Raha Resveratrol 250", "کوئترول رزوراترول ۲۵۰", "کپسول", "شرکت داروسازی رها"],
  ["supplement-curcumin-1017/tablet-curcuma-7961", "nutrition", "مکمل", "Curcuma", "کورکوما", "قرص", "مجتمع صنایع دینه ایران"],
  ["supplement-lycopene-1014/tablet-ultra-lycopene-15-mg-4400", "nutrition", "مکمل", "Ultra Lycopene 15 mg", "اولترا لیکوپن ۱۵ میلیگرم", "قرص", "ویتابیوتیکس فارمد"],
  ["supplement-alpha-lipoic-acid-1013/capsule-alpic-14752", "nutrition", "مکمل", "Alpic", "آلپیک آلفا لیپوئیک اسید ۳۰۰ میلی گرم", "کپسول", "شرکت داروسازی رها"],
  ["supplement-food-bar-1401/chocolate-special-protein-bar-21824", "sports", "غذایی", "Special Protein Bar", "پروتئین بار ویژه", "شکلات", "کارخانه جمشاسب"],
  ["supplement-albumin-whey-protein-958/powder-whey-albumin-1326", "sports", "مکمل", "Whey Albumin", "وی آلبومین", "پودر", "کارن"],
  ["supplement-herbal-protein-1147/powder-veggie-protein-14330", "sports", "مکمل", "Veggie Protein", "وجی پروتئین", "پودر", "ام آر ام"],
  ["supplement-beef-protein-1116/powder-beef-protein-powder-1000-g-31831", "sports", "مکمل", "Beef Protein Powder 1000 g", "بیف پروتئین ۱۰۰۰ گرم", "پودر", "صنایع غذایی ایلیا پارس"],
  ["supplement-casein-protein-867/powder-milk-protein-concentrate-15892", "sports", "مکمل", "Milk Protein Concentrate", "پروتئین تغلیظ شده شیر", "پودر", "شرکت صنایع شیر ایران"],
  ["supplement-milk-and-egg-1151/powder-milk-and-egg-3000-g-16601", "sports", "مکمل", "Milk And Egg 3000 g", "میلک اند اگ ۳۰۰۰ گرم", "پودر", "ستارگان نیک"],
  ["supplement-hmb-979/capsule-hmb-7947", "sports", "مکمل", "HMB", "اچ ام بی", "کپسول", "کارن"],
  ["supplement-bcaa-170/tablet-eurho-vital-bcaa-120-23420", "sports", "مکمل", "Eurho Vital BCAA 120", "بی سی ای ای یورو ویتال ۱۲۰ عددی", "قرص", "حکیمان طب کار"],
  ["supplement-beta-alanine-980/capsule-beta-alanine-8483", "sports", "مکمل", "Beta Alanine", "بتا آلانین", "کپسول", "کارن"],
  ["supplement-complementary-feeding-for-babies-318/powder-cerelac-wheat-and-banana-with-milk-2676", "children", "غذایی", "Cerelac Wheat And Banana With Milk", "سرلاک گندم و موز به همراه شیر", "پودر", "نستله"],
  ["medical-equipment-feminine-ovulation-1114/kit-lh-test-21906", "children", "تجهیزات پزشکی", "LH Test", "تست تعیین زمان تخمک گذاری", "کیت", "فرافن تشخیص"],
  ["orthopedic-arm-slings-246/arm-sling-arm-sling-2030-21054", "devices", "تجهیزات پزشکی", "Arm Sling 2030", "آویز دست شانه ای ۲۰۳۰", "آویز دست", "شرکت همیار طب کسری"],
  ["orthopedic-maternity-belt-786/abdominal-binder-maternity-belt-4110-21026", "devices", "تجهیزات پزشکی", "Maternity Belt 4110", "شکم بند دوران بارداری ۴۱۱۰", "شکم بند", "شرکت همیار طب کسری"],
  ["orthopedic-medical-insole-1207/insoles-foot-arch-support-10218", "devices", "تجهیزات پزشکی", "Foot Arch Support", "کفی طبی با پارچه سه بعدی", "کفی طبی", "طب و صنعت"],
  ["medical-equipment-electric-overblankets-770/foot-warmer-foot-warmers-fwm-40-6105", "devices", "تجهیزات پزشکی", "Foot Warmers FWM 40", "گرمکن پا FWM 40", "گرمکن پا", "بیورر"],
  ["medical-equipment-heating-pad-481/heating-pad-bio-auto-moist-heating-pad-3113", "devices", "تجهیزات پزشکی", "Bio Auto Moist Heating Pad", "تشک برقی رطوبتی حرارتی", "تشک برقی", "ایر داکتر"],
  ["medical-equipment-humidifiers-296/humidifier-humidifier-fresh-air-3013", "devices", "تجهیزات پزشکی", "Humidifier Fresh Air", "دستگاه بخور گرم", "دستگاه بخور", "سامن نیک طب"],
];

export const SOURCE_CATEGORY_LEAF_BATCH: readonly Entry[] = entries.map(
  ([path, directorySection, productType, brand, brandFa, form, labelCompany]) => ({
    id: 'library-darukade-' + path.slice(path.lastIndexOf('-') + 1),
    source: 'darukade',
    sourceUrl: 'https://darukade.com/products/' + path,
    directorySection, productType, brand, brandFa, form, labelCompany,
  }),
);
