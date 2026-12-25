/**
 * Iranian inhaled & nasal spray brand/device directory.
 *
 * Source: راهنمای اسپری‌های استنشاقی و بینی ایران (فایل پیوست کاربر، ۵ جدول: ترکیبی،
 * کورتیکواستروئید دهانی/بینی، آنتی‌کولینرژیک، بتا-۲ آگونیست، پایدارکننده ماست‌سل).
 *
 * Note: Brand availability and device strengths change over time — always confirm
 * the exact device, dose per actuation, and active ingredient on the physical package.
 */

import { normalizeDrugName } from '../../utils/pharmacyLogic';

export type InhalerCategory =
  | 'combination'
  | 'corticosteroid'
  | 'anticholinergic'
  | 'beta2-agonist'
  | 'mast-cell-stabilizer';

export interface IranInhalerEntry {
  id: string;
  category: InhalerCategory;
  genericFa: string;
  genericEn: string;
  devices: string[];
  routesFa: string[];
  brandsAndStrengths: string[];
  notesFa?: string;
}

export const INHALER_CATEGORY_LABELS: Record<InhalerCategory, { fa: string; en: string }> = {
  combination: { fa: 'اسپری‌های ترکیبی', en: 'Combination' },
  corticosteroid: { fa: 'کورتیکواستروئید دهانی / بینی', en: 'Oral / Nasal Steroids' },
  anticholinergic: { fa: 'آنتی‌کولینرژیک', en: 'Anticholinergics' },
  'beta2-agonist': { fa: 'بتا-۲ آگونیست', en: 'Beta-2 Agonists' },
  'mast-cell-stabilizer': { fa: 'پایدارکننده ماست‌سل (ضدآلرژی)', en: 'Mast Cell Stabilizers' },
};

export const IRAN_INHALERS_SOURCE_META = {
  titleFa: 'راهنمای اسپری‌های استنشاقی و بینی ایران',
  titleEn: 'Iranian Inhaled & Nasal Spray Brand/Device Guide',
  noteFa:
    'برندها و دستگاه‌های استنشاقی بازار ایران در طول زمان تغییر می‌کنند؛ پیش از تعویض برند یا آموزش تکنیک، نام ژنریک، دوز هر پاف و نوع دستگاه (MDI / DPI / Nebu) روی جعبه فیزیکی بررسی شود.',
} as const;

export const IRAN_INHALERS: IranInhalerEntry[] = [
  // ======================== 1. COMBINATION ========================
  {
    id: 'comb-salm-flut',
    category: 'combination',
    genericFa: 'سالمترول + فلوتیکازون',
    genericEn: 'Salmeterol + Fluticasone',
    devices: ['MDI', 'DPI'],
    routesFa: ['استنشاقی دهانی'],
    brandsAndStrengths: [
      'MDI: Seretide / Evohaler / Seroflo (25/50، 25/125، 25/250)',
      'Diskus: Seretide (100/50، 250/50، 500/50)',
      'Elpenhaler: Rolenium (250/50، 500/50)',
      'Satika (100/50، 250/50، 500/50)',
    ],
    notesFa: 'پس از استنشاق کورتون، دهان با آب شسته و خارج شود (پیشگیری از برفک دهان).',
  },
  {
    id: 'comb-form-bude',
    category: 'combination',
    genericFa: 'فورمترول + بودزوناید',
    genericEn: 'Formoterol + Budesonide',
    devices: ['DPI'],
    routesFa: ['استنشاقی دهانی'],
    brandsAndStrengths: [
      'Turbuhaler: Symbicort (160/4.5، 320/9)',
      'Miat-Haler: Budeform (160/4.5، 320/9)',
      'Elpenhaler: Pulmoton (200/6، 400/12)',
      'Diventin (320/9)',
    ],
    notesFa: 'در صورت تجویز به عنوان کنترل‌کننده/تسکین‌دهنده (MART)، تکنیک DPI و شستشوی دهان آموزش داده شود.',
  },
  {
    id: 'comb-form-beclo',
    category: 'combination',
    genericFa: 'فورمترول + بکلومتازون',
    genericEn: 'Formoterol + Beclometasone',
    devices: ['DPI'],
    routesFa: ['استنشاقی دهانی'],
    brandsAndStrengths: ['Foster (100/6، 200/6)'],
  },
  {
    id: 'comb-salb-ipra',
    category: 'combination',
    genericFa: 'سالبوتامول + ایپراتروپیوم',
    genericEn: 'Salbutamol + Ipratropium',
    devices: ['DPI', 'Nebu'],
    routesFa: ['استنشاقی دهانی', 'نبولایزر'],
    brandsAndStrengths: ['Duolin', 'Combivent'],
  },
  {
    id: 'comb-salb-beclo',
    category: 'combination',
    genericFa: 'سالبوتامول + بکلومتازون',
    genericEn: 'Salbutamol + Beclometasone',
    devices: ['MDI'],
    routesFa: ['استنشاقی دهانی'],
    brandsAndStrengths: ['Clenil compositum'],
  },
  {
    id: 'comb-form-mome',
    category: 'combination',
    genericFa: 'فورمترول + مومتازون',
    genericEn: 'Formoterol + Mometasone',
    devices: ['MDI'],
    routesFa: ['استنشاقی دهانی'],
    brandsAndStrengths: ['Dulera', 'Zenhale'],
  },

  // ======================== 2. CORTICOSTEROIDS ========================
  {
    id: 'ics-beclo',
    category: 'corticosteroid',
    genericFa: 'بکلومتازون',
    genericEn: 'Beclometasone',
    devices: ['MDI', 'Nebu'],
    routesFa: ['استنشاقی دهانی', 'اسپری بینی'],
    brandsAndStrengths: [
      'دهانی: Clenil، Becotide',
      'بینی: Beconase، Beclorhin',
    ],
  },
  {
    id: 'ics-bude',
    category: 'corticosteroid',
    genericFa: 'بودزوناید',
    genericEn: 'Budesonide',
    devices: ['DPI'],
    routesFa: ['استنشاقی دهانی', 'اسپری بینی'],
    brandsAndStrengths: [
      'دهانی: Pulmicort، Budiair',
      'Turbuhaler: Takavent / Pulmicort',
      'Flexhaler: Budair',
      'بینی: Rhinocort، Budena',
    ],
  },
  {
    id: 'ics-flut-prop',
    category: 'corticosteroid',
    genericFa: 'فلوتیکازون پروپیونات',
    genericEn: 'Fluticasone propionate',
    devices: ['DPI'],
    routesFa: ['استنشاقی دهانی'],
    brandsAndStrengths: [
      'دهانی: Floxitide، Flohale، Fluticapen، Fluticort',
      'Elpenhaler: Fluticapen',
      'Diskus: Floxitide',
    ],
  },
  {
    id: 'ics-flut-furo',
    category: 'corticosteroid',
    genericFa: 'فلوتیکازون فوروآت',
    genericEn: 'Fluticasone furoate',
    devices: ['DPI', 'Nasal'],
    routesFa: ['استنشاقی دهانی', 'اسپری بینی'],
    brandsAndStrengths: [
      'Avamys',
      'بینی (رنگ سبز): Flomist، Flonase، Nasoflo',
    ],
    notesFa: 'در اسپری بینی، نازل را کمی به سمت خارج (دیواره کناری بینی) و دور از تیغه وسط بینی بگیرید.',
  },
  {
    id: 'ics-mome',
    category: 'corticosteroid',
    genericFa: 'مومتازون',
    genericEn: 'Mometasone',
    devices: ['DPI', 'Nasal'],
    routesFa: ['استنشاقی دهانی', 'اسپری بینی'],
    brandsAndStrengths: [
      'دهانی (Twisthaler): Asmanex',
      'بینی: Nasonex، Restanex',
    ],
  },

  // ======================== 3. ANTICHOLINERGICS ========================
  {
    id: 'lama-ipra',
    category: 'anticholinergic',
    genericFa: 'ایپراتروپیوم بروماید',
    genericEn: 'Ipratropium bromide',
    devices: ['MDI', 'Nebu'],
    routesFa: ['استنشاقی دهانی', 'نبولایزر'],
    brandsAndStrengths: ['Ipravent', 'Atrovent'],
  },
  {
    id: 'lama-ipra-salb',
    category: 'anticholinergic',
    genericFa: 'ایپراتروپیوم + سالبوتامول',
    genericEn: 'Ipratropium + Salbutamol',
    devices: ['MDI', 'Nebu'],
    routesFa: ['استنشاقی دهانی', 'نبولایزر'],
    brandsAndStrengths: ['Combivent'],
  },
  {
    id: 'lama-tiotropium',
    category: 'anticholinergic',
    genericFa: 'تیوتروپیوم بروماید',
    genericEn: 'Tiotropium bromide',
    devices: ['DPI'],
    routesFa: ['استنشاقی دهانی'],
    brandsAndStrengths: [
      'Handihaler: Spiriva / Stopiva',
      'Revolizer: Kptiova',
      'Respimat inhaler: Respimat',
    ],
    notesFa: 'کپسول‌های DPI (Handihaler/Revolizer) فقط استنشاق می‌شوند و هرگز نباید بلعیده شوند.',
  },
  {
    id: 'lama-umeclidinium',
    category: 'anticholinergic',
    genericFa: 'یومکلیدینیوم',
    genericEn: 'Umeclidinium',
    devices: ['DPI'],
    routesFa: ['استنشاقی دهانی'],
    brandsAndStrengths: ['Ellipta: Incruse'],
  },
  {
    id: 'lama-umec-vilan',
    category: 'anticholinergic',
    genericFa: 'یومکلیدینیوم + ویلانترول',
    genericEn: 'Umeclidinium + Vilanterol',
    devices: ['DPI'],
    routesFa: ['استنشاقی دهانی'],
    brandsAndStrengths: ['Ellipta: Anoro'],
  },

  // ======================== 4. BETA-2 AGONISTS ========================
  {
    id: 'b2-salbutamol',
    category: 'beta2-agonist',
    genericFa: 'سالبوتامول',
    genericEn: 'Salbutamol',
    devices: ['MDI', 'Nebu', 'Tab', 'Inj', 'Syr'],
    routesFa: ['استنشاقی دهانی', 'نبولایزر', 'خوراکی', 'تزریقی'],
    brandsAndStrengths: ['Ventolin', 'Ventalex (Tab-Inj-Syr-Nebu-MDI)'],
  },
  {
    id: 'b2-isoproterenol',
    category: 'beta2-agonist',
    genericFa: 'ایزوپروترنول',
    genericEn: 'Isoproterenol',
    devices: ['Inj', 'Tab'],
    routesFa: ['تزریقی', 'خوراکی'],
    brandsAndStrengths: ['Isoxopurin', 'Isuprel'],
  },
  {
    id: 'b2-metaproterenol',
    category: 'beta2-agonist',
    genericFa: 'متاپروترنول',
    genericEn: 'Metaproterenol',
    devices: ['Inj', 'Tab'],
    routesFa: ['تزریقی', 'خوراکی'],
    brandsAndStrengths: ['Alupent'],
  },
  {
    id: 'b2-terbutaline',
    category: 'beta2-agonist',
    genericFa: 'تربوتالین',
    genericEn: 'Terbutaline',
    devices: ['Tab', 'Inj', 'DPI'],
    routesFa: ['استنشاقی دهانی', 'خوراکی', 'تزریقی'],
    brandsAndStrengths: ['Bricanyl'],
  },
  {
    id: 'b2-formoterol',
    category: 'beta2-agonist',
    genericFa: 'فورمترول',
    genericEn: 'Formoterol',
    devices: ['DPI'],
    routesFa: ['استنشاقی دهانی'],
    brandsAndStrengths: [
      'Elpenhaler: Formopen',
      'Aerolizer: Foradil / Venidil',
      'Turbuhaler: Oxis',
    ],
    notesFa: 'LABA در آسم نباید به تنهایی و بدون کورتیکواستروئید استنشاقی (ICS) مصرف شود.',
  },
  {
    id: 'b2-salmeterol',
    category: 'beta2-agonist',
    genericFa: 'سالمترول',
    genericEn: 'Salmeterol',
    devices: ['MDI'],
    routesFa: ['استنشاقی دهانی'],
    brandsAndStrengths: ['Serevent', 'Serobid', 'Salmex'],
    notesFa: 'داروی تسکین سریع حمله حاد نیست؛ در آسم باید همراه ICS تجویز شود.',
  },

  // ======================== 5. MAST CELL STABILIZERS ========================
  {
    id: 'mcs-cromolyn',
    category: 'mast-cell-stabilizer',
    genericFa: 'کرومولین سدیم',
    genericEn: 'Cromolyn sodium',
    devices: ['Nebu', 'MDI', 'DPI', 'Nasal', 'Ophthalmic'],
    routesFa: ['استنشاقی دهانی', 'اسپری بینی', 'قطره چشمی'],
    brandsAndStrengths: [
      'MDI: Cromolex',
      'Speed haler / Spin haler: Intal / Cromal',
      'اسپری بینی: Nasocrom / Cosicrom',
      'قطره چشمی: Visocrom / Opticrom / Allegrocrom',
    ],
  },
  {
    id: 'mcs-ketotifen',
    category: 'mast-cell-stabilizer',
    genericFa: 'کتوتیفن',
    genericEn: 'Ketotifen',
    devices: ['Tab', 'Syr', 'Ophthalmic'],
    routesFa: ['خوراکی', 'قطره چشمی'],
    brandsAndStrengths: ['Zaditen (Tab، Syr، Ophtal drop)'],
  },
];

export function searchIranInhalers(
  query: string,
  category: InhalerCategory | 'all' = 'all',
  deviceFilter: string = 'all'
): IranInhalerEntry[] {
  const norm = normalizeDrugName(query);
  const devNorm = deviceFilter.toLowerCase();

  return IRAN_INHALERS.filter((entry) => {
    if (category !== 'all' && entry.category !== category) return false;
    if (
      deviceFilter !== 'all' &&
      !entry.devices.some((d) => d.toLowerCase() === devNorm)
    ) {
      return false;
    }
    if (!norm) return true;
    const haystack = [
      entry.genericFa,
      entry.genericEn,
      ...entry.devices,
      ...entry.routesFa,
      ...entry.brandsAndStrengths,
      entry.notesFa ?? '',
    ]
      .map(normalizeDrugName)
      .join(' ');
    return haystack.includes(norm);
  });
}

export const INHALER_DEVICE_FILTERS = ['all', 'MDI', 'DPI', 'Nebu', 'Nasal', 'Ophthalmic'] as const;
