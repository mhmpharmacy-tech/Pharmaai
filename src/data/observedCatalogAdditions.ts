/** Browse-only identity observations. These records are not imported by the scanner. */
export type CatalogEvidenceSource = 'photo' | 'darooyab' | 'darukade';

export interface ObservedCatalogAddition {
  id: string;
  source: CatalogEvidenceSource;
  alsoObservedInPhoto?: boolean;
  sourceUrl?: string;
  productType: 'دارو' | 'مکمل';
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

const supplement = (slug: string, fact: Fact): ObservedCatalogAddition => ({
  ...fact, id: 'library-darukade-' + slug.slice(slug.lastIndexOf('-') + 1), source: 'darukade',
  productType: 'مکمل', sourceUrl: `https://darukade.com/products/${slug}`,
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
    alsoObservedInPhoto: true, reviewNote: 'غلظت از عکس خوانده نشد و دو عنوان دارویاب ناسازگارند؛ غلظت ثبت نشد.' }),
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
    labelCompany: 'بنیان سلامت کسری', form: 'قطره', volumeMl: 30, ingredient: 'آهن لیپوزومال' }),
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
    reviewNote: 'غلظت در نمای خوانای عکس دیده نشد.' }),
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
  photo('parakid-100-15','دارو', { brand: 'ParaKid', brandFa: 'پاراکید', ingredient: 'Acetaminophen', form: 'قطره خوراکی سوسپانسیون',
    strength: '100 mg/mL', volumeMl: 15 }),
  photo('nolpaza-40','دارو', { brand: 'Nolpaza', brandFa: 'نولپازا', ingredient: 'Pantoprazole',
    form: 'قرص روکش‌روده‌ای', strength: '40 mg', variant: '۲۸ قرص' }),
  photo('erythromycin-topical-2-60','دارو', { brand: 'Erythromycin Topical Solution', brandFa: 'اریترومایسین محلول موضعی',
    ingredient: 'Erythromycin', form: 'محلول موضعی', strength: '2%', volumeMl: 60 }),
  photo('erythromycin-topical-4-60','دارو', { brand: 'Erythromycin Topical Solution', brandFa: 'اریترومایسین محلول موضعی',
    ingredient: 'Erythromycin', form: 'محلول موضعی', strength: '4%', volumeMl: 60 }),
  photo('minoxidil-topical-2-60','دارو', { brand: 'Minoxidil Topical Solution', brandFa: 'ماینوکسیدیل محلول موضعی',
    ingredient: 'Minoxidil', form: 'محلول موضعی', strength: '2%', volumeMl: 60 }),
  photo('dalazan-1-60','دارو', { brand: 'Dalazan', brandFa: 'دالازان', labelCompany: 'بهوزان',
    ingredient: 'Clindamycin', form: 'محلول موضعی', strength: '1%', volumeMl: 60 }),
  photo('feroglobin-plus-liquid','مکمل', { brand: 'Feroglobin Plus Liquid', brandFa: 'فروگلوبین پلاس لیکوئید',
    labelCompany: 'Vitabiotics', form: 'مایع خوراکی',
    reviewNote: 'بستهٔ پلاس با فروگلوبین ب۱۲ مجاور یکی نیست؛ حجم از خود بستهٔ پلاس خوانده نشد.' }),
  ...fefolVariants.map(([id,variant]) => photo('fefol-kids-'+id,'مکمل', {
    brand: 'Fefol Kids Liposomal Iron', brandFa: 'ففول کیدز آهن لیپوزومال', form: 'مایع خوراکی',
    ingredient: 'آهن لیپوزومال', variant,
  })),
];

export const OBSERVED_CATALOG_ADDITIONS: readonly ObservedCatalogAddition[] = [...darooyab, ...darukade, ...ownedPhotos];
