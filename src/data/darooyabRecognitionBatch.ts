import type { IranianMarketProduct, PackagingForm } from './iranManufacturerProducts';

export const DAROOYAB_RECOGNITION_OBSERVED_AT = '2026-12-19';

interface DarooyabRecognitionFact {
  /** Directory B-key; not an IFDA IRC and not evidence of a distinct SKU. */
  directoryId: string;
  sourceSlug: string;
  brand: string;
  brandFa: string;
  genericName: string;
  genericNameFa: string;
  strength: string;
  form: PackagingForm;
  manufacturerAsListed: string;
  /** Exact alternate labels confirmed by the company source, never guessed. */
  manufacturerAliases?: readonly string[];
  packageVolumeMl?: number;
  formAsListed?: PackagingForm;
  companyPackshot?: { page: string; url: string; review: 'front-label-candidate-only' };
}

const abidi = 'داروسازی دکتر عبیدی';
const actover = 'داروسازی اکتوورکو';
const ofogh = 'افق تولید دارو پارس';
const abidiAliases = ['abidi', 'dr abidi', 'dr abidi pharmaceuticals', abidi] as const;
const bilateral = { genericName: 'Bilastine', genericNameFa: 'بیلاستین', strength: '20 mg', form: 'tablet' } as const;

export const DAROOYAB_RECOGNITION_FACTS: readonly DarooyabRecognitionFact[] = [
  { ...bilateral, directoryId: '2956227194610837', sourceSlug: 'REMYAL-20-mg-Tablet',
    brand: 'Remyal', brandFa: 'رمیال', manufacturerAsListed: 'داروسازی آنوشا' },
  { ...bilateral, directoryId: '1478371946150778', sourceSlug: 'BILATENIX-20-mg-Tablet',
    brand: 'Bilatenix', brandFa: 'بیلاتنیکس', manufacturerAsListed: 'داروسازی کوشان فارمد' },
  { ...bilateral, directoryId: '4118374237437582', sourceSlug: 'BILASTIN-ACTOVER-20-mg-Tablet',
    brand: 'Bilastin Actover', brandFa: 'بیلاستین اکتوور', manufacturerAsListed: actover },
  { ...bilateral, directoryId: '4782371125199616', sourceSlug: 'BILASTA-20-mg-Tablet',
    brand: 'Bilasta', brandFa: 'بیلاستا', manufacturerAsListed: ofogh },
  { ...bilateral, directoryId: '8500964463061029', sourceSlug: 'ACTOBILAST-20-mg-Tablet',
    brand: 'Actobilast', brandFa: 'اکتوبیلاست', manufacturerAsListed: actover },
  { ...bilateral, directoryId: '9023633174522451', sourceSlug: 'ZIVERIA-20-mg-Tablet',
    brand: 'Ziveria', brandFa: 'زیوریا', manufacturerAsListed: abidi, manufacturerAliases: abidiAliases,
    companyPackshot:{ page:'https://abidipharma.com/product/ziveria/',
      url:'https://abidipharma.com/wp-content/uploads/2025/12/ziveria-tablet.jpg', review:'front-label-candidate-only' } },
  { directoryId: '2578546620312555', sourceSlug: 'Bilasta-2-5-mg-ml-120-ml-Syrup',
    brand: 'Bilasta', brandFa: 'بیلاستا', genericName: 'Bilastine', genericNameFa: 'بیلاستین', strength: '2.5 mg/mL',
    form: 'syrup', packageVolumeMl: 120, manufacturerAsListed: ofogh },
  { directoryId: '9891760725815096', sourceSlug: 'ZIVERIA-KIDS-2-5-mg-1mL-120-ml-Syrup',
    brand: 'Ziveria Kids', brandFa: 'زیوریا کودکان', genericName: 'Bilastine', genericNameFa: 'بیلاستین', strength: '2.5 mg/mL',
    form: 'oral-solution', formAsListed: 'syrup', packageVolumeMl: 120, manufacturerAsListed: abidi, manufacturerAliases: abidiAliases,
    // DarooYab calls this syrup, while the actual front label says Oral Solution.
    companyPackshot:{ page:'https://abidipharma.com/product/ziveria-kids/',
      url:'https://abidipharma.com/wp-content/uploads/2025/12/Ziveria1.jpg', review:'front-label-candidate-only' } },
  { directoryId: '4334753132724492', sourceSlug: 'NEOTADIN-2-5MG-5ML-Syrup',
    brand: 'Neotadin', brandFa: 'نئوتادین', genericName: 'Desloratadine', genericNameFa: 'دسلوراتادین', strength: '2.5 mg/5 mL',
    form: 'syrup', manufacturerAsListed: abidi, manufacturerAliases: abidiAliases },
  { directoryId: '7034909712159006', sourceSlug: 'NEOTADIN-5-MG-Tablet',
    brand: 'Neotadin', brandFa: 'نئوتادین', genericName: 'Desloratadine', genericNameFa: 'دسلوراتادین', strength: '5 mg',
    form: 'tablet', manufacturerAsListed: abidi, manufacturerAliases: abidiAliases,
    companyPackshot:{ page:'https://abidipharma.com/product/neotadin/',
      url:'https://abidipharma.com/wp-content/uploads/2019/08/Neotadin-5-EN.jpg', review:'front-label-candidate-only' } },
  { directoryId: '6903137660743446', sourceSlug: 'ZYLICUT-DUO-180-10-mg-Tablet',
    brand: 'Zylicut Duo', brandFa: 'زیلیکات دو', genericName: 'Bempedoic acid + Ezetimibe', genericNameFa: 'بمپدوئیک اسید + ازتیمایب', strength: '180/10 mg',
    form: 'tablet', manufacturerAsListed: 'درمان یاب دارو' },
  { directoryId: '9110761793719412', sourceSlug: 'QREXICA-PLUS-180-10-mg-Tablet',
    brand: 'Qrexica Plus', brandFa: 'کیورکسیکا پلاس', genericName: 'Bempedoic acid + Ezetimibe', genericNameFa: 'بمپدوئیک اسید + ازتیمایب', strength: '180/10 mg',
    form: 'tablet', manufacturerAsListed: abidi, manufacturerAliases: abidiAliases },
];

export const DAROOYAB_RECOGNITION_PRODUCTS: readonly IranianMarketProduct[] = DAROOYAB_RECOGNITION_FACTS.map((row) => ({
  id: 'darooyab-b-' + row.directoryId,
  brand: row.brand, brandFa: row.brandFa, genericName: row.genericName,
  strengthLabel: row.strength, form: row.form, manufacturerId: 'directory-only',
  listedManufacturer: row.manufacturerAsListed,
  exactManufacturerAliases: row.manufacturerAliases ?? [row.manufacturerAsListed],
  packageVolumeMl: row.packageVolumeMl,
  sourceUrl: 'https://www.darooyab.ir/B-' + row.directoryId + '/' + row.sourceSlug,
  externalPhotoPageUrl: row.companyPackshot?.page,
  sourceTier: 'darooyab-public-fact',
  sourceYear: 2026,
  registration: { status: 'not-verified' },
  packageImage: { status: 'missing-authorized-image' },
}));
