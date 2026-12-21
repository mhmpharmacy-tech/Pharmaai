/** Browse-only identity observations. These records are not imported by the scanner. */
import { SOURCE_CATEGORY_FOLLOWUP } from './sourceCategoryFollowup';
import { SOURCE_CATEGORY_GAP_BATCH } from './sourceCategoryGapBatch';
import { SOURCE_CATEGORY_VARIANT_BATCH } from './sourceCategoryVariantBatch';
import { SOURCE_CATEGORY_LEAF_BATCH } from './sourceCategoryLeafBatch';
import { DAROOYAB_PRESENTATION_BATCH } from './darooyabPresentationBatch';
export type CatalogEvidenceSource = 'photo' | 'darooyab' | 'darukade';

export interface ObservedCatalogAddition {
  id: string;
  source: CatalogEvidenceSource;
  alsoObservedInPhoto?: boolean;
  sourceUrl?: string;
  /** Link to the exact package at its public source; image bytes are not mirrored. */
  packagePhotoUrl?: string;
  /** From the photographed package label, not a regulator lookup. */
  gtinOnLabel?: string;
  packCount?: number;
  productType: 'دارو' | 'مکمل' | 'بهداشتی' | 'تجهیزات پزشکی' | 'غذایی';
  directorySection?: 'care' | 'nutrition' | 'sports' | 'children' | 'devices';
  martindaleGroup?: number;
  /** Explicit seller nodes whose public listing displayed this exact page. */
  publicListingNodes?: readonly string[];
  brand: string;
  brandFa: string;
  labelCompany?: string;
  ingredient?: string;
  form: string;
  strength?: string;
  volumeMl?: number;
  variant?: string;
  reviewNote?: string;
}

type Fact = Omit<ObservedCatalogAddition, 'id' | 'source' | 'sourceUrl' | 'productType'>;

const drug = (id: string, slug: string, fact: Fact): ObservedCatalogAddition => ({
  ...fact, id: 'library-darooyab-' + id, source: 'darooyab', productType: 'دارو',
  sourceUrl: `https://www.darooyab.ir/B-${id}/${slug}`,
});

const supplement = (slug: string, fact: Fact, productType: ObservedCatalogAddition['productType'] = 'مکمل'): ObservedCatalogAddition => ({
  ...fact, id: 'library-darukade-' + slug.slice(slug.lastIndexOf('-') + 1), source: 'darukade',
  productType, sourceUrl: `https://darukade.com/products/${slug}`,
});

const photo = (slug: string, productType: ObservedCatalogAddition['productType'], fact: Fact): ObservedCatalogAddition => ({
  ...fact, id: 'library-photo-' + slug, source: 'photo', productType,
});

const tamavir = { brand: 'Tamavir', brandFa: 'تاماویر', ingredient: 'Oseltamivir', labelCompany: 'توسعه بازرگانی دارویی سبحان' };
const demitron = { brand: 'Demitron', brandFa: 'دمیترون', ingredient: 'Ondansetron', labelCompany: 'تهران شیمی' };
const chymublock = { brand: 'Chymublock', brandFa: 'کیموبلاک', ingredient: 'Esomeprazole', labelCompany: 'کیمیا کالای رازی',
  form: 'ساشه گرانول', alsoObservedInPhoto: true };
const sel = { ingredient: 'Selenium sulfide', form: 'شامپو' };
const keto = { ingredient: 'Ketoconazole', form: 'شامپو', strength: '2%', volumeMl: 100 };

const darooyab = [
  drug('4663284884260604','TAMAVIR-60-mg-5mL-75ml-Powder-For-Suspension', { ...tamavir, brand: 'Tamavir 60',
    brandFa: 'تاماویر ۶۰', form: 'پودر برای سوسپانسیون خوراکی', strength: '60 mg/5 mL (12 mg/mL)',
    volumeMl: 75, alsoObservedInPhoto: true }),
  drug('3596791758661062','TAMAVIR-75-mg-Capsule', { ...tamavir, form: 'کپسول', strength: '75 mg' }),
  drug('6260136650362','DEMITRON-5MG-2ML-ORAL-SOLUTION', { ...demitron, form: 'محلول خوراکی', volumeMl: 60,
    strength: '4 mg/5 mL', alsoObservedInPhoto: true,
    reviewNote: 'غلظت از صفحهٔ همین بستهٔ محلول ۶۰ میلی‌لیتری تهران شیمی تأیید شد: https://tehranchemie.com/product/demitron-syr/ . عنوان انگلیسی قدیمی دارویاب با منبع سازنده و عنوان فارسی همان صفحه ناسازگار است و برای غلظت استفاده نشد. GTIN چاپی تأیید نشده است.' }),
  drug('1228043031','DEMITRON-4MG-TAB', { ...demitron, form: 'قرص', strength: '4 mg' }),
  drug('1228036330','DEMITRON-4MG-2ML-AMP', { ...demitron, form: 'آمپول', strength: '4 mg/2 mL', volumeMl: 2 }),
  drug('1228209703','NYSTATIN-EMAD-100000U-ML-12ML-FOR-SUSP', { brand: 'Nystatin-Emad', brandFa: 'نیستاتین عماد',
    ingredient: 'Nystatin', labelCompany: 'عماد درمان پارس', form: 'پودر برای سوسپانسیون خوراکی',
    strength: '100,000 IU/mL', volumeMl: 12, alsoObservedInPhoto: true }),
  drug('2890298696589321','CHYMUBLOCK-5-MG-Granule-Sachet', { ...chymublock, strength: '5 mg' }),
  drug('3504245719118403','CHYMUBLOCK-10-MG-Granule-Sachet', { ...chymublock, strength: '10 mg' }),
  drug('1228056321','KETOCONAZOLE-BEHVAZAN-2-100ML-SHAMPOO', { ...keto, brand: 'Ketoconazole Behvazan',
    brandFa: 'کتوکونازول بهوزان', labelCompany: 'بهوزان', alsoObservedInPhoto: true, variant: 'کتوژانول' }),
  drug('1228033438','KETOCONAZOLE-NAJO-2-100ML-SHAMPOO', { ...keto, brand: 'Ketoconazole Najo',
    brandFa: 'کتوکونازول ناژو', labelCompany: 'ایران ناژو' }),
  drug('1228029479','SELSIUM-2-5-SHAMPOO', { ...sel, brand: 'Selsium', brandFa: 'سلسیوم', labelCompany: 'دنیای بهداشت', strength: '2.5%' }),
  drug('1228033421','SELENIUM-SULFIDE-NAJO-2-5-SHAMPOO', { ...sel, brand: 'Selenium Sulfide Najo',
    brandFa: 'سلنیوم سولفاید ناژو', labelCompany: 'ایران ناژو', strength: '2.5%' }),
  drug('1228029486','SELSIUM-1-SHAMPOO', { ...sel, brand: 'Selsium', brandFa: 'سلسیوم', labelCompany: 'دنیای بهداشت', strength: '1%' }),
  drug('8983147975025119','SELENIUM-SULFIDE-NAJO-1-SHAMPOO', { ...sel, brand: 'Selenium Sulfide Najo',
    brandFa: 'سلنیوم سولفاید ناژو', labelCompany: 'ایران ناژو', strength: '1%' }),
  drug('6768240169090871','SELENIUM-SULFIDE-kimia-kala-razi-2-5-Shampoo', { ...sel, brand: 'Selenium Sulfide Kimia Kala Razi',
    brandFa: 'سلنیوم سولفاید کیمیا کالای رازی', labelCompany: 'کیمیا کالای رازی', strength: '2.5%' }),
  drug('701147975025119','SELENIUM-SULFIDE-kimia-kala-razi-1-Shampoo', { ...sel, brand: 'Selenium Sulfide Kimia Kala Razi',
    brandFa: 'سلنیوم سولفاید کیمیا کالای رازی', labelCompany: 'کیمیا کالای رازی', strength: '1%' }),
];

const grow = 'supplement-boost-baby-growth-320/';
const pediatricIron = 'supplement-kids-anemia-1002/';
const observed = { alsoObservedInPhoto: true };
const darukade = [
  supplement('supplement-kids-immune-system-suplements-960/syrup-immunace-syrup-6269', { ...observed,
    brand: 'Immunace Liquid', brandFa: 'ایمیونس', labelCompany: 'Vitabiotics', form: 'شربت', volumeMl: 200 }),
  supplement(pediatricIron+'syrup-feroglobin-b12-syrup-5345', { ...observed,
    brand: 'Feroglobin B12', brandFa: 'فروگلوبین ب۱۲', labelCompany: 'Vitabiotics', form: 'شربت', volumeMl: 200 }),
  supplement(grow+'syrup-zinc-plus-juice-with-b-complex-and-vitamin-c-1160', { ...observed,
    brand: 'Zink Plus Juice', brandFa: 'زینک پلاس جویس', labelCompany: 'EuRho Vital', form: 'شربت', volumeMl: 200 }),
  supplement(grow+'syrup-kinder-multivitaminsaft-1164', { ...observed,
    brand: 'Kinder Multivitamin', brandFa: 'کیندر مولتی ویتامین', labelCompany: 'EuRho Vital', form: 'شربت', volumeMl: 200 }),
  supplement('supplement-kids-anti-cough-suplement-964/syrup-pelargin-syrup-kids-7004', { ...observed,
    brand: 'Pelargin Kids', brandFa: 'پلارژین کیدز', labelCompany: 'پارس گیتا دارو', form: 'شربت', volumeMl: 120 }),
  supplement(grow+'syrup-multi-sanostol-6308', { ...observed,
    brand: 'Multi-Sanostol', brandFa: 'مولتی سانستول', labelCompany: 'Sanostol', form: 'شربت' }),
  supplement(pediatricIron+'drops-sideral-gocce-8126', { ...observed,
    brand: 'SiderAL Gocce', brandFa: 'سیدرال گوچه', labelCompany: 'PharmaNutra', form: 'قطره', volumeMl: 30 }),
  supplement(grow+'syrup-multi-vitamin-sanostol-plus-zinc-15075', { ...observed,
    brand: 'Sanostol Plus Zinc', brandFa: 'سانستول پلاس زینک', labelCompany: 'Sanostol', form: 'شربت', volumeMl: 155 }),
  supplement(grow+'syrup-vitane-liquid-1173', { ...observed,
    brand: 'Vitane Liquid', brandFa: 'ویتان', labelCompany: 'Vitane', form: 'شربت', volumeMl: 200 }),
  supplement(grow+'syrup-vita-globin-200-ml-1172', { ...observed,
    brand: 'Vita Globin', brandFa: 'ویتا گلوبین', labelCompany: 'Vitane', form: 'شربت', volumeMl: 200 }),
  supplement('supplement-kids-fish-oil-and-omega-3-1159/syrup-omega-3-plus-200-ml-8600', { ...observed,
    brand: 'Omega-3 Plus', brandFa: 'امگا ۳ پلاس', labelCompany: 'EuRho Vital', form: 'شربت', volumeMl: 200 }),
  supplement(grow+'drops-baby-juice-1143', { ...observed,
    brand: 'BabyJuice Drops', brandFa: 'بیبی جویس', labelCompany: 'EuRho Vital', form: 'قطره', volumeMl: 30 }),
  supplement(grow+'syrup-liqo-zinc-20627', { ...observed,
    brand: 'Liqo Zinc', brandFa: 'لیکو زینک', labelCompany: 'ابیان فارمد', form: 'شربت', volumeMl: 250 }),
  supplement(grow+'drops-pedia-best-multi-vitamin-17555', {
    brand: 'Pedia Best Multi Vitamin', brandFa: 'مولتی ویتامین پدیابست', labelCompany: 'Pedia Best', form: 'قطره', volumeMl: 30,
    reviewNote: 'این مدخل قطرهٔ ۳۰ میلی‌لیتری داروکده است، نه بستهٔ مایع بزرگ روی قفسه.' }),
  supplement(grow+'syrup-sanostol-multi-vitamin-with-iron-plus-6311', { ...observed,
    brand: 'Sanostol with Iron Plus', brandFa: 'سانستول پلاس آهن', labelCompany: 'Sanostol', form: 'شربت', volumeMl: 155 }),
  supplement('supplement-kids-appetizer-suplements-961/syrup-pedia-best-appetite-18584', { ...observed,
    brand: 'Pedia Best Appetite', brandFa: 'پدیابست اپتایت', labelCompany: 'Pedia Best', form: 'شربت' }),
  supplement('supplement-kids-digestive-system-suplement-959/syrup-gripe-mixture-22703', {
    brand: 'Nurse Harvey’s Gripe Mixture', brandFa: 'گریپ میکسچر نرس هارویز', labelCompany: 'Nurse Harvey’s',
    form: 'شربت', volumeMl: 145 }),
  supplement(pediatricIron+'drops-liposofer-fort-18720', { ...observed, brand: 'Liposofer Fort', brandFa: 'لیپوزوفر فورت',
    labelCompany: 'بنیان سلامت کسری', form: 'قطره', volumeMl: 30, ingredient: 'آهن لیپوزومال',
    strength: '14 mg/mL', variant: 'تافی', packagePhotoUrl: 'https://statics.darukade.com/Images/Products/1717561872020259611.jpg' }),
  supplement(pediatricIron+'drops-liposofer-13962', { ...observed, brand: 'Liposofer', brandFa: 'لیپوزوفر',
    labelCompany: 'بنیان سلامت کسری', form: 'قطره', volumeMl: 30, ingredient: 'آهن لیپوزومال' }),
];

const fefolVariants = [
  ['chocolate', 'شکلات'], ['unflavoured', 'بدون طعم'], ['cotton-candy', 'پشمک'],
  ['strawberry', 'توت‌فرنگی'], ['ice-cream', 'بستنی'], ['orange', 'پرتقال'],
] as const;

const ownedPhotos = [
  photo('ferro-fort-children-30','مکمل', { brand: 'Children Ferro Fort', brandFa: 'فروفورت کودکان',
    labelCompany: 'داروسازی دکتر عبیدی', form: 'قطره خوراکی', ingredient: 'آهن لیپوزومال', strength: '15 mg/mL',
    volumeMl: 30, variant: 'توت‌فرنگی' }),
  photo('pedia-best-iron-forte-hazelnut-30','مکمل', { brand: 'Pedia Best Iron Forte', brandFa: 'آیرون فورت پدیابست',
    labelCompany: 'Pedia Best', form: 'قطره خوراکی', volumeMl: 30, variant: 'Nutella Flavor',
    ingredient: 'آهن لیپوزومال (پیروفسفات)', strength: '15 mg/mL',
    reviewNote: 'غلظت از تصویر جدول ترکیبات همین بستهٔ ۳۰ میلی‌لیتری نوتلا خوانده شد: https://mosbatesabz.com/wp-content/uploads/2026/05/Pedia-Best-Iron-Forte-Drop30.webp . تولیدکننده روی جعبه: الحاوی؛ دارندهٔ پروانهٔ درج‌شده: کیان سلامت پایدار. GTIN چاپی هنوز تأیید نشده است.' }),
  photo('pedia-best-iron-shelf-30','مکمل', { brand: 'Pedia Best Iron', brandFa: 'آهن پدیابست',
    labelCompany: 'Pedia Best', form: 'قطره خوراکی', volumeMl: 30, variant: 'بستهٔ بدون عنوان Forte' }),
  photo('irovit-lipo-forte-30','مکمل', { brand: 'IroVit Lipo Forte', brandFa: 'آیروویت لیپو فورت', labelCompany: 'Vitane',
    form: 'قطره خوراکی', ingredient: 'آهن لیپوزومال', strength: '15 mg/mL', volumeMl: 30 }),
  photo('ferrokids-drops-30','مکمل', { brand: 'FerroKids Drops', brandFa: 'فروکیدز', labelCompany: 'EuRho Vital',
    form: 'قطره خوراکی', ingredient: 'آهن پیروفسفات', volumeMl: 30 }),
  photo('sunactin-30','مکمل', { brand: 'SunActin', brandFa: 'سان اکتین', labelCompany: 'ایده دارو طب',
    form: 'قطره خوراکی', ingredient: 'آهن', volumeMl: 30 }),
  photo('lipiferr-red','مکمل', { brand: 'Lipiferr', brandFa: 'لیپیفر', form: 'قطره خوراکی', ingredient: 'آهن نانولیپوزومال',
    reviewNote: 'بستهٔ قرمز عکس؛ گونهٔ فورت یا غلظت از این تصویر استنباط نشد.' }),
  photo('tussian-children-goldaru','دارو', { brand: 'Children’s Tussian', brandFa: 'توسیان کودکان', labelCompany: 'گل‌دارو',
    form: 'شربت گیاهی', reviewNote: 'حجم روی نمای خوانای بسته دیده نشد.' }),
  photo('selco-25-140','دارو', { brand: 'Selco', brandFa: 'سلکو', ...sel, strength: '2.5%', volumeMl: 140 }),
  photo('parakid-100-15','دارو', { brand: 'ParaKid', brandFa: 'پاراکید', labelCompany: 'داروسازی الحاوی', ingredient: 'Acetaminophen', form: 'قطره خوراکی سوسپانسیون',
    strength: '100 mg/mL', volumeMl: 15, reviewNote: 'سازنده و تصویر همان قطره در فهرست رسمی الحاوی: https://www.alhavipharma.com/kids/ . بارکد چاپی تأیید نشده است.' }),
  photo('nolpaza-40','دارو', { brand: 'Nolpaza', brandFa: 'نولپازا', ingredient: 'Pantoprazole',
    form: 'قرص روکش‌روده‌ای', strength: '40 mg', variant: '۲۸ قرص' }),
  photo('erythromycin-topical-2-60','دارو', { brand: 'Erythromycin Topical Solution', brandFa: 'اریترومایسین محلول موضعی',
    ingredient: 'Erythromycin', form: 'محلول موضعی', strength: '2%', volumeMl: 60 }),
  photo('erythromycin-topical-4-60','دارو', { brand: 'Erythromycin Topical Solution', brandFa: 'اریترومایسین محلول موضعی',
    ingredient: 'Erythromycin', form: 'محلول موضعی', strength: '4%', volumeMl: 60 }),
  photo('minoxidil-topical-2-60','دارو', { brand: 'Minoxidil Topical Solution', brandFa: 'ماینوکسیدیل محلول موضعی',
    ingredient: 'Minoxidil', form: 'محلول موضعی', strength: '2%', volumeMl: 60 }),
  photo('dalazan-1-60','دارو', { brand: 'Dalazan', brandFa: 'دالازان', labelCompany: 'بهوزان',
    ingredient: 'Clindamycin', form: 'محلول موضعی', strength: '1%', volumeMl: 60,
    reviewNote: '۱٪ طبق عکس بسته. عنوان مدخل دارویاب ۱ mg/mL است؛ به این مدخل متصل نشد.' }),
  photo('feroglobin-plus-liquid','مکمل', { brand: 'Feroglobin Plus Liquid', brandFa: 'فروگلوبین پلاس لیکوئید',
    labelCompany: 'Vitabiotics', form: 'مایع خوراکی',
    reviewNote: 'بستهٔ پلاس با فروگلوبین ب۱۲ مجاور یکی نیست؛ حجم از خود بستهٔ پلاس خوانده نشد.' }),
  ...fefolVariants.map(([id,variant]) => photo('fefol-kids-'+id,'مکمل', {
    brand: 'Fefol Kids Liposomal Iron', brandFa: 'ففول کیدز آهن لیپوزومال', form: 'مایع خوراکی',
    ingredient: 'آهن لیپوزومال', variant,
  })),
];

const z = { labelCompany: 'های هلث', form: 'قطره', volumeMl: 30 };
const dy = { labelCompany: 'دایونیکس فارما', form: 'قطره', volumeMl: 30 };
const km = { labelCompany: 'کیمیا کالای رازی' };
const kidsCough = 'supplement-kids-anti-cough-suplement-964/';
const kidsDigestive = 'supplement-kids-digestive-system-suplement-959/';
const secondDarukade = [
  supplement(pediatricIron+'drops-irofix-drops-14270', { ...observed, ...dy, brand: 'Irofix', brandFa: 'آیروفیکس' }),
  supplement(pediatricIron+'powder-feramax-12939', { brand: 'FeraMAX', brandFa: 'فرامکس', form: 'پودر', labelCompany: 'بیوساینت' }),
  supplement(pediatricIron+'syrup-kinder-ferromin-7680', { brand: 'Kinder Ferromin', brandFa: 'کیندر فرومین',
    form: 'شربت', volumeMl: 200, labelCompany: 'فیشر کیندر' }),
  supplement(pediatricIron+'drops-ferosis-drops-12606', { brand: 'Ferosis', brandFa: 'فروسیس', form: 'قطره', labelCompany: 'VivaKids' }),
  supplement(pediatricIron+'drops-lipiferr-forte-20327', { ...km, brand: 'Lipiferr Forte', brandFa: 'لیپیفر فورت', form: 'قطره', volumeMl: 30 }),
  supplement(pediatricIron+'suspension-lipiferr-oral-suspension-21247', { ...km, brand: 'Lipiferr Oral Suspension',
    brandFa: 'سوسپانسیون لیپیفر', form: 'سوسپانسیون خوراکی', volumeMl: 120 }),
  supplement(pediatricIron+'drops-felip-fort-iron-drops-24348', { ...z, brand: 'Felip Fort', brandFa: 'فلیپ فورت' }),
  supplement(pediatricIron+'drops-felip-iron-drops-22523', { ...z, brand: 'Felip', brandFa: 'فلیپ' }),
  supplement(pediatricIron+'drops-sun-actin-forte-16864', { labelCompany: 'ایده دارو طب', form: 'قطره',
    volumeMl: 30, brand: 'SunActin Forte', brandFa: 'سان اکتین فورت' }),
  supplement(pediatricIron+'drops-irofix-forte-23464', { ...dy, brand: 'Irofix Forte', brandFa: 'آیروفیکس فورت' }),
  supplement(pediatricIron+'drops-liposofer-multi-27839', { brand: 'Liposofer Multi', brandFa: 'لیپوزوفر مولتی',
    form: 'قطره', volumeMl: 30, labelCompany: 'بنیان سلامت کسری' }),
  supplement(pediatricIron+'syrup-hemosom-plus-28073', { brand: 'Hemosom Plus', brandFa: 'هموزوم پلاس',
    form: 'شربت', volumeMl: 150, labelCompany: 'وندا فارمد' }),
  supplement(grow+'drops-vitane-drops-1176', { brand: 'Vitane Drops', brandFa: 'قطره ویتان',
    form: 'قطره', volumeMl: 30, labelCompany: 'Vitane' }),
  supplement('supplement-kids-memory-and-concentration-suplements-963/chewable-tablet-fokusplus-kids-26616',
    { brand: 'FokusPlus Kids', brandFa: 'فوکوس پلاس کیدز', form: 'قرص جویدنی', labelCompany: 'EuRho Vital', variant: '۶۰ عدد' }),
  supplement('supplement-bone-strengthening-and-growth-1158/syrup-calci-sure-200-ml-1170',
    { brand: 'Calci Sure', brandFa: 'کلسی شور', form: 'شربت', volumeMl: 200, labelCompany: 'Vitane' }),
  supplement('supplement-bone-strengthening-and-growth-1158/syrup-argi-plus-23775',
    { ...observed, brand: 'ArgiPlus', brandFa: 'آرژی پلاس', form: 'شربت', volumeMl: 200, labelCompany: 'EuRho Vital' }),
  supplement(kidsCough+'syrup-coughstop-10214', { ...observed, brand: 'Coughstop', brandFa: 'کاف استاپ',
    form: 'شربت', volumeMl: 60, labelCompany: 'باریج اسانس' }),
  supplement(kidsCough+'syrup-pedia-best-cough-28707', { ...observed, brand: 'Pedia Best Cough', brandFa: 'پدیابست کاف',
    form: 'شربت', volumeMl: 150, labelCompany: 'Pedia Best' }),
  supplement(kidsCough+'syrup-culic-pediatric-16780', { ...observed, brand: 'Culic Pediatric', brandFa: 'کالیک اطفال',
    form: 'شربت', labelCompany: 'نوتک فار' }),
  supplement(kidsCough+'syrup-broncold-kids-34027', { brand: 'Broncold Kids', brandFa: 'برون کلد کیدز',
    form: 'شربت', volumeMl: 200, labelCompany: 'HealthAid' }),
  supplement(kidsCough+'syrup-ivy-kids-cough-syrup-15417', { brand: 'Ivy Kids Cough Syrup', brandFa: 'شربت سرفه کودکان ایوی',
    form: 'شربت', labelCompany: 'سینا پیشگام دارو' }),
  supplement(kidsDigestive+'syrup-sega-nose-10165', { ...observed, brand: 'Sega Nose', brandFa: 'سگا نوز',
    form: 'شربت', volumeMl: 200, labelCompany: 'سلامت گستر آرتیمان' }),
  supplement(kidsDigestive+'drops-milkazyme-25587', { ...observed, brand: 'Milkazyme', brandFa: 'میلکازیم',
    form: 'قطره', volumeMl: 15, labelCompany: 'فرابیوتیک' }),
  supplement(kidsDigestive+'suspension-colife-18772', { ...observed, brand: 'Colife', brandFa: 'کولیف',
    form: 'سوسپانسیون خوراکی', volumeMl: 30, labelCompany: 'بنیان سلامت کسری' }),
  supplement(kidsDigestive+'syrup-gripe-water-6689', { ...observed, brand: 'Dineh Gripe Water', brandFa: 'گرایپ واتر دینه',
    form: 'شربت', labelCompany: 'دینه' }),
  supplement(kidsDigestive+'drops-pediabest-colic-mint-32413', { brand: 'Pedia Best Colic Mint', brandFa: 'کولیک پدیابست نعنا',
    form: 'قطره', volumeMl: 30, labelCompany: 'Pedia Best', variant: 'نعنا' }),
  supplement(kidsDigestive+'drops-neo-neaster-23640', { ...observed, brand: 'Neo Neaster', brandFa: 'نئوناستر',
    form: 'قطره', volumeMl: 15, labelCompany: 'ارس', ingredient: 'Mannitol', strength: '300 mg/mL' }),
  supplement(kidsDigestive+'syrup-gripe-mixture-24121', { ...observed, brand: 'Minoo Gripe Mixture', brandFa: 'مینو گرایپ میکسچر',
    form: 'شربت', volumeMl: 120, labelCompany: 'مینو' }),
  supplement(kidsDigestive+'drops-pepazym-lactase-oral-drops-33801', { brand: 'Pepazym Lactase', brandFa: 'پپازیم لاکتاز',
    form: 'قطره خوراکی', volumeMl: 15, labelCompany: 'آویوال' }),
  supplement('supplement-bone-strengthening-and-growth-1158/syrup-osteo-wellchild-syrup-32125',
    { ...observed, brand: 'Osteo WellChild', brandFa: 'استئو ول چایلد', form: 'شربت', volumeMl: 200, labelCompany: 'Vitalogic' }),
];

const secondDarooyab = [
  drug('9188207561213361','PARAKID-120-mg-5-ml-120-ml-Suspension', { brand: 'ParaKid', brandFa: 'پاراکید', labelCompany: 'داروسازی الحاوی',
    ingredient: 'Acetaminophen', form: 'سوسپانسیون خوراکی', strength: '120 mg/5 mL', volumeMl: 120, reviewNote: 'سوسپانسیون پاراکید در فهرست رسمی الحاوی از قطره جداست: https://www.alhavipharma.com/parakid100/ . بارکد چاپی تأیید نشده است.' }),
  drug('1228144417','Nolpaza-20-MG-EN-TAB', { brand: 'Nolpaza', brandFa: 'نولپازا', ingredient: 'Pantoprazole',
    form: 'قرص روکش‌روده‌ای', strength: '20 mg' }),
  drug('1228038228','MINOXIDIL-SEPIDAJ-5-60ML-TOP-SOL', { brand: 'Minoxidil Sepidaj', brandFa: 'ماینوکسیدیل سپیداج',
    ingredient: 'Minoxidil', form: 'محلول موضعی', strength: '5%', volumeMl: 60, labelCompany: 'سپیداج' }),
  drug('4281102005365516','HALOPERIDOL-SOBHAN-2MG-ML-15ML-ORAL-DROP', { ...observed, brand: 'Haloperidol Sobhan',
    brandFa: 'هالوپریدول سبحان', ingredient: 'Haloperidol', form: 'قطره خوراکی', strength: '2 mg/mL',
    volumeMl: 15, labelCompany: 'سبحان دارو' }),
  drug('6388734362426134','DALAZAN-2-40-gr-VAGINAL-CREAM', { brand: 'Dalazan', brandFa: 'دالازان',
    ingredient: 'Clindamycin', form: 'کرم واژینال', strength: '2%', variant: '۴۰ گرم' }),
  drug('6765548648687285','DALAZAN-1-15-gr-Topical-Gel', { brand: 'Dalazan', brandFa: 'دالازان',
    ingredient: 'Clindamycin', form: 'ژل موضعی', strength: '1%', variant: '۱۵ گرم' }),
  drug('3593574015379391','PLAMIDGUT-4-mg-ml-15-ml-Drop', { ...observed, brand: 'PlamidGut', brandFa: 'پلامیدگات',
    ingredient: 'Metoclopramide', form: 'قطره خوراکی', strength: '4 mg/mL', volumeMl: 15, labelCompany: 'خوارزمی' }),
];

const secondPhotos = [
  photo('onelyte-original-500','مکمل', { brand: 'OneLyte Original', brandFa: 'وان‌لایت اورجینال',
    form: 'محلول خوراکی الکترولیت', volumeMl: 500 }),
  photo('renorm-vaginal-gel','بهداشتی', { brand: 'Renorm', brandFa: 'رنورم', form: 'ژل واژینال', variant: 'تیوب ۴۲ گرمی، ۷ اپلیکاتور' }),
  photo('tetratopic-3','دارو', { brand: 'Tetratopic', brandFa: 'تتراتاپیک', labelCompany: 'سبحان دارو',
    ingredient: 'Tetracycline', form: 'فرآورده موضعی', strength: '3%' }),
  photo('lidocaine-spray-10','دارو', { brand: 'Lidocaine', brandFa: 'لیدوکائین', ingredient: 'Lidocaine',
    form: 'محلول برای اسپری', strength: '10%' }),
  photo('permethrin-topical-1-60','دارو', { brand: 'Permethrin', brandFa: 'پرمترین', ingredient: 'Permethrin',
    form: 'فرآورده موضعی', strength: '1%', volumeMl: 60 }),
  photo('nylice-topical','بهداشتی', { brand: 'Nylice', brandFa: 'نای‌لایس', form: 'فرآورده موضعی ضدشپش' }),
  photo('picovi-drops','دارو', { brand: 'Picovi', brandFa: 'پیکووی', form: 'قطره خوراکی', ingredient: 'Sodium picosulfate' }),
  photo('urtica-zarband','دارو', { brand: 'Urtica', brandFa: 'عصاره اورتیکا', form: 'محلول خوراکی گیاهی', labelCompany: 'زردبند' }),
  photo('pelargin-adult','مکمل', { brand: 'Pelargin Adult', brandFa: 'پلارژین بزرگسال', form: 'شربت' }),
  photo('bron-cold-shelf','مکمل', { brand: 'Broncold', brandFa: 'برون کلد', labelCompany: 'HealthAid', form: 'شربت',
    reviewNote: 'نمای عکس عبارت Kids ندارد؛ با مدخل جداگانهٔ کیدز ادغام نشد.' }),
  photo('thymex-plus','مکمل', { brand: 'Thymex Plus', brandFa: 'تیمکس پلاس', form: 'شربت' }),
  photo('prospan-shelf','مکمل', { brand: 'Prospan', brandFa: 'پروسان', form: 'شربت' }),
  photo('d3fort-12000-15','مکمل', { brand: 'D3Fort High Strength', brandFa: 'دی۳ فورت', labelCompany: 'BSK',
    form: 'قطره خوراکی', ingredient: 'Cholecalciferol', strength: '12,000 IU/mL', volumeMl: 15 }),
  photo('feriron-drops','مکمل', { brand: 'Feriron', brandFa: 'فریرون', form: 'قطره خوراکی', ingredient: 'آهن' }),
  photo('vivakids-multivitamin-drops','مکمل', { brand: 'VivaKids Multivitamin Drops', brandFa: 'مولتی ویتامین ویواکیدز',
    form: 'قطره خوراکی', volumeMl: 30 }),
  photo('eurho-ad-drops','مکمل', { brand: 'EuRho Vital A+D Drops', brandFa: 'قطره آ+د یوروویتال', form: 'قطره خوراکی', volumeMl: 30 }),
  photo('pedia-best-multivitamin-liquid','مکمل', { brand: 'Pedia Best Multi Vitamin', brandFa: 'مولتی ویتامین مایع پدیابست',
    form: 'مایع خوراکی', volumeMl: 150, reviewNote: 'بستهٔ مایع قفسه با قطرهٔ ۳۰ میلی‌لیتری فرق دارد.' }),
  photo('pedia-best-sleep','مکمل', { brand: 'Pedia Best Sleep', brandFa: 'پدیابست اسلیپ', form: 'مایع خوراکی', volumeMl: 150 }),
  photo('pedia-best-zinc-plus-multi','مکمل', { brand: 'Pedia Best Zinc Plus Multi', brandFa: 'پدیابست زینک پلاس مولتی',
    form: 'مایع خوراکی', volumeMl: 150 }),
  photo('citra-bone-30-tablets','مکمل', { brand: 'Citra Bone', brandFa: 'سیترا بون', form: 'قرص روکش‌دار', variant: '۳۰ عدد' }),
  photo('calcimer-d3-k2','مکمل', { brand: 'Calcimer + D3 + K2', brandFa: 'کلسیمر دی۳ و کا۲', form: 'فرآورده خوراکی',
    variant: 'بسته با نشان 1000 mg' }),
  photo('prime-ls','بهداشتی', { brand: 'Prime LS Choked Lice', brandFa: 'سرم ضدشپش پرایم LS', form: 'سرم موضعی', labelCompany: 'Prime' }),
  photo('neo-plus-contact-lens-solution','بهداشتی', { brand: 'Neo Plus Multi-Purpose', brandFa: 'محلول چندمنظوره لنز نئو پلاس',
    form: 'محلول لنز تماسی', volumeMl: 360 }),
  photo('zinc-oxide-25','دارو', { brand: 'Zinc Oxide', brandFa: 'زینک اکسید', form: 'پماد موضعی', strength: '25%' }),
  photo('venustat-120-shelf','دارو', { brand: 'Venustat 120', brandFa: 'ونوستات ۱۲۰', ingredient: 'Orlistat',
    form: 'کپسول', variant: '۲۱ کپسول؛ نشان ۱۲۰ روی بسته' }),
  photo('dentol-shelf','بهداشتی', { brand: 'Dentol', brandFa: 'دنتول', form: 'فرآورده موضعی دهان و دندان' }),
  photo('bili-stop-15','دارو', { brand: 'Bili-Stop', brandFa: 'بیلی‌استاپ', ingredient: 'Mannitol',
    form: 'فرآورده خوراکی مایع', strength: '300 mg/mL', volumeMl: 15 }),
  photo('adzofer','مکمل', { brand: 'Adzofer', brandFa: 'آدزوفر', labelCompany: 'BSK',
    form: 'قطره خوراکی', ingredient: 'آهن لیپوزومال، ویتامین A، ویتامین D و زینک' }),
  photo('klevikids','مکمل', { brand: 'Klevikids', brandFa: 'کلوی‌کیدز', labelCompany: 'BSK',
    form: 'قطره خوراکی', ingredient: 'DHA به‌همراه ویتامین A و D' }),
  photo('melatonight-drops','مکمل', { brand: 'Melatonight', brandFa: 'ملاتونایت', labelCompany: 'Vitaviva', form: 'قطره' }),
  photo('bd-vitamin-e-30','مکمل', { brand: 'B&D Vitamin E', brandFa: 'ویتامین E بی‌انددی',
    labelCompany: 'B&D', form: 'قطره خوراکی', ingredient: 'ویتامین E', volumeMl: 30 }),
  photo('amoxicillin-125-shelf-100','دارو', { brand: 'Amoxicillin 125', brandFa: 'آموکسی‌سیلین ۱۲۵',
    ingredient: 'Amoxicillin', form: 'پودر برای سوسپانسیون خوراکی', volumeMl: 100,
    reviewNote: 'عدد ۱۲۵ روی نما خواناست؛ واحد کامل قدرت یا شرکت از همین نما ثبت نشد.' }),
];

type Enrichment = { source: 'darukade' | 'darooyab'; sourceUrl: string; volumeMl?: number; variant?: string; reviewNote?: string };
const withDarukade = (path: string, extra?: Omit<Enrichment, 'source' | 'sourceUrl'>): Enrichment => ({
  source: 'darukade', sourceUrl: `https://darukade.com/products/${path}`, ...extra,
});
const withDarooyab = (path: string, extra?: Omit<Enrichment, 'source' | 'sourceUrl'>): Enrichment => ({
  source: 'darooyab', sourceUrl: `https://www.darooyab.ir/${path}`, ...extra,
});

/** Keep stable IDs when a second source confirms the same visible presentation. */
const CORROBORATED_PHOTOS: Readonly<Record<string, Enrichment>> = {
  'ferro-fort-children-30': withDarukade(pediatricIron+'drops-ferro-fort-children-24230'),
  'pedia-best-iron-shelf-30': withDarukade(pediatricIron+'drops-pedia-best-iron-17787', { variant: 'توت‌فرنگی؛ بدون عنوان Forte' }),
  'irovit-lipo-forte-30': withDarukade(pediatricIron+'drops-irovit-drop-1174'),
  'ferrokids-drops-30': withDarukade(pediatricIron+'drops-ferrokids-6554'),
  'sunactin-30': withDarukade(pediatricIron+'drops-sun-actin-oral-drop-14487'),
  'lipiferr-red': withDarukade(pediatricIron+'drops-lipiferr-16861', { volumeMl: 30 }),
  'feroglobin-plus-liquid': withDarukade(pediatricIron+'syrup-feroglobin-plus-syrup-17190', {
    volumeMl: 200, reviewNote: '۲۰۰ میلی‌لیتر طبق داروکده؛ مدخل پلاس با فروگلوبین ب۱۲ جداست.',
  }),
  'tussian-children-goldaru': withDarukade(kidsCough+'syrup-tussian-child-cough-syrup-6679', {
    volumeMl: 60, reviewNote: '۶۰ میلی‌لیتر طبق داروکده؛ حجم در نمای عکس خوانا نبود.',
  }),
  'parakid-100-15': withDarooyab('B-1228219870/Parakid-100-mg-ml-Drop'),
  'nolpaza-40': withDarooyab('B-1228144424/Nolpaza-40-MG-EN-TAB'),
  'minoxidil-topical-2-60': withDarooyab('B-1228081040/MINOXIDIL-SEPIDAJ-2-60ML-TOP-SOL'),
};

const metfortex = { brand: 'Metfortex', brandFa: 'متفورتکس', ingredient: 'Metformin', form: 'قرص' };
const allokim = { brand: 'Allokim', brandFa: 'آلوکیم', ingredient: 'Allopurinol', form: 'قرص', labelCompany: 'حکیم' };
const migratex = { brand: 'Migratex', brandFa: 'میگراتکس', ingredient: 'Sumatriptan', form: 'قرص', labelCompany: 'زهراوی' };
const thyrox = { brand: 'L-Thyrox', brandFa: 'ال‌تیروکس', ingredient: 'Levothyroxine sodium', form: 'قرص', labelCompany: 'HEXAL' };
const darooyabCategorySeeds = [
  drug('1228034497','METFORTEX-500MG-TAB', { ...metfortex, strength: '500 mg' }),
  drug('1228143236','METFORTEX-1000MG-TAB', { ...metfortex, strength: '1000 mg' }),
  drug('1228051333','ALLOKIM-100MG-TAB', { ...allokim, strength: '100 mg' }),
  drug('1228122026','ALLOKIM-300MG-TAB', { ...allokim, strength: '300 mg' }),
  drug('7345085310653779','MIGRATEX-100MG-TAB', { ...migratex, strength: '100 mg' }),
  drug('8375645985789899','MIGRATEX-50MG-TAB', { ...migratex, strength: '50 mg' }),
  drug('1228069543','SALBODIC-2MG-5ML-120ML-SYRUP', { brand:'Salbodic', brandFa:'سالبودیک', ingredient:'Salbutamol',
    form:'شربت', strength:'2 mg/5 mL', volumeMl:120, labelCompany:'کاسپین تأمین' }),
  drug('2972084018813613','ASTHALIN-100-ug-dose-200-DOSE-SPRAY', { brand:'Asthalin', brandFa:'آستالین', ingredient:'Salbutamol',
    form:'اسپری استنشاقی', strength:'100 mcg/dose', variant:'۲۰۰ دوز', labelCompany:'CIPLA' }),
  drug('1228107139','L-THYROX-Tablet-50-mcg', { ...thyrox, strength:'50 mcg' }),
  drug('1228095283','L-THYROX-Tablet-100-mcg', { ...thyrox, strength:'100 mcg' }),
  drug('1228076947','VALBIOATE-200MG-EC-TAB', { brand:'Valbioate', brandFa:'والبایوات', ingredient:'Sodium valproate',
    form:'قرص روکش‌روده‌ای', strength:'200 mg', labelCompany:'باختر بیوشیمی' }),
  drug('1228043116','VALPROATE-SODIUM-ABIDI-200MG-5ML-120ML-SYRUP', { brand:'Valproate Sodium Abidi', brandFa:'والپروات سدیم عبیدی',
    ingredient:'Sodium valproate', form:'شربت', strength:'200 mg/5 mL', volumeMl:120, labelCompany:'داروسازی دکتر عبیدی' }),
];
const care = (slug: string, fact: Fact) => supplement(slug, { ...fact, directorySection:'care' }, 'بهداشتی');
const sports = (slug: string, fact: Fact) => supplement(slug, { ...fact, directorySection:'sports' });
const device = (slug: string, fact: Fact) => supplement(slug, { ...fact, directorySection:'devices' }, 'تجهیزات پزشکی');

const darukadeCategorySeeds = [
  care('cosmetic-oily-skin-sunscreen-58/cream-oil-free-sunscreen-tinted-cream-spf30-2086', {
    brand:'Ellaro Oil Free Tinted SPF30', brandFa:'ضدآفتاب رنگی بدون چربی الارو', labelCompany:'الارو', form:'کرم', variant:'SPF 30' }),
  care('cosmetic-scar-repair-8/cream-mimosa-10-cream-1630', {
    brand:'Mimosa 10% Cream', brandFa:'کرم میموزا سی گل', labelCompany:'سی گل', form:'کرم', strength:'10%' }),
  care('cosmetic-scar-repair-8/cream-cicasome-repair-cream-3439', {
    brand:'Cicasome', brandFa:'کرم سیکازوم', labelCompany:'فیس دوکس', form:'کرم' }),
  care('cosmetic-face-anti-spot-507/cream-melalift-cream-7373', {
    brand:'Melalift', brandFa:'کرم ملالیفت', labelCompany:'درمالیفت', form:'کرم' }),
  care('cosmetic-eye-cleaners--375/shampoo-eyesol-ophthalmic-cleansing-shampoo-3339', {
    brand:'Eyesol', brandFa:'شامپو شست‌وشوی پلک و مژه آیسول', labelCompany:'آیسول', form:'شامپو' }),
  care('cosmetic-anti-hair-loss-29/shampoo-palminex-booster-shampoo-2265', {
    brand:'Palminex Booster', brandFa:'شامپو پالمینکس اویدرم', labelCompany:'اویدرم', form:'شامپو' }),
  sports('supplement-whey-protein-172/powder-whey-isolate-concentrate-hydrolyzed-34042', {
    brand:'Whey Protein Complex', brandFa:'وی پروتئین کامپلکس بایو فرمولا', labelCompany:'بایو فرمولا', form:'پودر' }),
  sports('supplement-whey-protein-172/powder-whey-protein-100-1800-g-20601', {
    brand:'Whey Protein 100%', brandFa:'وی پروتئین ۱۰۰ درصد کاله پرو', labelCompany:'کاله پرو', form:'پودر', variant:'۱۸۰۰ گرم' }),
  sports('supplement-arginine-864/tablet-l-arginine-1000-mg-90-1324', {
    brand:'L-Arginine Karen', brandFa:'ال‌آرژنین کارن', labelCompany:'کارن', form:'قرص', strength:'1000 mg', variant:'۹۰ عدد' }),
  sports('supplement-creatine-171/powder-creatine-monohydrate-10517', {
    brand:'Creatine Monohydrate PNC', brandFa:'کراتین منوهیدرات پی‌ان‌سی', labelCompany:'پی‌ان‌سی', form:'پودر' }),
  sports('supplement-l-carnitine-869/tablet-karen-l-carnitine-1000-6188', {
    brand:'Karen L-Carnitine 1000', brandFa:'ال‌کارنیتین ۱۰۰۰ کارن', labelCompany:'کارن', form:'قرص', strength:'1000 mg' }),
  sports('supplement-creatine-171/powder-doobis-creatine-monohydrate-300-g-14337', {
    brand:'Doobis Creatine Monohydrate', brandFa:'کراتین منوهیدرات دوبیس', labelCompany:'دوبیس', form:'پودر', variant:'۳۰۰ گرم' }),
  device('medical-equipment-breathing-mask-1189/facial-mask-3ply-disposable-medical-face-mask-17696', {
    brand:'Hayat 3-ply Medical Mask', brandFa:'ماسک پزشکی سه‌لایه حیات', labelCompany:'حیات', form:'ماسک' }),
  device('medical-equipment-breathing-mask-1189/facial-mask-3ply-disposable-medical-baby-face-mask-18649', {
    brand:'Hayat 3-ply Kids Mask', brandFa:'ماسک پزشکی سه‌لایه کودک حیات', labelCompany:'حیات', form:'ماسک کودک' }),
  device('medical-equipment-hot-water-bag-773/pad-hot-and-cold-relaxation-eye-pads-12298', {
    brand:'Endler Hot and Cold Eye Pad', brandFa:'پد ژله‌ای گرم و سرد چشمی اندلر', labelCompany:'اندلر', form:'پد' }),
  device('medical-equipment-blood-glucose-meter-347/blood-glucose-test-strips-caresens-n-blood-glucose-test-strips-21673', {
    brand:'CareSens N Test Strips', brandFa:'نوار تست قند خون کر‌سنس N', labelCompany:'CareSens', form:'نوار تست', publicListingNodes:["dk-2506", "dk-2567"] }),
  device('medical-equipment-diagnosis-of-pregnancy-1224/kit-pregnancy-test-11848', {
    brand:'Medicore Pregnancy Test', brandFa:'تست بارداری خودکاری مدیکور', labelCompany:'مدیکور', form:'کیت تست' }),
  device('medical-equipment-blood-pressure-meter-482/blood-pressure-monitor-bp-ag1-20-blood-pressure-kit-7383', {
    brand:'Microlife BP AG1 20', brandFa:'فشارسنج عقربه‌ای BP AG1 20 میکرولایف', labelCompany:'میکرولایف', form:'فشارسنج عقربه‌ای' }),
  device('medical-equipment-insulin-protector-757/insulin-protector-case-large-size-frio-insulin-travel-wallet-7550', {
    brand:'Frio Insulin Travel Wallet', brandFa:'کیف خنک نگهدارندهٔ انسولین فریو', labelCompany:'فریو', form:'کیف', variant:'سایز بزرگ' }),
];

// Exact retailer filter links checked without creating another product record.
const RETAILER_FORM_LISTING_NODES: Readonly<Record<string, readonly string[]>> = {
  'library-darukade-1222': ["dk-2011"],
  'library-darukade-1324': ["dk-2917"],
  'library-darukade-19234': ["dk-2387"],
  'library-darukade-2247': ["dk-2240"],
  'library-darukade-6188': ["dk-2767", "dk-2920"],
  'library-darukade-7508': ["dk-2009", "dk-2055", "dk-2057"],
};

// Photos are linked at the original host. These observations do not verify regulatory status or stock.
const GTIN_PHOTO_VERIFIED_LABELS = [
  supplement("supplement-vitamin-d-1032/tablet-bonferol-vitamin-d3-17251", {"brand": "Bonferol Vitamin D3", "brandFa": "ویتامین د۳ بن‌فرول درسا دارو", "labelCompany": "درسا دارو", "form": "قرص", "strength": "2000 IU", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/942517251202161411.jpg", "gtinOnLabel": "06260646701097", "packCount": 60, "ingredient": "Cholecalciferol", "directorySection": "nutrition", "alsoObservedInPhoto": true}),
  supplement("supplement-vitamin-d-1032/softgel-nextyle-vitamin-d3-1000-iu-24708", {"brand": "Nextyle Vitamin D3", "brandFa": "ویتامین د۳ نکستایل", "labelCompany": "نکسوس (دارندهٔ پروانه روی برچسب)", "form": "سافت‌ژل", "strength": "1000 IU", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/16132424708202671311.jpg", "gtinOnLabel": "06267429500250", "packCount": 60, "ingredient": "Cholecalciferol", "directorySection": "nutrition", "alsoObservedInPhoto": true}),
  supplement("supplement-vitamin-d-1032/tablet-vitamin-d3-1000-iu-100-18241", {"brand": "Jalinous Vitamin D3", "brandFa": "ویتامین د۳ جالینوس", "labelCompany": "داروسازی جالینوس", "form": "قرص خط‌دار", "strength": "1000 IU", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/14182418241202081721.jpg", "gtinOnLabel": "06260164701098", "packCount": 100, "ingredient": "Cholecalciferol", "directorySection": "nutrition", "alsoObservedInPhoto": true}),
  supplement("supplement-vitamin-d-1032/tablet-bronson-vitamin-d3-2000-iu-21981", {"brand": "Bronson Vitamin D3", "brandFa": "ویتامین د۳ برونسون", "labelCompany": "کارن (سازنده)؛ گیتی سلامت آریا (دارندهٔ پروانه)", "form": "قرص", "strength": "2000 IU", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/11743219812021112221.jpg", "gtinOnLabel": "06261929802418", "packCount": 60, "ingredient": "Cholecalciferol", "directorySection": "nutrition", "alsoObservedInPhoto": true}),
  supplement("supplement-selenium-1023/tablet-sele-norm-plus-34028", {"brand": "Norm Life Sele Norm Plus", "brandFa": "سلنورم پلاس نورم‌لایف", "labelCompany": "داروسازی آریا (محل ساخت)؛ وانا دارو گستر (دارندهٔ پروانه)", "form": "قرص", "directorySection": "nutrition", "alsoObservedInPhoto": true, "ingredient": "Selenium + Zinc + Vitamins A, E and C", "strength": "سلنیوم 200 mcg + روی 4 mg؛ به‌همراه ویتامین‌های A، E و C", "packCount": 60, "gtinOnLabel": "06262121917726", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/14174334028202662211.jpg"}),
  supplement("supplement-magnesium-1024/sachet-apovital-magnesium-400-mg-23815", {"brand": "Apovital Magnesium 400", "brandFa": "منیزیم ۴۰۰ آپوویتال", "labelCompany": "سمر طب درمان (دارندهٔ پروانه روی برچسب)", "form": "ساشه دایرکت", "directorySection": "nutrition", "alsoObservedInPhoto": true, "ingredient": "Magnesium + Vitamin B6 + Folic Acid + Vitamin B12", "strength": "منیزیم 400 mg در هر ساشه", "packCount": 30, "gtinOnLabel": "06264152606426", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/164211238152026113011.jpg", "variant": "پرتقالی"}),
  supplement("supplement-calcium-1020/tablet-caltrex-calcium-d-1273", {"brand": "HealthBurst CalTrex Calcium + D3", "brandFa": "کلترکس کلسیم و ویتامین د۳ هلث‌برست", "labelCompany": "روزدارو (تولید و بسته‌بندی)؛ پوراطب گستر ایرانیان (دارندهٔ پروانه)", "form": "قرص", "directorySection": "nutrition", "alsoObservedInPhoto": true, "ingredient": "Calcium (as calcium carbonate) + Cholecalciferol", "strength": "کلسیم 500 mg + ویتامین د۳ 200 IU", "packCount": 100, "gtinOnLabel": "06263868532319", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/85821273202451111.jpg"}),
  supplement("supplement-vitamin-d-1032/syrup-vitamin-d3-liposome-26484", {"brand": "Vanda D3 Liposome", "brandFa": "دی لیپوزومال وندا فارمد", "labelCompany": "فناوران وندا فارمد (سازنده و دارندهٔ پروانه)", "form": "شربت خوراکی", "strength": "1000 IU/5 mL", "ingredient": "Cholecalciferol", "volumeMl": 150, "variant": "پرتقالی", "directorySection": "nutrition", "gtinOnLabel": "06260119100020", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/16315926484202511811.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-magnesium-1024/capsule-magnishot-27191", {"brand": "Magnishot", "brandFa": "مگنی‌شات", "labelCompany": "گسترش میلاد فارمد (نام شرکت روی بسته)", "form": "کپسول", "strength": "منیزیم 150 mg + ویتامین‌های B1 99 mg، B6 20 mg، D3 400 IU و K2 50 mcg در هر کپسول", "ingredient": "Magnesium (as magnesium hydroxide) + Vitamins B1, B6, D3 and K2", "packCount": 30, "directorySection": "nutrition", "gtinOnLabel": "06264487500260", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1141552719120256311.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-dry-skin-sunscreen-3/cream-anti-spot-sunscreen-for-normal-to-dry-skin-spf50-12776", {"brand": "La Farrerr Anti Spot Sunscreen", "brandFa": "کرم ضدآفتاب ضدلک لافارر", "labelCompany": "لابراتوارهای بین‌المللی و تحقیقاتی دکتر کامکار (سازنده)", "form": "کرم", "strength": "SPF 50+ / PA+++", "volumeMl": 40, "variant": "بی‌رنگ، پوست معمولی تا خشک", "directorySection": "care", "gtinOnLabel": "06260238601668", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/17222127762026112111.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-toothbrush-743/toothbrush-iso-4-interdental-brush-13-mm-14430", {"brand": "Trisa Interdental Brush ISO 4", "brandFa": "برس بین‌دندانی تریزا ایزو ۴", "labelCompany": "تریزا (سازندهٔ سوئیسی)؛ به‌آرا پردیس پاپون (واردکنندهٔ درج‌شده)", "form": "برس بین‌دندانی", "variant": "صورتی؛ منعطف؛ ISO 4 / 1.3 mm", "packCount": 3, "directorySection": "care", "gtinOnLabel": "07610196002738", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1441561443020192411.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-the-glass-child-877/baby-bottle-nipple-one-hole-classic-plus-newborn-flow-teats-8853", {"brand": "Philips Avent Classic+ SCF631/27", "brandFa": "سرشیشه فیلیپس اونت کلاسیک پلاس جریان نوزادی", "labelCompany": "Philips Avent (برند روی بسته؛ ساخت انگلستان)", "form": "سرشیشه", "variant": "SCF631/27؛ تک‌سوراخ، جریان نوزادی؛ بستهٔ ساخت انگلستان", "packCount": 2, "directorySection": "children", "gtinOnLabel": "05012909010849", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/163425885320176811.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-baby-bottle-816/baby-bottle-pyrex-milking-bottle-468-16038", {"brand": "Babyland Option+ Pyrex 468", "brandFa": "شیشه‌شیر پیرکس بی‌بی‌لند مدل ۴۶۸", "labelCompany": "کالا کودک توس (سازنده)", "form": "شیشه‌شیر", "variant": "مدل ۴۶۸ با سرشیشهٔ گرد؛ طرح بطری مطابق نمونهٔ عکس", "volumeMl": 120, "directorySection": "children", "gtinOnLabel": "06261670803511", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/162944160382025121311.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-baby-bottle-816/baby-bottle-pyrex-milking-bottle-439-18662", {"brand": "Babyland Option+ Pyrex 439", "brandFa": "شیشه‌شیر پیرکس بی‌بی‌لند مدل ۴۳۹", "labelCompany": "کالا کودک توس (سازنده)", "form": "شیشه‌شیر", "variant": "مدل ۴۳۹ با سرشیشهٔ ارتودنسی؛ طرح بطری مطابق نمونهٔ عکس", "volumeMl": 120, "directorySection": "children", "gtinOnLabel": "06261670802859", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/161314186622022111911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-calcium-1020/tablet-supracal-d-16434", {"brand": "Natures Only Supracal D", "brandFa": "سوپراکل دی نیچرز اونلی", "labelCompany": "پرارین پارس (سازنده)؛ آبا دارو طب (دارندهٔ پروانه)", "form": "قرص", "strength": "کلسیم سیترات 1000 mg (معادل کلسیم عنصری 210.76 mg) + ویتامین D3 400 IU + منیزیم عنصری 100 mg + روی عنصری 4 mg در هر قرص", "ingredient": "Calcium citrate + Cholecalciferol + Magnesium (as hydroxide) + Zinc (as sulfate)", "packCount": 30, "directorySection": "nutrition", "gtinOnLabel": "06263634900649", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/121418164342024121811.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-kids-fish-oil-and-omega-3-1159/gummy-omega-3-dha-gumee-3282", {"brand": "Mr. Tumee DHA Omega 3 Gumee", "brandFa": "پاستیل امگا ۳ دی‌اچ‌ای مستر تامی", "labelCompany": "Vitamec USA (نام شرکت روی بسته)", "form": "پاستیل جویدنی", "strength": "DHA 50 mg + EPA 10 mg در هر ۲ پاستیل", "ingredient": "Fish oil (tuna)", "packCount": 60, "variant": "طعم‌های میوه‌ای", "directorySection": "nutrition", "gtinOnLabel": "00835776000882", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/111936328220201111.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-kids-fish-oil-and-omega-3-1159/syrup-aquamarine-2-in-1-1309", {"brand": "Vitabiotics AquaMarine 2 in 1", "brandFa": "آکوامارین ۲ در ۱ ویتابیوتیکس", "labelCompany": "Vitabiotics (برند روی بسته؛ تولید فرآورده در نروژ طبق برچسب)", "form": "شربت", "strength": "EPA 1085 mg + DHA 994 mg و ویتامین D3 400 IU در هر 10 mL", "ingredient": "Omega-3 fish oil + Cod liver oil + Vitamins A, D and E", "volumeMl": 250, "variant": "لیمو و پرتقال", "directorySection": "nutrition", "gtinOnLabel": "05021265222483", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/167201309201912711.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-kids-fish-oil-and-omega-3-1159/solution-mollers-cod-liver-oil-4916", {"brand": "Möller’s Cod Liver Oil Tutti Frutti", "brandFa": "روغن کبد ماهی مولرز با طعم توتی‌فروتی", "labelCompany": "Axellus AS (نام شرکت روی بسته)؛ ساخت نروژ", "form": "مایع خوراکی", "strength": "امگا ۳ کل 1200 mg، شامل DHA 600 mg و EPA 400 mg در هر 5 mL", "ingredient": "Cod liver oil + Vitamins A, D and E", "volumeMl": 250, "variant": "توتی‌فروتی", "directorySection": "nutrition", "gtinOnLabel": "07070866011741", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/94155491620181311.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-magnesium-1024/tablet-magnesium-250-mg-110-1208", {"brand": "21st Century Magnesium 250 mg", "brandFa": "منیزیم ۲۵۰ میلی‌گرم ۲۱ سنتری", "labelCompany": "21st Century HealthCare (سازنده)", "form": "قرص", "strength": "منیزیم 250 mg + کلسیم 47 mg در هر قرص", "ingredient": "Magnesium (as magnesium oxide) + Calcium (as calcium carbonate)", "packCount": 110, "directorySection": "nutrition", "gtinOnLabel": "00740985227138", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/151071208201812011.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-hair-care-products-818/shampoo-baby-pumpy-shampoo-750-ml-20289", {"brand": "Firooz Pump Baby Shampoo", "brandFa": "شامپو بچه پمپی فیروز", "labelCompany": "گروه بهداشتی فیروز (برند روی بسته)", "form": "شامپو", "volumeMl": 750, "variant": "بطری پمپی؛ برچسب زرد", "directorySection": "children", "gtinOnLabel": "06260212700554", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/104138202892024111811.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-zink-972/tablet-zinc-plus-biotin-5000-mcg-13893", {"brand": "Magnum Vitamins Zinc Plus Biotin", "brandFa": "زینک پلاس بیوتین مگنوم", "labelCompany": "داروسازی افق تولید دارو پارس (سازنده و دارندهٔ پروانه روی برچسب)", "form": "قرص", "ingredient": "Zinc + Biotin + other vitamins and minerals", "strength": "روی 15 mg و بیوتین 5000 mcg در هر ۳ قرص، مطابق جدول بسته", "packCount": 30, "directorySection": "nutrition", "gtinOnLabel": "06269470800785", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/17313213893202353111.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-boost-baby-growth-320/syrup-kiddi-pharmaton-1127", {"brand": "Pharmaton Kiddi Syrup", "brandFa": "شربت کیدی فارماتون", "labelCompany": "Ginsana SA سوئیس (سازندهٔ درج‌شده)؛ علم فارمد گستر (نمایندهٔ درج‌شده در ایران)", "form": "شربت", "volumeMl": 200, "variant": "پرتقالی", "directorySection": "nutrition", "gtinOnLabel": "07610939002735", "reviewNote": "شناسهٔ بسته از برچسب عکس؛ مقدار ترکیبات نسخهٔ ایران از این عکس‌ها قابل‌تأیید نیست.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1639191127201861311.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-kids-immune-system-suplements-960/gummy-echinacea-plus-vitamin-c-and-zinc-1384", {"brand": "Mr. Tumee Echinacea + Vitamin C + Zinc", "brandFa": "پاستیل اکیناسه، ویتامین سی و زینک مستر تامی", "labelCompany": "Vitamec USA (شرکت سفارش‌دهنده روی بسته)؛ ساخت آمریکا", "form": "پاستیل جویدنی", "packCount": 60, "ingredient": "Echinacea purpurea extract + Ascorbic acid + Zinc (as citrate)", "strength": "عصارهٔ اکیناسه 50 mg + ویتامین C 30 mg + روی 5 mg در هر ۲ پاستیل", "directorySection": "nutrition", "gtinOnLabel": "00835776000202", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/11944138420201111.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-kids-digestive-system-suplement-959/sachet-restore-1338", {"brand": "Protexin Restore", "brandFa": "ساشه ری‌استور پروتکسین", "labelCompany": "Probiotics International Limited (Protexin) (سازنده، انگلستان)", "form": "پودر خوراکی در ساشه", "packCount": 16, "ingredient": "7 probiotic strains + Fructooligosaccharides", "strength": "۱ میلیارد CFU از ۷ سویه + 990 mg فروکتوالیگوساکارید در هر ساشهٔ ۱ گرمی", "directorySection": "nutrition", "gtinOnLabel": "05027314504951", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/122621338201783111.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-toothbrush-743/toothbrush-angle-interdental-brush-size-0-2705", {"brand": "TePe Angle Interdental Brush Size 0", "brandFa": "برس بین‌دندانی زاویه‌دار تپه سایز ۰", "labelCompany": "TePe Munhygienprodukter AB (سازنده در سوئد)", "form": "برس بین‌دندانی", "packCount": 6, "variant": "سایز ۰، صورتی", "directorySection": "care", "gtinOnLabel": "07317400011479", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1419262705202452811.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-toothbrush-743/toothbrush-angle-interdental-brush-size-1-2706", {"brand": "TePe Angle Interdental Brush Size 1", "brandFa": "برس بین‌دندانی زاویه‌دار تپه سایز ۱", "labelCompany": "TePe Munhygienprodukter AB (سازنده در سوئد)", "form": "برس بین‌دندانی", "packCount": 6, "variant": "سایز ۱، نارنجی؛ 0.45 mm طبق بسته", "directorySection": "care", "gtinOnLabel": "07317400011509", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/16593327062025111911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-toothbrush-743/toothbrush-angle-interdental-brush-size-2-2707", {"brand": "TePe Angle Interdental Brush Size 2", "brandFa": "برس بین‌دندانی زاویه‌دار تپه سایز ۲", "labelCompany": "TePe Munhygienprodukter AB (سازنده در سوئد)", "form": "برس بین‌دندانی", "packCount": 6, "variant": "سایز ۲، قرمز", "directorySection": "care", "gtinOnLabel": "07317400011530", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/82614270720246211.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-toothbrush-743/toothbrush-angle-interdental-brush-size-3-2708", {"brand": "TePe Angle Interdental Brush Size 3", "brandFa": "برس بین‌دندانی زاویه‌دار تپه سایز ۳", "labelCompany": "TePe Munhygienprodukter AB (سازنده در سوئد)", "form": "برس بین‌دندانی", "packCount": 6, "variant": "سایز ۳، آبی", "directorySection": "care", "gtinOnLabel": "07317400011561", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/82628270820246211.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-toothbrush-743/toothbrush-angle-interdental-brush-size-4-2709", {"brand": "TePe Angle Interdental Brush Size 4", "brandFa": "برس بین‌دندانی زاویه‌دار تپه سایز ۴", "labelCompany": "TePe Munhygienprodukter AB (سازنده در سوئد)", "form": "برس بین‌دندانی", "packCount": 6, "variant": "سایز ۴، زرد", "directorySection": "care", "gtinOnLabel": "07317400011592", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/82645270920246211.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-toothbrush-743/toothbrush-angle-interdental-brush-size-5-2710", {"brand": "TePe Angle Interdental Brush Size 5", "brandFa": "برس بین‌دندانی زاویه‌دار تپه سایز ۵", "labelCompany": "TePe Munhygienprodukter AB (سازنده در سوئد)", "form": "برس بین‌دندانی", "packCount": 6, "variant": "سایز ۵، سبز؛ 0.8 mm طبق بسته", "directorySection": "care", "gtinOnLabel": "07317400011622", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1713162710201911511.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-zink-972/tablet-zinc-plus-extra-strength-13902", {"brand": "Bio Formula Zinc Plus Extra Strength", "brandFa": "زینک پلاس بایوفرمولا", "labelCompany": "داروسازی افق تولید دارو پارس (سازنده و دارندهٔ پروانه روی برچسب)", "form": "قرص", "packCount": 30, "ingredient": "Zinc + Biotin + other vitamins and minerals", "strength": "روی 15 mg و بیوتین 3000 mcg در هر ۲ قرص، مطابق جدول بسته", "directorySection": "nutrition", "gtinOnLabel": "06269470800143", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/962413902202321611.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-magnesium-1024/effervescent-tablet-magnesium-sunlife-1352", {"brand": "Sunlife Magnesium 200 Effervescent", "brandFa": "قرص جوشان منیزیم ۲۰۰ سان‌لایف", "labelCompany": "SUNLIFE GmbH (شرکت درج‌شده روی برچسب)", "form": "قرص جوشان", "packCount": 20, "variant": "پرتقالی", "ingredient": "Magnesium", "strength": "منیزیم 200 mg در هر قرص", "directorySection": "nutrition", "gtinOnLabel": "04022679002488", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/135412135220179311.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-calcium-1020/tablet-calcium-magnesium-zinc-100-1200", {"brand": "Nature Made Calcium Magnesium Zinc with Vitamin D3", "brandFa": "کلسیم منیزیم زینک با ویتامین د۳ نیچرمید", "labelCompany": "فارماوایت (سازندهٔ درج‌شده)؛ پوراطب (واردکنندهٔ درج‌شده)", "form": "قرص", "packCount": 100, "ingredient": "Calcium + Magnesium + Zinc + Vitamin D3", "strength": "کلسیم 333 mg + منیزیم 133 mg + روی 5 mg + ویتامین D3 200 IU در هر قرص", "directorySection": "nutrition", "gtinOnLabel": "00031604130138", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/135349120020181811.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-calcium-1020/tablet-calcium-500-and-vitamin-d-oyster-shell-1207", {"brand": "21st Century Oyster Shell Calcium 500 + D", "brandFa": "کلسیم ۵۰۰ و ویتامین دِ صدفی ۲۱ سنتری", "labelCompany": "21st Century HealthCare (سازنده روی بسته)", "form": "قرص", "packCount": 90, "ingredient": "Calcium (from oyster shell) + Cholecalciferol", "strength": "کلسیم 500 mg + ویتامین D3 200 IU در هر قرص", "directorySection": "nutrition", "gtinOnLabel": "00740985223369", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/157251207201812011.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-essential-fatty-acids-973/softgel-fish-oil-omega-3-1000-mg-1206", {"brand": "21st Century Omega-3 Fish Oil", "brandFa": "روغن ماهی امگا ۳ توئنی فرست سنتری", "labelCompany": "21st Century (سازنده روی بسته)", "ingredient": "Fish oil", "strength": "1000 mg", "packCount": 60, "form": "کپسول نرم", "directorySection": "nutrition", "gtinOnLabel": "00740985214954", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1210441206201851911.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-calcium-1020/tablet-cal-mag-zinc-and-d-90-1209", {"brand": "21st Century Cal Mag Zinc + D", "brandFa": "کلسیم منیزیم زینک و ویتامین D توئنی فرست سنتری", "labelCompany": "21st Century (سازنده روی بسته)", "ingredient": "Calcium / Magnesium / Zinc / Vitamin D", "packCount": 90, "form": "قرص", "directorySection": "nutrition", "gtinOnLabel": "00740985222638", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1754121209201831711.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-kids-immune-system-suplements-960/gummy-vitamin-c-gumee-1383", {"brand": "Mr. Tumee Vitamin C Gumee", "brandFa": "پاستیل ویتامین C مستر تامی", "labelCompany": "Vitamec USA, Inc. (تولید به سفارش این شرکت روی بسته)", "ingredient": "Vitamin C", "strength": "60 mg per 2 gummies", "variant": "پرتقال ترش", "packCount": 60, "form": "پاستیل", "directorySection": "children", "gtinOnLabel": "00835776000103", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/11859138320201111.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-toothbrush-743/toothbrush-select-medium-toothbrush-2713", {"brand": "TePe Select Medium", "brandFa": "مسواک سلکت تپه با برس متوسط", "labelCompany": "TePe Munhygienprodukter AB (روی بسته)", "variant": "برس متوسط؛ رنگ تصویر نمونه است", "packCount": 1, "form": "مسواک", "directorySection": "care", "gtinOnLabel": "07317400000824", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/10291527132024102811.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-calcium-1020/tablet-calcivyte-1168", {"brand": "Vitane’s Nature Calcivyte", "brandFa": "کلسی‌ویت ویتان", "labelCompany": "داروسازی ریحانه (محل ساخت روی بسته)؛ دارو درمان سپهر (دارندهٔ پروانه روی بسته)", "ingredient": "Calcium carbonate / Cholecalciferol", "strength": "1200 mg calcium / 1200 IU vitamin D3 per 2 tablets", "packCount": 90, "form": "قرص", "directorySection": "nutrition", "gtinOnLabel": "06261796000672", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1050331168202282911.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-essential-fatty-acids-973/softgel-schiff-fish-oil-omega-3-1217", {"brand": "Schiff Omega-3 Fish Oil", "brandFa": "روغن ماهی امگا ۳ شیف", "labelCompany": "Schiff Nutrition Group (سازنده روی بسته)", "ingredient": "Fish oil", "strength": "1000 mg", "packCount": 100, "form": "کپسول نرم با پوشش روده‌ای", "directorySection": "nutrition", "gtinOnLabel": "00020525128775", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/122843121720181911.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-toothbrush-743/toothbrush-interspace-soft-brush-4-2715", {"brand": "TePe Interspace Soft", "brandFa": "مسواک اینتراسپیس تپه با سری نرم", "labelCompany": "TePe (برند روی بسته)", "variant": "برس نرم زرد؛ یک دسته و چهار سری", "packCount": 4, "form": "مسواک با سری تعویض‌شدنی", "directorySection": "care", "gtinOnLabel": "07317400018386", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/93392715202341811.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-toothbrush-743/toothbrush-interspace-medium-brush-2716", {"brand": "TePe Interspace Medium", "brandFa": "مسواک اینتراسپیس تپه با سری متوسط", "labelCompany": "TePe Munhygienprodukter AB (روی بسته)", "variant": "برس متوسط آبی؛ یک دسته و چهار سری", "packCount": 4, "form": "مسواک با سری تعویض‌شدنی", "directorySection": "care", "gtinOnLabel": "07317400018430", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1538132716201911511.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-body-cleaners--65/shower-gel-sport-douche-gel-816", {"brand": "NIVEA Men Sport Shower Gel", "brandFa": "ژل حمام اسپرت مردانه نیوآ", "labelCompany": "Beiersdorf AG (مالک نشان درج‌شده روی بسته)", "variant": "Sport، کد کالا روی بسته 81078", "volumeMl": 250, "form": "ژل حمام", "directorySection": "care", "gtinOnLabel": "04005900053879", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/9711816201871611.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-zink-972/tablet-zinc-30-mg-100-1193", {"brand": "Nature Made Zinc 30 mg", "brandFa": "زینک ۳۰ نیچر مید", "labelCompany": "Nature Made Nutritional Products (توزیع‌کننده روی بسته)", "ingredient": "Zinc (as zinc gluconate)", "strength": "30 mg zinc per tablet", "packCount": 100, "form": "قرص", "directorySection": "nutrition", "gtinOnLabel": "00031604130039", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/152315119320181811.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-toothbrush-743/toothbrush-angle-interdental-brush-mixed-pack-5586", {"brand": "TePe Angle Interdental Brush Mixed Pack", "brandFa": "مسواک بین‌دندانی تپه انگل بستهٔ ترکیبی", "labelCompany": "TePe Munhygienprodukter AB (سازنده روی بسته)", "variant": "بستهٔ ترکیبی سایزهای ۰ تا ۵", "packCount": 6, "form": "مسواک بین‌دندانی دسته‌زاویه‌دار", "directorySection": "care", "gtinOnLabel": "07317400011653", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1702155862025111911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-colored-hair-30/hair-conditioner-color-protect-conditioner-nivea-800", {"brand": "NIVEA Color Schutz & Pflege Conditioner", "brandFa": "نرم‌کننده موی رنگ‌شده نیوآ کالر پروتکت", "labelCompany": "Beiersdorf AG (مالک نشان درج‌شده روی بسته)", "variant": "Color Schutz & Pflege، کد کالا 81531", "volumeMl": 200, "form": "نرم‌کننده مو", "directorySection": "care", "gtinOnLabel": "04005900184900", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/131348800201853011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-hand-and-nail-moisturizing-1369/cream-sensitive-hand-and-nail-cream-100-ml-1054", {"brand": "Kamill Sensitive Hand & Nail Cream Tube", "brandFa": "کرم دست و ناخن حساس کامیل تیوبی", "labelCompany": "Burnus GmbH (سازنده روی بسته)", "variant": "تیوب Sensitive", "volumeMl": 100, "form": "کرم دست و ناخن", "directorySection": "care", "gtinOnLabel": "04000196014290", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1611311054201821411.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-hand-and-nail-moisturizing-1369/cream-sensitive-hand-and-nail-cream-1055", {"brand": "Kamill Sensitive Hand & Nail Cream Jar", "brandFa": "کرم دست و ناخن حساس کامیل کاسه‌ای", "labelCompany": "Burnus GmbH (سازنده روی بسته)", "variant": "ظرف کاسه‌ای Sensitive", "volumeMl": 150, "form": "کرم دست و ناخن", "directorySection": "care", "gtinOnLabel": "04000196012135", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/121441055201821511.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-women-antiperspirant-576/roll-on-cotton-anti-perspirant-2939", {"brand": "Rexona MotionSense Cotton Dry Roll-On", "brandFa": "رول ضدتعریق کاتن درای رکسونا", "labelCompany": "Unilever Philippines, Inc. (سازنده روی بسته)", "variant": "Cotton Dry", "volumeMl": 50, "form": "رول ضدتعریق", "directorySection": "care", "gtinOnLabel": "04800888148889", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1219442939201872111.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-iron-1022/tablet-iron-27-mg-ferrous-gluconate-1212", {"brand": "21st Century Iron 27 mg", "brandFa": "آهن ۲۷ توئنی فرست سنتری", "labelCompany": "21st Century (سازنده روی بسته)", "ingredient": "Iron (ferrous gluconate)", "strength": "27 mg iron per tablet", "packCount": 110, "form": "قرص", "directorySection": "nutrition", "gtinOnLabel": "00740985226902", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1514241212201812011.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-hand-and-nail-moisturizing-1369/cream-intensive-hand-and-nail-cream-100-ml-1057", {"brand": "Kamill Intensive Hand & Nail Cream Tube", "brandFa": "کرم دست و ناخن اینتنسیو کامیل تیوبی", "labelCompany": "Burnus GmbH (سازنده روی بسته)", "variant": "تیوب Intensive", "volumeMl": 100, "form": "کرم دست و ناخن", "directorySection": "care", "gtinOnLabel": "04000196014313", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/16235110572017111411.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-essential-fatty-acids-973/softgel-omega-flex-1284", {"brand": "HealthBurst OmegaFlex 1000 mg", "brandFa": "امگا فلکس ۱۰۰۰ میلی‌گرم هلث برست", "labelCompany": "داروسازی پوراطب گستر ایرانیان (دارندهٔ پروانه و تولیدکننده روی بسته)، تحت لیسانس Arnet Pharmaceutical Corp", "form": "کپسول نرم", "strength": "۱۰۰۰ میلی‌گرم کنسانترهٔ روغن ماهی، شامل ۱۸۰ میلی‌گرم EPA و ۱۲۰ میلی‌گرم DHA در هر کپسول", "packCount": 60, "directorySection": "nutrition", "gtinOnLabel": "06263868532333", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/17071284202692811.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-colored-hair-30/shampoo-color-protect-shampoo-nivea-799", {"brand": "NIVEA Color Schutz & Pflege Shampoo", "brandFa": "شامپو محافظ رنگ موی نیوا کالر پروتکت", "labelCompany": "Beiersdorf AG (شرکت درج‌شده روی بسته)", "form": "شامپو", "volumeMl": 250, "variant": "موی رنگ‌شده یا هایلایت، Color Oil Complex", "directorySection": "care", "gtinOnLabel": "04005900175212", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/115529799201853011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-zink-972/effervescent-tablet-vita-fizz-zinc-plus-1367", {"brand": "Vita Fizz Zinc Plus Tangerine", "brandFa": "زینک پلاس ویتافیز طعم نارنگی", "labelCompany": "Vita Pharmed SA (شرکت درج‌شده روی بسته)", "form": "قرص جوشان", "strength": "۱۵ میلی‌گرم زینک در هر قرص", "variant": "نارنگی، بدون شکر", "packCount": 20, "directorySection": "nutrition", "gtinOnLabel": "07640162130233", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/153145136720186211.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-essential-fatty-acids-973/softgel-webber-naturals-omega-3-6-9-1287", {"brand": "Webber Naturals Omega 3-6-9", "brandFa": "امگا ۳-۶-۹ وبر نچرالز", "labelCompany": "WN Pharmaceuticals Ltd (شرکت درج‌شده روی بسته)", "form": "کپسول نرم", "variant": "روغن بذر کتان، ماهی و گل گاوزبان", "packCount": 60, "directorySection": "nutrition", "gtinOnLabel": "00625273073959", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1743261287201771911.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-dry-skin-sunscreen-3/cream-advanced-moisturizing-sunscreen-spf50-31034", {"brand": "Capisense Advanced Moisturizing Sunscreen SPF50+", "brandFa": "ضدآفتاب آبرسان کپیسنس SPF50+", "labelCompany": "D.N.A Chemical Co. (تولیدکننده)؛ دارین بینش آفرین (سفارش‌دهنده روی بسته)", "form": "کرم ضدآفتاب", "variant": "پوست خشک و معمولی", "volumeMl": 40, "directorySection": "care", "gtinOnLabel": "06260003075731", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1727473103420251511.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-colored-hair-30/shampoo-colored-and-damaged-hair-shampoo-52", {"brand": "Erikeh Colored & Damaged Hair Shampoo", "brandFa": "شامپو موهای رنگ‌شده و آسیب‌دیده اریکه", "labelCompany": "Aria Chic (تولیدکننده)؛ Aria Ziba Salamat AZQ (سفارش‌دهنده روی بسته)", "form": "شامپو", "variant": "موی رنگ‌شده و آسیب‌دیده", "volumeMl": 200, "directorySection": "care", "gtinOnLabel": "06261156500378", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/11133452202172511.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-women-antiperspirant-576/roll-on-pink-passion-anti-perspirant-2935", {"brand": "Fa Pink Passion Floral Scent Roll-On", "brandFa": "رول ضدعرق فا پینک پشن", "labelCompany": "Schwarzkopf & Henkel (شرکت درج‌شده روی بسته)", "form": "رول ضدعرق", "variant": "رایحهٔ گل، Pink Passion", "volumeMl": 50, "directorySection": "care", "gtinOnLabel": "04015000519977", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1233112935201751611.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-essential-fatty-acids-973/softgel-aquamarine-2-in-1-60-1308", {"brand": "Vitabiotics AquaMarine 2 in 1 550 mg Capsules", "brandFa": "آکوامارین ۲ در ۱ ویتابیوتیکس ۵۵۰ میلی‌گرم", "labelCompany": "Vitabiotics (شرکت محصول روی بسته)؛ آرمان فارمد دارو (واردکننده)", "form": "کپسول نرم", "strength": "۵۵۰ میلی‌گرم محتوای روغنی در هر کپسول", "variant": "ترکیب روغن ماهی امگا ۳ و روغن کبد ماهی", "packCount": 60, "directorySection": "nutrition", "gtinOnLabel": "05021265243426", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/12255213082017102911.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-dry-skin-sunscreen-3/cream-sunylia-invisibile-sunscreen-cream-for-dry-skin-22499", {"brand": "Dermal Focus Sunylia Invisible SPF50+ Dry Skin", "brandFa": "ضدآفتاب بی‌رنگ سانیلیا درمال فوکوس پوست خشک SPF50+", "labelCompany": "مهتاب کیش (نام شرکت روی بسته)", "form": "کرم ضدآفتاب", "variant": "بی‌رنگ، پوست خشک و حساس", "volumeMl": 50, "directorySection": "care", "gtinOnLabel": "06269564000121", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/14139224992021101911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-cartilaginous-148/tablet-jointlube-1374", {"brand": "Vitane JointLube", "brandFa": "جوینت‌لوب ویتان", "labelCompany": "Vitaquest International LLC (تولیدکننده)؛ Vitane Pharmaceuticals Inc. (دارندهٔ پروانه روی بسته)", "form": "قرص", "strength": "۵۰۰ میلی‌گرم گلوکزامین هیدروکلراید و ۱۰ میلی‌گرم نمک سدیم هیالورونیک اسید در هر قرص", "packCount": 30, "directorySection": "nutrition", "gtinOnLabel": "00204000610287", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1216581374201811611.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-body-cleaners--65/shower-gel-silver-protect-deo-shower-2750", {"brand": "NIVEA MEN Silver Protect Shower Gel", "brandFa": "ژل شست‌وشوی سر و بدن سیلور پروتکت نیوا من", "labelCompany": "Beiersdorf AG (تولیدکننده روی بسته)", "form": "ژل استحمام", "variant": "Silver Protect", "volumeMl": 250, "directorySection": "care", "gtinOnLabel": "04005808638680", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1220472750201853011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-body-cleaners--65/shower-gel-energy-cleansing-douche-gel-2752", {"brand": "NIVEA MEN Energy Shower Gel", "brandFa": "ژل شست‌وشوی انرژ‌ی نیوا من", "labelCompany": "Beiersdorf AG (تولیدکننده روی بسته)", "form": "ژل استحمام", "variant": "Energy، بدن و صورت و مو", "volumeMl": 250, "directorySection": "care", "gtinOnLabel": "04005900053596", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/164252752201852911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-dry-skin-moisturizer-6/cream-moisturizing-cream-for-dry-and-normal-skin-1475", {"brand": "Cinere Hydra Plus Timeless Moisturizing Cream", "brandFa": "کرم مرطوب‌کننده هیدرا پلاس سینره پوست خشک و معمولی", "labelCompany": "لابراتوارهای داروهای گیاهی طبیعت زنده (روی بسته)", "form": "کرم مرطوب‌کننده", "variant": "پوست خشک تا معمولی، Youth Care", "volumeMl": 65, "directorySection": "care", "gtinOnLabel": "06260374017217", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/174431475202551011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-women-antiperspirant-576/roll-on-fresh-natural-anti-transpirant-2912", {"brand": "NIVEA Fresh Natural Roll-On", "brandFa": "رول ضدعرق نیوا فرش نچرال", "labelCompany": "Beiersdorf AG (تولیدکننده روی بسته)", "form": "رول ضدعرق", "variant": "Fresh Natural", "volumeMl": 50, "directorySection": "care", "gtinOnLabel": "04005808828098", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1356242912201863011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-women-antiperspirant-576/roll-on-pearl-and-beauty-anti-transpirant-2913", {"brand": "NIVEA Pearl & Beauty Roll-On", "brandFa": "رول ضدعرق نیوا پرل اند بیوتی", "labelCompany": "Beiersdorf AG (تولیدکننده روی بسته)", "form": "رول ضدعرق", "variant": "Pearl & Beauty", "volumeMl": 50, "directorySection": "care", "gtinOnLabel": "04005808837359", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/18153291320187111.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-women-antiperspirant-576/roll-on-dry-comfort-anti-transpirant-2914", {"brand": "NIVEA Dry Comfort Plus Roll-On", "brandFa": "رول ضدعرق نیوا درای کامفورت پلاس", "labelCompany": "Beiersdorf AG (تولیدکننده روی بسته)", "form": "رول ضدعرق", "variant": "Dry Comfort Plus", "volumeMl": 50, "directorySection": "care", "gtinOnLabel": "04005808816118", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1036412914201852911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-zink-972/tablet-zinc-plus-chelate-5009", {"brand": "WN Naturals Zinc+ Chelate 25 mg", "brandFa": "روی پلاس کلاته ۲۵ میلی‌گرم دبلیوان نچرالز", "labelCompany": "WN Pharmaceuticals (شرکت درج‌شده روی بسته)", "form": "قرص", "strength": "۲۵ میلی‌گرم روی در هر قرص", "packCount": 60, "directorySection": "nutrition", "gtinOnLabel": "00625273073645", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/13272850092017122311.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-cartilaginous-148/tablet-arthrostop-rapid-1269", {"brand": "Walmark ArthroStop Rapid", "brandFa": "آرترو استاپ رپید والمارک", "labelCompany": "Walmark (تولیدکننده روی بسته)", "form": "قرص", "variant": "Rapid", "packCount": 60, "directorySection": "nutrition", "gtinOnLabel": "08595165293524", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/12105912692017121411.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-cartilaginous-148/capsule-piascledine-300-1294", {"brand": "Piascledine 300", "brandFa": "پیاسکلیدین ۳۰۰", "labelCompany": "Laboratoires Expanscience (شرکت درج‌شده روی بسته)", "ingredient": "Avocado and soybean oil unsaponifiables", "form": "کپسول", "strength": "۳۰۰ میلی‌گرم در هر کپسول", "packCount": 15, "directorySection": "nutrition", "gtinOnLabel": "06260527737948", "reviewNote": "برچسب فارسی بسته و منبع اصلی سازنده هویت دارویی بسته را نشان می‌دهند؛ طبقهٔ تغذیه صرفاً مسیر فهرست داروکده است. این مدخل فقط برای مرور است و تأیید ثبت رسمی ندارد. منبع سازنده: https://www.expanscience.com/en/products-for-all-ages/rheumatology-osteoarthritis/piascledine-300", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1323361294202311911.jpg", "alsoObservedInPhoto": true}, "دارو"),
  supplement("cosmetic-body-cleaners--65/shower-gel-vitality-fresh-douche-gel-2753", {"brand": "NIVEA MEN Vitality Fresh Shower Gel", "brandFa": "ژل استحمام ویتالیتی فرش نیوا من", "labelCompany": "Beiersdorf AG (تولیدکننده روی بسته)", "form": "ژل استحمام", "variant": "Vitality Fresh، بدن و صورت و مو", "volumeMl": 250, "directorySection": "care", "gtinOnLabel": "04005808638628", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1226452753201853011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-colored-hair-30/shampoo-color-vive-shampoo-677", {"brand": "L’Oréal Paris Elseve Color-Vive Shampoo", "brandFa": "شامپو کالر وایو السو لورآل پاریس", "labelCompany": "L’Oréal Paris (شرکت درج‌شده روی بسته)", "form": "شامپو", "variant": "موی رنگ‌شده یا هایلایت", "volumeMl": 250, "directorySection": "care", "gtinOnLabel": "03600522836964", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/161540677201842611.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-colored-hair-30/hair-mask-color-vive-mask-loreal-679", {"brand": "L’Oréal Paris Elseve Color-Vive Intensive Mask", "brandFa": "ماسک موی کالر وایو السو لورآل پاریس", "labelCompany": "L’Oréal Paris (شرکت درج‌شده روی بسته)", "form": "ماسک مو", "variant": "موی رنگ‌شده", "volumeMl": 300, "directorySection": "care", "gtinOnLabel": "03600521708477", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/162110679201842811.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-women-antiperspirant-576/roll-on-double-effect-anti-transpirant-50-ml-2917", {"brand": "NIVEA Double Effect Roll-On", "brandFa": "رول ضدعرق نیوا دابل افکت", "labelCompany": "Beiersdorf AG (تولیدکننده روی بسته)", "form": "رول ضدعرق", "variant": "Double Effect", "volumeMl": 50, "directorySection": "care", "gtinOnLabel": "00000042299516", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/18915291720187111.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-women-antiperspirant-576/roll-on-invisible-for-black-and-white-anti-transpirant-2916", {"brand": "NIVEA Invisible for Black & White Original Roll-On", "brandFa": "رول ضدعرق نیوا اینویزیبل بلک اند وایت اوریجینال", "labelCompany": "Beiersdorf AG (تولیدکننده روی بسته)", "form": "رول ضدعرق", "variant": "Black & White Original", "volumeMl": 50, "directorySection": "care", "gtinOnLabel": "04005900035295", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1722192916201863011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-zink-972/tablet-zinc-gluconate-250-mg-5012", {"brand": "Alfa Vitamins Zinc Gluconate 250 mg", "brandFa": "زینک گلوکونات ۲۵۰ میلی‌گرم آلفا ویتامینز", "labelCompany": "Alfa Vitamins Laboratories (تولیدکننده روی بسته)", "ingredient": "Zinc gluconate", "form": "قرص", "strength": "۲۵۰ میلی‌گرم زینک گلوکونات، معادل ۳۰ میلی‌گرم روی در هر قرص", "packCount": 100, "directorySection": "nutrition", "gtinOnLabel": "00676194971206", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/121945501220181111.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-calcium-1020/tablet-calcium-with-vitamin-d-500-mg-5028", {"brand": "Nature Made Calcium 500 mg with D3 200 IU", "brandFa": "کلسیم ۵۰۰ و ویتامین دی۳ ۲۰۰ نیچر مید", "labelCompany": "Pharmavite (سازنده طبق برچسب فارسی)؛ Nature Made Nutritional Products (توزیع‌کننده)", "form": "قرص", "strength": "۵۰۰ میلی‌گرم کلسیم و ۲۰۰ واحد بین‌المللی ویتامین دی۳ در هر قرص", "packCount": 90, "directorySection": "nutrition", "gtinOnLabel": "00031604130107", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/161834502820181811.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-oily-skin-cleaners--19/gel-chamomile-cleansing-gel-for-oily-skin-1473", {"brand": "Cinere Chamomile Deep Cleansing Gel", "brandFa": "ژل پاک‌کننده عمقی بابونه سینره پوست چرب", "labelCompany": "لابراتوارهای داروهای گیاهی طبیعت زنده (روی بسته)", "form": "ژل پاک‌کننده", "variant": "پوست چرب", "volumeMl": 150, "directorySection": "care", "gtinOnLabel": "06260374016210", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/122546147320225911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-body-cleaners--65/shower-gel-water-lily-and-oil-douche-gel-2757", {"brand": "NIVEA Waterlily & Oil Shower Gel", "brandFa": "شامپو بدن واترلیلی و اویل نیوا", "labelCompany": "Beiersdorf AG (تولیدکننده روی بسته)", "form": "ژل استحمام", "variant": "Waterlily & Oil", "volumeMl": 250, "directorySection": "care", "gtinOnLabel": "04005900053510", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/95046275720184311.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-dry-skin-moisturizer-6/spray-eau-thermal-spray-235", {"brand": "Uriage Eau Thermale Thermal Water Spray", "brandFa": "اسپری آب معدنی اوریاژ او ترمال", "labelCompany": "Laboratoires Dermatologiques d’Uriage (شرکت درج‌شده روی بسته)", "form": "اسپری آب معدنی", "volumeMl": 150, "directorySection": "care", "gtinOnLabel": "03661434006128", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/855442352018101711.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-colored-hair-30/hair-conditioner-color-vive-conditioner-200-ml-682", {"brand": "L’Oréal Paris Elseve Color-Vive Conditioner", "brandFa": "نرم‌کننده کالر وایو السو لورآل پاریس", "labelCompany": "L’Oréal Paris (شرکت درج‌شده روی بسته)", "form": "نرم‌کننده مو", "variant": "موی رنگ‌شده یا هایلایت", "volumeMl": 200, "directorySection": "care", "gtinOnLabel": "03600522836896", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1773682201842811.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-essential-fatty-acids-973/capsule-omegactive-120-4000", {"brand": "ESI Omegactive 120 Pearls", "brandFa": "امگا اکتیو ای‌اس‌آی ۱۲۰ عددی", "labelCompany": "ESI S.p.A. (سازنده روی بسته)", "form": "کپسول نرم", "variant": "امگا ۳، ۶، ۷ و ۹", "packCount": 120, "directorySection": "nutrition", "gtinOnLabel": "08008843004720", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1322574000201912211.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-essential-fatty-acids-973/capsule-omegactive-omega-3-6-7-9-3999", {"brand": "ESI Omegactive 45 Pearls", "brandFa": "امگا اکتیو ای‌اس‌آی ۴۵ عددی", "labelCompany": "ESI S.p.A. (سازنده روی بسته)", "form": "کپسول نرم", "variant": "امگا ۳، ۶، ۷ و ۹", "packCount": 45, "directorySection": "nutrition", "gtinOnLabel": "08008843007042", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/138133999201861711.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-oily-skin-cleaners--19/gel-hyseac-cleansing-gel-211", {"brand": "Uriage Hyseac Cleansing Gel", "brandFa": "ژل پاک‌کننده هیسه‌اک اوریاژ", "labelCompany": "Laboratoires Dermatologiques d’Uriage (شرکت درج‌شده روی بسته)", "form": "ژل پاک‌کننده", "variant": "پوست مختلط تا چرب", "volumeMl": 150, "directorySection": "care", "gtinOnLabel": "03661434000973", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1344322112017122511.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-cartilaginous-148/softgel-rheumatidin-1365", {"brand": "Rheumatidin Celadrin 350 mg", "brandFa": "روماتیدین سلدرین ۳۵۰ میلی‌گرم", "labelCompany": "داروسازی بهستان (محل ساخت)؛ کارآوران طب ایرانیان (صاحب پروانه تولید درج‌شده)", "form": "کپسول نرم", "strength": "۳۵۰ میلی‌گرم سلدرین در هر کپسول", "packCount": 30, "directorySection": "nutrition", "gtinOnLabel": "06262238603567", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/16484136520265411.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-cartilaginous-148/capsule-preflex-1370", {"brand": "HealthBurst PreFlex 900 mg", "brandFa": "پری‌فلکس ۹۰۰ میلی‌گرم هلث‌برست", "labelCompany": "داروسازی روزدارو (سازنده و بسته‌بندی‌کننده)؛ پوراطب (دارندهٔ پروانه درج‌شده)", "form": "کپسول", "strength": "۵۰۰ میلی‌گرم گلوکزامین هیدروکلراید و ۴۰۰ میلی‌گرم کندرویتین سولفات در هر کپسول", "packCount": 60, "directorySection": "nutrition", "gtinOnLabel": "06260587732761", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/949211370202171711.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-body-cleaners--65/gel-plaisirs-nature-vanilla-bath-shower-gel-2727", {"brand": "Yves Rocher White Vanilla Bath & Shower Gel", "brandFa": "ژل حمام وانیل سفید ایوروشه", "labelCompany": "Yves Rocher (شرکت درج‌شده روی بسته)", "form": "ژل استحمام", "variant": "وانیل سفید، بسته‌بندی زمستانی", "volumeMl": 400, "directorySection": "care", "gtinOnLabel": "03660005734828", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1425202727201933111.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-body-cleaners--65/shower-gel-cool-kick-shower-gel-2761", {"brand": "NIVEA MEN Cool Kick Shower Gel", "brandFa": "ژل استحمام کول کیک نیوا من", "labelCompany": "Beiersdorf AG (تولیدکننده روی بسته)", "form": "ژل استحمام", "variant": "Cool Kick، بدن و صورت و مو", "volumeMl": 250, "directorySection": "care", "gtinOnLabel": "04005808196531", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/104572761201853011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-multivitamins-970/effervescent-tablet-multi-vitamin-sunlife-1353", {"brand": "Sunlife Multivitamin Orange", "brandFa": "مولتی‌ویتامین سان‌لایف طعم پرتقال", "labelCompany": "SUNLIFE Produktions- und Vertriebsgesellschaft mbH (شرکت درج‌شده روی بسته)", "form": "قرص جوشان", "variant": "طعم پرتقال", "packCount": 20, "directorySection": "nutrition", "gtinOnLabel": "04022679122445", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1138391353201751811.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-essential-fatty-acids-973/softgel-vana-pure-omega-3-6-9-3822", {"brand": "Norm Life Vana Pure Omega 3-6-9 1200 mg", "brandFa": "وانا پیور امگا ۳-۶-۹ نورم‌لایف ۱۲۰۰ میلی‌گرم", "labelCompany": "داروسازی دانا (شرکت سازنده درج‌شده روی بسته)", "form": "کپسول نرم", "strength": "۱۲۰۰ میلی‌گرم ترکیب روغنی در هر کپسول", "packCount": 60, "directorySection": "nutrition", "gtinOnLabel": "06262121910048", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/13143382220202511.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-multivitamins-970/effervescent-tablet-topfitz-1299", {"brand": "Topfitz MultiVitamin + Mineral", "brandFa": "مولتی‌ویتامین و مینرال تاپ‌فیتز", "labelCompany": "Hermes Arzneimittel GmbH (تولیدکننده درج‌شده روی بسته)", "form": "قرص جوشان", "variant": "بدون قند، بسته با نشان پرتقال", "packCount": 20, "directorySection": "nutrition", "gtinOnLabel": "06260602700324", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1722351299201852611.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-dry-skin-sunscreen-3/cream-very-high-protection-cream-spf50-408", {"brand": "Avène Very High Protection Cream SPF50+", "brandFa": "کرم ضدآفتاب بی‌رنگ اون SPF50+ پوست خشک", "labelCompany": "Laboratoires Dermatologiques Avène (شرکت درج‌شده روی بسته)؛ مهتاب کیش (واردکننده)", "form": "کرم ضدآفتاب", "variant": "بی‌رنگ، پوست خشک و حساس", "volumeMl": 50, "directorySection": "care", "gtinOnLabel": "03282779402781", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/96154082017122311.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-calcium-1020/tablet-cal-mag-zinc-90-5494", {"brand": "Schiff Cal-Mag-Zinc with Vitamin D", "brandFa": "کلسیم منیزیم زینک و ویتامین دی شیف", "labelCompany": "Schiff Nutrition (شرکت درج‌شده روی بسته)", "form": "قرص", "strength": "در هر دو قرص: ۵۰۰ میلی‌گرم کلسیم، ۲۵۰ میلی‌گرم منیزیم، ۲۵ میلی‌گرم روی و ۴۰۰ واحد ویتامین دی۳", "packCount": 90, "directorySection": "nutrition", "gtinOnLabel": "00020525124227", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1455465494201712411.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-calcium-1020/tablet-calcium-magnesium-zinc-plus-vitamin-d-5013", {"brand": "Alfa Calcium Magnesium Zinc Plus Vitamin D", "brandFa": "کلسیم منیزیم زینک و ویتامین دی آلفا", "labelCompany": "آریان ثنا (صاحب پروانه تولید روی بسته)؛ تحت لیسانس Alfa Vitamins", "form": "قرص", "strength": "در هر قرص: ۳۳۳ میلی‌گرم کلسیم، ۱۳۳ میلی‌گرم منیزیم، ۵ میلی‌گرم روی و ۱۳۳ واحد ویتامین دی۳", "packCount": 100, "directorySection": "nutrition", "gtinOnLabel": "06261854500830", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/146335013202312311.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-oily-skin-cleaners--19/foam-acnederm-foaming-wash-283", {"brand": "Ego Acne Derm Foaming Wash", "brandFa": "فوم پاک‌کننده آکنه‌درم ایگو", "labelCompany": "Ego Pharmaceuticals Pty Ltd (تولیدکننده روی بسته)", "form": "فوم شست‌وشو", "volumeMl": 150, "directorySection": "care", "gtinOnLabel": "09314839001505", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/162856283201812711.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-dry-skin-moisturizer-6/cream-moisturizing-cream-29", {"brand": "Erikeh Moisture Care Face Cream", "brandFa": "کرم مرطوب‌کننده صورت اریکه", "labelCompany": "آریا چیک (تولیدکننده)؛ آریا زیبا سلامت (سفارش‌دهنده طبق برچسب)", "form": "کرم مرطوب‌کننده", "variant": "پوست معمولی تا خشک", "volumeMl": 50, "directorySection": "care", "gtinOnLabel": "06261156500484", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/102912292021101611.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-probiotic-1000/capsule-provage-5343", {"brand": "ProVage Vaginal Probiotic Capsules", "brandFa": "کپسول پروبیوتیک واژینال پروواژ", "labelCompany": "گسترش میلاد فارمد (شرکت درج‌شده روی بسته)", "ingredient": "Lactobacillus gasseri; Lactobacillus rhamnosus", "form": "کپسول واژینال", "variant": "جعبهٔ همراه اپلیکاتور، نه کپسول خوراکی", "packCount": 10, "directorySection": "nutrition", "gtinOnLabel": "06264487500024", "reviewNote": "طبقه‌بندی فروشگاه: پروبیوتیک؛ فرم واژینال مستقیماً از جعبه خوانده شد. تأیید ثبت رسمی ندارد.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/121534534320215611.jpg", "alsoObservedInPhoto": true}),
  supplement("supplement-calcium-1020/soft-chew-calcium-and-vitamin-d-soft-chew-5020", {"brand": "Karen Calcium + Vitamin D Soft Chews", "brandFa": "کلسیم و ویتامین دی کارن جویدنی نرم", "labelCompany": "داروسازی و مکمل‌های غذایی کارن (تولیدکننده روی بسته)", "form": "جویدنی نرم", "strength": "۶۵۰ میلی‌گرم کلسیم و ۶۰۰ واحد بین‌المللی ویتامین دی۳ در هر دو عدد", "packCount": 60, "directorySection": "nutrition", "gtinOnLabel": "06261405156479", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/113235020202112011.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-dry-skin-sunscreen-3/cream-tinted-sunblock-cream-spf100-2699", {"brand": "Rassan Tinted Sun Care Cream SPF100 Natural Beige", "brandFa": "کرم ضدآفتاب رنگی راسن SPF100 بژ طبیعی", "labelCompany": "لابراتوار فیسا (تولیدکننده روی بسته)", "form": "کرم ضدآفتاب", "variant": "بژ طبیعی، پوست معمولی و خشک", "volumeMl": 40, "directorySection": "care", "gtinOnLabel": "06260364900017", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/102748269920252311.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-colored-hair-30/hair-mask-caring-and-protecting-hair-mask-1741", {"brand": "Fulica Caring and Protecting Hair Mask", "brandFa": "ماسک موی محافظ رنگ فولیکا", "labelCompany": "لابراتوار پارس حیان (روی بسته)", "form": "ماسک مو", "variant": "موی رنگ‌شده و هایلایت، عصارهٔ انار و باباآدم", "volumeMl": 100, "directorySection": "care", "gtinOnLabel": "06260147703323", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1627141741201841711.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-cleaning-and-anti-wrinkle-898/soap-vitamin-ginseng-soap-1443", {"brand": "Gol Cito Vitamin Ginseng Soap", "brandFa": "صابون ویتامینه جنسینگ گل سیتو", "labelCompany": "پاویژ (نام روی بسته)", "form": "صابون جامد", "packCount": 1, "directorySection": "care", "variant": "جنسینگ؛ وزن اعلامی ۱۲۵ گرم", "gtinOnLabel": "06260255811255", "reviewNote": "تصویر داروکده و عکس عرضه‌کنندهٔ دوم همان بارکد چاپی را نشان می‌دهند. وزن ۱۲۵ گرم از متن عرضه‌کنندهٔ دومِ هم‌بارکد است، نه از روی عکس. مقدار ۱۲۰ میلی‌لیتر داروکده برای صابون جامد به‌عنوان حجم ثبت نشد. منبع وزن: https://mosbatesabz.com/product/gol-cito-vitamin-ginseng-soap-125-g/", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/16262814432020111611.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-keratin-500/hair-conditioner-colour-protect-conditioner-gliss-3796", {"brand": "Schwarzkopf Gliss Ultimate Color Conditioner", "brandFa": "نرم‌کننده آلتیمیت کالر گلیس", "labelCompany": "شوارتسکف و هنکل (نام روی بسته)", "form": "نرم‌کننده مو", "volumeMl": 200, "variant": "Ultimate Color؛ موهای رنگ‌شده", "gtinOnLabel": "09000100218023", "reviewNote": "۲۰۰ میلی‌لیتر و بارکد تجاری از برچسب همین بطری در گالری داروکده خوانده شد؛ عکس جلوی بسته پیوند داده شد.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1026243796201851511.jpg", "alsoObservedInPhoto": true, "directorySection": "care"}, "بهداشتی"),
  supplement("cosmetic-sunscreen-for-all-skin-types-1379/cream-total-sunblock-cream-for-men-spf35-4140", {"brand": "Hydroderm Men Total Sunblock Cream SPF 35", "brandFa": "کرم ضدآفتاب آقایان هیدرودرم SPF 35", "labelCompany": "پارس حیان (نام سازنده روی بسته)", "form": "کرم", "strength": "SPF 35", "packCount": 1, "variant": "فاقد چربی؛ یک تیوب ۵۰ گرمی، وزن چاپی", "gtinOnLabel": "06260147701077", "reviewNote": "۵۰ گرم و بارکد از همان پنل جعبه خوانده شد؛ ۵۰ میلی‌لیتر صفحهٔ فروشنده به‌عنوان حجم ثبت نشد.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/104341402024121711.jpg", "alsoObservedInPhoto": true, "directorySection": "care"}, "بهداشتی"),
  supplement("cosmetic-body-anti-spot-421/gel-whitening-gel-for-groin-and-armpit-4233", {"brand": "Servina Lightening Gel for Groin & Armpit", "brandFa": "ژل روشن‌کننده کشاله ران و زیر بغل سروینا", "volumeMl": 75, "variant": "ژل بدن؛ کشاله ران و زیر بغل", "gtinOnLabel": "06261876000219", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1212104233201972311.jpg", "alsoObservedInPhoto": true, "directorySection": "care", "form": "ژل موضعی", "labelCompany": "سروش طراوت طبیعت (نام سازنده روی بسته)", "reviewNote": "حجم و بارکد تجاری از نماهای همین بسته در گالری داروکده خوانده شدند."}, "بهداشتی"),
  supplement("cosmetic-anti-wrinkle-facial-762/gel-anti-wrinkle-gel-for-face-4234", {"brand": "Servina Anti Wrinkle Gel", "brandFa": "ژل ضدچروک صورت سروینا", "volumeMl": 30, "variant": "ژل صورت؛ Anti Wrinkle Gel", "gtinOnLabel": "06261876000264", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/103164234202372011.jpg", "alsoObservedInPhoto": true, "directorySection": "care", "form": "ژل موضعی", "labelCompany": "سروش طراوت طبیعت (نام سازنده روی بسته)", "reviewNote": "حجم و بارکد تجاری از نماهای همین بسته در گالری داروکده خوانده شدند."}, "بهداشتی"),
  supplement("cosmetic-strengthening-eyelashes-and-eyebrows-1383/gel-eyebrow-regenerator-gel-4237", {"brand": "Servina Eyebrow Regenerator Gel", "brandFa": "ژل تقویت‌کننده ابرو سروینا", "volumeMl": 15, "variant": "ژل ابرو؛ ۱۵ میلی‌لیتر چاپی", "gtinOnLabel": "06261876000301", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1735374237202222111.jpg", "alsoObservedInPhoto": true, "directorySection": "care", "form": "ژل موضعی", "labelCompany": "سروش طراوت طبیعت (نام سازنده روی بسته)", "reviewNote": "حجم و بارکد تجاری از نماهای همین بسته در گالری داروکده خوانده شدند. روی تیوب و جعبه ۱۵ میلی‌لیتر چاپ شده؛ ۱۵ گرم اعلامی فروشنده ثبت نشد."}, "بهداشتی"),
  supplement("cosmetic-dry-skin-moisturizer-6/cream-hydrasome-body-moisturizing-cream-4257", {"brand": "Face Doux Hydrasome Body Moisturizing Cream", "brandFa": "کرم مرطوب‌کننده بدن هیدرازوم فیس دوکس", "labelCompany": "کیا بهداشت (سازندهٔ درج‌شده)؛ ATY (سفارش‌دهندهٔ درج‌شده)", "form": "کرم بدن", "volumeMl": 150, "variant": "Hydrasome Body؛ پوست خشک و حساس", "directorySection": "care", "gtinOnLabel": "06262720900532", "reviewNote": "بارکد تجاری و حجم ۱۵۰ میلی‌لیتر از نمای جعبه خوانده شد؛ تصویر اصلی داروکده.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1235942572023122311.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-eye-and-lip-anti-wrinkle-763/cream-actisome-eye-contour-cream-4259", {"brand": "Face Doux Actisome Eye Contour Cream", "brandFa": "کرم دور چشم اکتیزوم فیس دوکس", "labelCompany": "KFZ (سازندهٔ درج‌شده)؛ ATY (سفارش‌دهندهٔ درج‌شده)", "form": "کرم دور چشم", "volumeMl": 15, "variant": "Actisome؛ ۱۵ میلی‌لیتر چاپی", "directorySection": "care", "gtinOnLabel": "06262720900464", "reviewNote": "روی جعبه ۱۵ میلی‌لیتر چاپ شده؛ ۱۵ گرم صفحهٔ فروشنده ثبت نشد.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1652344259202510811.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-men-antiperspirant-733/roll-on-invisible-for-black-and-white-anti-transpirant-for-men-4232", {"brand": "NIVEA MEN Invisible for Black & White Roll-On 48h", "brandFa": "رول ضدعرق مردانه نیوا بلک اند وایت اینویزیبل ۴۸ ساعته", "labelCompany": "Beiersdorf AG (تولیدکنندهٔ درج‌شده)", "form": "رول ضدعرق", "volumeMl": 50, "variant": "MEN؛ Invisible for Black & White؛ 48h", "directorySection": "care", "gtinOnLabel": "00000042240679", "reviewNote": "EAN-8 روی بطری 42240679 و حجم ۵۰ میلی‌لیتر؛ با نسخهٔ بدون MEN و بارکد مستقل اشتباه نشود.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/144454232201853011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-men-antiperspirant-733/stick-invisible-anti-transpirant-for-men-4231", {"brand": "NIVEA MEN Invisible for Black & White Stick 48h", "brandFa": "استیک ضدعرق مردانه نیوا بلک اند وایت اینویزیبل ۴۸ ساعته", "labelCompany": "Beiersdorf AG (تولیدکنندهٔ درج‌شده)", "form": "استیک ضدعرق", "volumeMl": 40, "variant": "MEN؛ Invisible for Black & White؛ 48h", "directorySection": "care", "gtinOnLabel": "00000042217572", "reviewNote": "EAN-8 و ۴۰ میلی‌لیتر روی بسته؛ جدا از رول مردانهٔ ۵۰ میلی‌لیتری.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/181528423120187111.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-women-antiperspirant-576/stick-invisible-anti-transpirant-4230", {"brand": "NIVEA Invisible for Black & White Original Stick 48h", "brandFa": "استیک ضدعرق نیوا بلک اند وایت اوریجینال ۴۸ ساعته", "labelCompany": "Beiersdorf AG (تولیدکنندهٔ درج‌شده)", "form": "استیک ضدعرق", "volumeMl": 40, "variant": "Original؛ 48h؛ بستهٔ بدون نشان MEN", "directorySection": "care", "gtinOnLabel": "00000042216780", "reviewNote": "EAN-8 و ۴۰ میلی‌لیتر روی بسته؛ جدا از استیک مردانه و رول اوریجینال.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1039414230201852911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-shaving-foam-and-gel-923/foam-sensitive-shaving-foam-4229", {"brand": "NIVEA MEN Sensitive Shaving Foam", "brandFa": "فوم اصلاح پوست حساس نیوا من", "labelCompany": "Beiersdorf AG (تولیدکنندهٔ درج‌شده)", "form": "فوم اصلاح", "volumeMl": 200, "variant": "Sensitive؛ ۲۰۰ میلی‌لیتر و وزن ۱۹۳ گرم، هر دو چاپ‌شده", "directorySection": "care", "gtinOnLabel": "04005808817207", "reviewNote": "حجم و بارکد تجاری از همان قوطی خوانده شد؛ با ژل اصلاح اشتباه نشود.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1556354229201853011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-oily-skin-sunscreen-58/lotion-total-sunblock-lotion-spf30-hydroderm-4137", {"brand": "Hydroderm Total Sunblock Lotion Oil Free SPF 30", "brandFa": "لوسیون ضدآفتاب فاقد چربی هیدرودرم SPF 30", "labelCompany": "پارس حیان (نام سازنده روی بسته)", "form": "لوسیون", "strength": "SPF 30", "packCount": 1, "variant": "فاقد چربی؛ یک تیوب ۷۵ گرمی، وزن چاپی", "directorySection": "care", "gtinOnLabel": "06260147701046", "reviewNote": "پنل همان جعبه بارکد تجاری و وزن ۷۵ گرم را نشان می‌دهد؛ ۷۵ میلی‌لیتر صفحهٔ فروشنده ثبت نشد.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/16533741372025101911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-sunscreen-for-all-skin-types-1379/cream-sunblock-cream-for-men-spf30-4087", {"brand": "Ardene Men Total Sunblock Cream SPF 30", "brandFa": "کرم ضدآفتاب آقایان آردن SPF 30", "labelCompany": "پارس حیان (نام سازنده روی بسته)", "form": "کرم ضدآفتاب", "strength": "SPF 30", "packCount": 1, "variant": "فاقد چربی؛ یک تیوب ۶۰ گرمی، وزن چاپی", "directorySection": "care", "gtinOnLabel": "06260147723055", "reviewNote": "وزن و بارکد از نماهای همین بسته؛ آردن و نه هیدرودرم.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1764340872026111111.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-shaving-foam-and-gel-923/shaving-gel-silver-protect-rasiergel-4227", {"brand": "NIVEA MEN Silver Protect Shaving Gel", "brandFa": "ژل اصلاح سیلور پروتکت نیوا من", "labelCompany": "Beiersdorf AG (نام شرکت روی بسته)", "form": "ژل اصلاح", "volumeMl": 200, "variant": "Silver Protect؛ ژل", "directorySection": "care", "gtinOnLabel": "06009661219688", "reviewNote": "ژل ۲۰۰ میلی‌لیتری از نمای جلو و بارکد تجاری از پشت همان قوطی؛ متمایز از فوم.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/165074227201863011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-shaving-foam-and-gel-923/foam-silver-protect-shaving-foam-4228", {"brand": "NIVEA MEN Silver Protect Shaving Foam", "brandFa": "فوم اصلاح سیلور پروتکت نیوا من", "labelCompany": "Beiersdorf AG (نام شرکت روی بسته)", "form": "فوم اصلاح", "volumeMl": 200, "variant": "Silver Protect؛ فوم، ۱۹۳ گرم و ۲۰۰ میلی‌لیتر هر دو روی بسته", "directorySection": "care", "gtinOnLabel": "04005808540105", "reviewNote": "فوم با عنوان Espuma de afeitar روی نما و حجم ۲۰۰ میلی‌لیتر روی پشت؛ متمایز از ژل.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1521494228201853011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-scrub-and-exfoliating-715/pain-exfoliating-and-scrub-syndet-bar-4100", {"brand": "Fulica Exfoliating & Scrub Syndet Bar 100 g", "brandFa": "پن لایه‌بردار فولیکا ۱۰۰ گرم", "labelCompany": "پارس حیان", "form": "پن شوینده", "variant": "100 g • 1 pack", "packCount": 1, "directorySection": "care", "gtinOnLabel": "06260147730961", "reviewNote": "نام، وزن و بارکد از تصاویر همان بسته تطبیق داده شد. وزن بر حسب گرم است.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/103594100202551711.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-dry-skin-cleaners--35/pain-ultra-rich-cream-bar-with-10-cold-cream-4105", {"brand": "Fulica Ultra Rich Cream Bar 10% Cold Cream 100 g", "brandFa": "پن کرم‌دار فولیکا کلدکرم ۱۰٪ ۱۰۰ گرم", "labelCompany": "پارس حیان", "form": "پن شوینده", "variant": "100 g • 1 pack", "packCount": 1, "directorySection": "care", "gtinOnLabel": "06260147730954", "reviewNote": "نام، وزن و بارکد از تصاویر همان بسته تطبیق داده شد. وزن بر حسب گرم است.", "strength": "10% cold cream", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/104984105202551711.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-female-hygiene-gel-879/gel-intime-genital-cleansing-gel-4131", {"brand": "Hydroderm Lady Intime Genital Cleansing Gel pH 4.5 150 g", "brandFa": "ژل بهداشتی بانوان هیدرودرم لیدی pH ۴٫۵ ۱۵۰ گرم", "labelCompany": "پارس حیان", "form": "ژل بهداشتی", "variant": "150 g • 1 pack", "packCount": 1, "directorySection": "care", "gtinOnLabel": "06260147701510", "reviewNote": "نام، وزن و بارکد از تصاویر همان بسته تطبیق داده شد. وزن بر حسب گرم است.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/17124841312025102011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-face-anti-spot-507/cream-herbal-lightening-cream-for-lady-4133", {"brand": "Hydroderm Lady Herbal Lightening Cream 30 g", "brandFa": "کرم روشن‌کننده گیاهی هیدرودرم لیدی ۳۰ گرم", "labelCompany": "پارس حیان", "form": "کرم", "variant": "30 g • 1 pack", "packCount": 1, "directorySection": "care", "gtinOnLabel": "06260147701541", "reviewNote": "نام، وزن و بارکد از تصاویر همان بسته تطبیق داده شد. وزن بر حسب گرم است.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/16274541332025122211.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-strech-mark-recovery-94/cream-anti-stretch-mark-cream-for-lady-4134", {"brand": "Hydroderm Lady Anti-Stretch Mark Cream 75 g", "brandFa": "کرم ضدترک پوست بدن هیدرودرم لیدی ۷۵ گرم", "labelCompany": "پارس حیان", "form": "کرم", "variant": "75 g • 1 pack", "packCount": 1, "directorySection": "care", "gtinOnLabel": "06260147701534", "reviewNote": "نام، وزن و بارکد از تصاویر همان بسته تطبیق داده شد. وزن بر حسب گرم است.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/177564134202511511.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-menopause-146/tablet-isomax-3103", {"brand": "Isomax Meyer 30 tablets", "brandFa": "ایزومکس مایر ۳۰ قرص", "labelCompany": "Meyer", "form": "قرص", "packCount": 30, "variant": "30 tablets", "directorySection": "nutrition", "gtinOnLabel": "06260966901559", "reviewNote": "نام مایر و تعداد ۳۰ قرص روی جعبه خواناست؛ نام شرکتِ درج‌شده روی بسته، نه تأیید نقش سازنده. داروکده ویتا آریا را فهرست کرده است.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1524153103202381211.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-mask-896/facial-mask-facial-clay-mask-mint-and-lemon-4070", {"brand": "Freeman Mint & Lemon Clay Mask 175 mL", "brandFa": "ماسک خاک رس نعناع و لیمو فریمن ۱۷۵ میلی‌لیتر", "labelCompany": "Freeman Beauty", "form": "ماسک صورت خاک رس", "volumeMl": 175, "packCount": 1, "variant": "Mint & Lemon", "directorySection": "care", "gtinOnLabel": "00072151452991", "reviewNote": "نوع نعناع و لیمو و حجم چاپی ۱۷۵ mL؛ فقط نمای جلوی پاک بسته بازنشر می‌شود.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1340564070201982911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-mask-896/facial-mask-acai-purifying-clay-mask-4082", {"brand": "Freeman Acai Purifying Clay Mask 175 mL", "brandFa": "ماسک تصفیه‌کننده خاک رس آسای فریمن ۱۷۵ میلی‌لیتر", "labelCompany": "Freeman Beauty", "form": "ماسک صورت خاک رس", "volumeMl": 175, "packCount": 1, "variant": "Acai Purifying; listed as super fruit", "directorySection": "care", "gtinOnLabel": "00072151194044", "reviewNote": "نام چاپی Acai Purifying و حجم ۱۷۵ mL مستقل از عنوان فروشگاه؛ فقط نمای جلوی پاک بسته بازنشر می‌شود.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/171342408220181311.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-normal-and-combination-skin-moisturizer-889/cream-aqua-plus-moisture-cream-for-normal-skin-3604", {"brand": "Come On Aqua+ Normal Skin Moisture Ultra Soft Passion Berry 250 mL", "brandFa": "کرم مرطوب‌کننده کامان آکوا پلاس پوست معمولی ۲۵۰ میلی‌لیتر", "labelCompany": "سیلانه سبز", "form": "کرم دست و صورت", "volumeMl": 250, "packCount": 1, "variant": "Normal skin / Passion Berry", "directorySection": "care", "gtinOnLabel": "06260623332870", "reviewNote": "مدل پوست معمولی، برچسب عصاره بری و حجم اسمی ۲۵۰ میلی‌لیتر؛ بارکد مستقل از مدل پوست چرب.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1240583604202422811.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-oily-skin-moisturizer-62/cream-aqua-plus-moisture-cream-for-oily-skin-3612", {"brand": "Come On Aqua+ Oil Free Moisture Ultra Light Argan 250 mL", "brandFa": "کرم مرطوب‌کننده فاقد چربی کامان آکوا پلاس پوست چرب ۲۵۰ میلی‌لیتر", "labelCompany": "سیلانه سبز", "form": "کرم دست و صورت", "volumeMl": 250, "packCount": 1, "variant": "Oily skin / Oil Free / Argan", "directorySection": "care", "gtinOnLabel": "06260623332856", "reviewNote": "مدل پوست چرب فاقد چربی، برچسب آرگان و حجم اسمی ۲۵۰ میلی‌لیتر؛ نه مدل پوست معمولی.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1442493612202422811.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-female-hygiene-gel-879/fluid-femilyane-soothing-moisturising-fluid-ph-8-3072", {"brand": "Femilyane Biorga Soothing Moisturising Fluid pH 8 200 mL", "brandFa": "فلوئید مرطوب‌کننده فمی‌لیان بیورگا pH ۸، ۲۰۰ میلی‌لیتر", "labelCompany": "Biorga", "form": "فلوئید بهداشتی", "volumeMl": 200, "packCount": 1, "variant": "Soothing Moisturising Fluid, pH 8", "directorySection": "care", "gtinOnLabel": "03660398501236", "reviewNote": "فلوئید pH ۸ با چاپ ۲۰۰ میلی‌لیتر؛ نه ژل شوینده pH ۵٫۵. فقط نمای جلو بازنشر شده است.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/153443072201862111.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("medical-equipment-health-pad-76/pad-fever-pad-for-children-3362", {"brand": "Kobayashi Kool n Soothe Fever 4 Cooling Gel Sheets", "brandFa": "پد ژلی خنک‌کننده کودک کول اند سوث کوبایاشی ۴ عدد", "labelCompany": "Kobayashi", "form": "پد ژلی خنک‌کننده", "packCount": 4, "variant": "Children’s cooling gel sheets; historical packaging evidence", "directorySection": "devices", "gtinOnLabel": "04987072033937", "reviewNote": "۴ پد ژلی طبق چاپ کارتن؛ این مدخل هویت بستهٔ قدیمی را ثبت می‌کند و ادعای دارو، مجوز یا موجودی فعلی ندارد.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/124450336220178511.jpg", "alsoObservedInPhoto": true}, "تجهیزات پزشکی"),
  supplement("supplement-algae-974/tablet-chlorella-3606", {"brand": "Far East Microalgae Chlorella 125 Tablets", "brandFa": "کلرلا فار ایست میکروالگی ۱۲۵ قرص", "labelCompany": "Far East Microalgae Ind. Co., Ltd.", "form": "قرص", "packCount": 125, "variant": "Chlorella / 125 tablets", "directorySection": "nutrition", "gtinOnLabel": "04715614004585", "reviewNote": "کلرلا ۱۲۵ قرص روی بطری و نام سازنده روی جعبه؛ ادعاهای بازاریابی بسته به کاتالوگ منتقل نشده‌اند.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1226543606201851711.jpg", "alsoObservedInPhoto": true}),
  supplement("medical-equipment-health-pad-76/pad-migraine-pad-3363", {"brand": "Kobayashi Kool n Soothe Migraine 4 Cooling Gel Sheets", "brandFa": "پد ژلی خنک‌کننده بزرگسال کول اند سوث کوبایاشی ۴ عدد", "labelCompany": "Kobayashi (نام روی بسته)", "form": "پد ژلی خنک‌کننده", "variant": "Adult Migraine cooling gel sheets; historical packaging evidence", "directorySection": "devices", "packCount": 4, "gtinOnLabel": "04987072014103", "reviewNote": "Front identifies the adult Migraine pack with four non-medicinal sheets; distinct from the child Fever pack 3362. Back corroborates identity and printed GTIN; no claim of market availability.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/14379336320199411.jpg", "alsoObservedInPhoto": true}, "تجهیزات پزشکی"),
  supplement("cosmetic-body-anti-spot-421/gel-whitening-gel-for-body-3436", {"brand": "Servina Lightening Gel for Body 75 mL", "brandFa": "ژل روشن‌کننده پوست بدن سروینا ۷۵ میلی‌لیتر", "labelCompany": "Servina (نشان روی بسته)", "form": "ژل موضعی", "variant": "For Body; separate from the groin & armpit version", "directorySection": "care", "volumeMl": 75, "gtinOnLabel": "06261876000202", "reviewNote": "Front tube states For Body and 75 mL; side carton has the same identity and printed GTIN. Not the distinct groin & armpit 75 mL pack.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/122453436201972311.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-face-anti-spot-507/gel-lightening-gel-for-face-3437", {"brand": "Servina Lightening Gel for Face & Neck 50 mL", "brandFa": "ژل روشن‌کننده پوست صورت و گردن سروینا ۵۰ میلی‌لیتر", "labelCompany": "Servina (نشان روی بسته)", "form": "ژل موضعی", "variant": "For Face & Neck", "directorySection": "care", "volumeMl": 50, "gtinOnLabel": "06261876000196", "reviewNote": "Front carton and tube agree on For Face & Neck and 50 mL; side carton has the same identity and printed GTIN.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/108353437202192911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("supplement-multivitamins-970/syrup-mimorange-liquid-5347", {"brand": "MIMorange Liquid Meyer Orange 200 mL", "brandFa": "شربت میم اورنج مایر طعم پرتقال ۲۰۰ میلی‌لیتر", "labelCompany": "Meyer (نشان روی بسته)", "form": "شربت", "variant": "Orange flavor; multivitamin and minerals with selenium", "directorySection": "nutrition", "volumeMl": 200, "gtinOnLabel": "06260966901344", "reviewNote": "Pack front shows Meyer, orange flavor and 200 mL; corresponding gallery panel shows the printed linear product code.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/111637534720253411.jpg", "alsoObservedInPhoto": true}),
  supplement("cosmetic-men-antiperspirant-733/spray-stress-protect-spray-5076", {"brand": "Nivea Men Stress Protect Antiperspirant Spray 150 mL", "brandFa": "اسپری ضدتعریق مردانه نیوآ استرس پروتکت ۱۵۰ میلی‌لیتر", "labelCompany": "Beiersdorf (نام روی بسته)", "form": "اسپری ضدتعریق", "variant": "Stress Protect aerosol spray; distinct from roll-on", "directorySection": "care", "volumeMl": 150, "gtinOnLabel": "04005900274861", "reviewNote": "Stress Protect aerosol front and printed 150 mL and linear code on the same gallery pack. Back contains a unit label and is not shared.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1644105076201871511.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-men-antiperspirant-733/roll-on-stress-protect-transpirant-for-men-5267", {"brand": "Nivea Men Stress Protect Antiperspirant Roll-On 50 mL", "brandFa": "رول ضدتعریق مردانه نیوآ استرس پروتکت ۵۰ میلی‌لیتر", "labelCompany": "Beiersdorf (نام روی بسته)", "form": "رول ضدتعریق", "variant": "Stress Protect roll-on; distinct from aerosol spray", "directorySection": "care", "volumeMl": 50, "gtinOnLabel": "00000042299813", "reviewNote": "Front shows Stress Protect Roll-On, back shows 50 mL and printed EAN-8; keep separate from spray. Back not shared due to unit label.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1044215267201852911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-body-cleaners--65/cream-shampoo-creme-soft-body-shampoo-5268", {"brand": "Nivea Creme Soft Shower Care 250 mL", "brandFa": "شامپو بدن نیوآ کرم سافت ۲۵۰ میلی‌لیتر", "labelCompany": "Beiersdorf (نام روی بسته)", "form": "شامپو بدن", "variant": "Creme Soft; almond oil; Pflegedusche / Douche de Soin", "directorySection": "care", "volumeMl": 250, "gtinOnLabel": "04005900053558", "reviewNote": "Package front and back show Creme Soft and 250 mL; back contains printed product barcode and is not shared due to unit label.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1056155268201852911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-body-cleaners--65/shower-gel-pure-impact-men-body-shampoo-4860", {"brand": "Nivea Men Pure Impact Shower Gel 250 mL", "brandFa": "شامپو بدن مردانه نیوآ پیور ایمپکت ۲۵۰ میلی‌لیتر", "labelCompany": "Beiersdorf (نام روی بسته)", "form": "ژل شست‌وشوی بدن", "variant": "Pure Impact Shower Gel", "directorySection": "care", "volumeMl": 250, "gtinOnLabel": "04005808765560", "reviewNote": "Pure Impact front matches 250 mL rear and linear barcode; back image includes a unit label and is not shared.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/156514860201743011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-eye-cleaners--375/solution-osmopure-cleansing-water-3255", {"brand": "Institut Esthederm Osmoclean Osmopure Cleansing Water 200 mL", "brandFa": "محلول پاک‌کننده اسموپیور استادرم ۲۰۰ میلی‌لیتر", "labelCompany": "Institut Esthederm (نام روی بسته)", "form": "محلول پاک‌کننده", "variant": "Osmoclean Osmopure Face and Eyes Cleansing Water", "directorySection": "care", "volumeMl": 200, "gtinOnLabel": "03461020007986", "reviewNote": "Osmopure front and 200 mL verified; back carries printed linear product GTIN and separate tracking label; retain only front publicly.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/11564132552018102811.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-cleanser-for-all-skin-types-1376/foam-pure-cleansing-foam-3256", {"brand": "Institut Esthederm Osmoclean Pure Cleansing Foam 150 mL", "brandFa": "فوم شوینده پیور اسموکلین استادرم ۱۵۰ میلی‌لیتر", "labelCompany": "Institut Esthederm (نام روی بسته)", "form": "فوم شوینده", "variant": "Osmoclean Pure Cleansing Foam / Mousse Nettoyante Pureté", "directorySection": "care", "volumeMl": 150, "gtinOnLabel": "03461020013178", "reviewNote": "150 mL printed on front; distinct foam pack not the Osmopure solution. Back includes a unit tracking label and is not shared.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/17274332562017113011.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
  supplement("cosmetic-body-lifting-12/cream-bast-shaping-cream-3260", {"brand": "Institut Esthederm Crème Galbante Buste 200 mL", "brandFa": "کرم بدن گالبانت بوست استادرم ۲۰۰ میلی‌لیتر", "labelCompany": "NAOS Institut Esthederm (نام روی جعبه)", "form": "کرم موضعی", "variant": "Crème Galbante Buste / Bust Shaping Cream; historical package evidence", "directorySection": "care", "volumeMl": 200, "gtinOnLabel": "03461020014281", "reviewNote": "Jar front identifies the product; original carton supplies printed barcode. NAOS catalogue corroborates exact matching 200 mL code: https://naos.dam-broadcast.com/medias/domain11863/media100225/67693-wnv5nui120.pdf#page=15 . This is pack identification, not a claim of current Iranian market availability.", "packagePhotoUrl": "https://statics.darukade.com/Images/Products/1259163260201892911.jpg", "alsoObservedInPhoto": true}, "بهداشتی"),
];

export const OBSERVED_CATALOG_ADDITIONS: readonly ObservedCatalogAddition[] = [
  ...GTIN_PHOTO_VERIFIED_LABELS,
  ...SOURCE_CATEGORY_VARIANT_BATCH,
  ...SOURCE_CATEGORY_LEAF_BATCH,
  ...DAROOYAB_PRESENTATION_BATCH,
  ...SOURCE_CATEGORY_GAP_BATCH,
  ...SOURCE_CATEGORY_FOLLOWUP,
  ...darooyabCategorySeeds, ...darukadeCategorySeeds,
  ...darooyab, ...secondDarooyab, ...darukade, ...secondDarukade,
  ...ownedPhotos.map((row) => {
    const extra = CORROBORATED_PHOTOS[row.id.slice('library-photo-'.length)];
    return extra ? { ...row, ...extra, alsoObservedInPhoto: true } : row;
  }),
  ...secondPhotos,
].map((row) => {
  const links = RETAILER_FORM_LISTING_NODES[row.id];
  return links ? { ...row, publicListingNodes: [...new Set([...(row.publicListingNodes ?? []), ...links])] } : row;
});
