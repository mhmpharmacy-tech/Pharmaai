import darooyabIndex from '../data/sourceCategories/darooyab.json';
import type { ObservedCatalogAddition } from '../data/observedCatalogAdditions';

export type FormGroupId =
  | 'tablet'
  | 'capsule'
  | 'syrup_liquid'
  | 'drops'
  | 'sachet_powder'
  | 'injectable'
  | 'topical'
  | 'spray_inhaler'
  | 'shampoo_wash'
  | 'hygiene_care'
  | 'device'
  | 'other';

export type PhotoFilterMode = 'all' | 'with-photo' | 'no-photo';

export interface CategoryAssignment {
  id: string;
  label: string;
  kind: 'martindale' | 'section' | 'type';
}

export interface CategoryOption {
  id: string;
  label: string;
  kind: CategoryAssignment['kind'];
  count: number;
}

export interface FormOption {
  id: FormGroupId;
  label: string;
  count: number;
}

const DAROOYAB_GROUP_LABELS = new Map<number, string>(
  (darooyabIndex as Array<[number, string, string]>).map(([id, label]) => [id, String(label).trim()]),
);

const SECTION_LABELS: Record<NonNullable<ObservedCatalogAddition['directorySection']>, string> = {
  care: 'آرایشی و بهداشتی',
  nutrition: 'مکمل غذایی و کمک درمانی',
  sports: 'مکمل ورزشی',
  children: 'مادر و کودک',
  devices: 'تجهیزات پزشکی و ارتوپدی',
};

// Known ingredient -> Darooyab Martindale group mapping for non-indexed entries (e.g., photo-observed drugs).
const INGREDIENT_TO_MARTINDALE: Readonly<Record<string, number>> = {
  acetaminophen: 1,
  ibuprofen: 1,
  diclofenac: 1,
  naproxen: 1,
  meloxicam: 1,
  celecoxib: 1,
  indomethacin: 1,
  'mefenamic acid': 1,
  albendazole: 2,
  mebendazole: 2,
  amoxicillin: 3,
  azithromycin: 3,
  clindamycin: 3,
  erythromycin: 3,
  'erythromycin (topical)': 3,
  escitalopram: 4,
  fluoxetine: 4,
  metformin: 5,
  'sodium valproate': 6,
  gabapentin: 6,
  pregabalin: 6,
  levetiracetam: 6,
  lamotrigine: 6,
  carbamazepine: 6,
  topiramate: 6,
  nystatin: 7,
  ketoconazole: 7,
  clotrimazole: 7,
  allopurinol: 8,
  colchicine: 8,
  febuxostat: 8,
  bilastine: 9,
  desloratadine: 9,
  loratadine: 9,
  hydroxychloroquine: 10,
  sumatriptan: 11,
  rizatriptan: 11,
  zolmitriptan: 11,
  dicyclomine: 12,
  hyoscine: 12,
  metronidazole: 14,
  tinidazole: 14,
  oseltamivir: 15,
  acyclovir: 15,
  valacyclovir: 15,
  haloperidol: 16,
  quetiapine: 16,
  risperidone: 16,
  olanzapine: 16,
  zolpidem: 16,
  alprazolam: 16,
  clonazepam: 16,
  albumin: 17,
  alendronate: 18,
  teriparatide: 18,
  salbutamol: 19,
  'bempedoic acid + ezetimibe': 20,
  budesonide: 24,
  clobetasol: 24,
  prednisolone: 24,
  dexamethasone: 24,
  betamethasone: 24,
  hydrocortisone: 24,
  mometasone: 24,
  acetylcysteine: 25,
  bromhexine: 25,
  ambroxol: 25,
  guaifenesin: 25,
  dextromethorphan: 25,
  diphenhydramine: 25,
  'selenium sulfide': 26,
  minoxidil: 26,
  'zinc oxide': 26,
  'levodopa-c': 28,
  'sodium chloride inf': 29,
  ondansetron: 31,
  pantoprazole: 31,
  esomeprazole: 31,
  omeprazole: 31,
  metoclopramide: 31,
  desmopressin: 33,
  azathioprine: 34,
  lidocaine: 35,
  'lidocaine-local': 35,
  baclofen: 36,
  methocarbamol: 36,
  tizanidine: 36,
  calcitriol: 39,
  cholecalciferol: 39,
  'vitamin d3': 39,
  'vitamin e': 39,
  permethrin: 43,
  'contraceptive ld': 46,
  orlistat: 49,
  'levothyroxine sodium': 50,
  'immune globulin intravenous': 51,
  'silybum marianum': 52,
  donepezil: 54,
  memantine: 54,
  rivastigmine: 54,
  pramipexole: 55,
  ropinirole: 55,
  brimonidine: 56,
  tamsulosin: 57,
  'saccharomyces boulardii': 60,
};

export const FORM_GROUP_LABELS: Record<FormGroupId, string> = {
  tablet: 'قرص',
  capsule: 'کپسول',
  syrup_liquid: 'شربت و محلول خوراکی',
  drops: 'قطره',
  sachet_powder: 'ساشه و پودر',
  injectable: 'تزریقی و ویال',
  topical: 'کرم، پماد و ژل',
  spray_inhaler: 'اسپری و استنشاقی',
  shampoo_wash: 'شامپو و شوینده',
  hygiene_care: 'لوازم بهداشتی',
  device: 'تجهیزات و ارتوپدی',
  other: 'سایر',
};

export function getPrimaryCategory(row: ObservedCatalogAddition): CategoryAssignment {
  if (row.martindaleGroup !== undefined) {
    const label = DAROOYAB_GROUP_LABELS.get(row.martindaleGroup);
    if (label) {
      return { id: `dy-${row.martindaleGroup}`, label, kind: 'martindale' };
    }
  }

  const ingredientKey = row.ingredient?.trim().toLowerCase();
  if (ingredientKey && (row.source === 'darooyab' || row.productType === 'دارو')) {
    const groupId = INGREDIENT_TO_MARTINDALE[ingredientKey];
    if (groupId !== undefined) {
      const label = DAROOYAB_GROUP_LABELS.get(groupId);
      if (label) return { id: `dy-${groupId}`, label, kind: 'martindale' };
    }
  }

  if (row.directorySection) {
    return {
      id: `sec-${row.directorySection}`,
      label: SECTION_LABELS[row.directorySection],
      kind: 'section',
    };
  }

  if (row.source === 'darukade') {
    if (row.productType === 'مکمل') {
      return { id: 'sec-nutrition', label: SECTION_LABELS.nutrition, kind: 'section' };
    }
    if (row.productType === 'تجهیزات پزشکی') {
      return { id: 'sec-devices', label: SECTION_LABELS.devices, kind: 'section' };
    }
    return { id: 'sec-children', label: SECTION_LABELS.children, kind: 'section' };
  }

  return { id: `type-${row.productType}`, label: row.productType, kind: 'type' };
}

export function getFormGroup(row: ObservedCatalogAddition): FormGroupId {
  const form = row.form.toLowerCase();
  if (/قرص/.test(form)) return 'tablet';
  if (/کپسول|سافت[\s‌]*ژل/.test(form)) return 'capsule';
  if (/قطره/.test(form)) return 'drops';
  if (/شربت|سوسپانسیون|الگزیر|محلول خوراکی|مایع خوراکی/.test(form)) return 'syrup_liquid';
  if (/ساشه|پودر|گرانول/.test(form)) return 'sachet_powder';
  if (/آمپول|ویال|سرنگ|تزریق|انفوزیون/.test(form)) return 'injectable';
  if (/اسپری|استنشاق|افشانه/.test(form)) return 'spray_inhaler';
  if (/کرم|پماد|ژل|لوسیون|بالم|روغن|سرم|فوم|ماسک/.test(form)) return 'topical';
  if (/شامپو|شوینده|صابون|میسلار|تونر|پاک[\s‌]*کننده|اسکراب|نرم[\s‌]*کننده/.test(form)) return 'shampoo_wash';
  if (/مسواک|خمیر[\s‌]*دندان|نخ[\s‌]*دندان|پوشک|شیشه[\s‌]*شیر|سرشیشه|پستانک|آدامس|برس|ضد[\s‌]*تعریق|رول/.test(form)) return 'hygiene_care';
  if (row.productType === 'تجهیزات پزشکی' || /دستگاه|ارتوپد|ساپورت|گرمکن|بالش|جوراب|ترازو|فشار|دماسنج|شیردوش|اکسیمتر/.test(form)) {
    return 'device';
  }
  return 'other';
}

export function buildCategoryOptions(rows: readonly ObservedCatalogAddition[]): CategoryOption[] {
  const map = new Map<string, CategoryOption>();
  for (const row of rows) {
    const cat = getPrimaryCategory(row);
    const existing = map.get(cat.id);
    if (existing) {
      existing.count++;
    } else {
      map.set(cat.id, { ...cat, count: 1 });
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'fa'));
}

export function buildFormOptions(rows: readonly ObservedCatalogAddition[]): FormOption[] {
  const counts = new Map<FormGroupId, number>();
  for (const row of rows) {
    const g = getFormGroup(row);
    counts.set(g, (counts.get(g) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([id, count]) => ({ id, label: FORM_GROUP_LABELS[id], count }))
    .sort((a, b) => b.count - a.count);
}

export function getAhfsSummary(row: ObservedCatalogAddition): string | undefined {
  if (!row.reviewNote?.startsWith('طبقه‌بندی AHFS دارویاب:')) return undefined;
  return row.reviewNote.replace('طبقه‌بندی AHFS دارویاب:', '').trim();
}
