import darooyabIndex from './sourceCategories/darooyab.json';
import darukadeCare from './sourceCategories/darukade-care.json';
import darukadeChildren from './sourceCategories/darukade-children.json';
import darukadeDevices from './sourceCategories/darukade-devices.json';
import darukadeNutrition from './sourceCategories/darukade-nutrition.json';
import darukadeSports from './sourceCategories/darukade-sports.json';
import { OBSERVED_CATALOG_ADDITIONS } from './observedCatalogAdditions';
import { DAROOYAB_RECOGNITION_PRODUCTS } from './darooyabRecognitionBatch';

export type DirectorySource = 'darooyab' | 'darukade';

export interface DirectoryNode {
  id: string;
  parentId: string | null;
  source: DirectorySource;
  label: string;
  labelEn?: string;
  url: string;
}

export interface DirectoryProduct {
  id: string;
  source: DirectorySource;
  title: string;
  brand: string;
  form: string;
  url: string;
  strength?: string;
  volumeMl?: number;
  variant?: string;
}

export const OBSERVED_DIRECTORY_DATE = '2026-12-19';

const DaroUrl = 'https://www.darooyab.ir/';
const DaruUrl = 'https://darukade.com/';

function linkOnSite(path: string, origin: string): string {
  const u = new URL(path, origin);
  if (!path.startsWith('/') || path.startsWith('//') || u.origin !== new URL(origin).origin
    || u.username || u.password) throw new Error('Unsupported directory URL');
  return u.href;
}

function readDarooyab(raw: Array<Array<string | number>>): DirectoryNode[] {
  return raw.map(([id, label, labelEn]) => ({
    id: 'dy-' + id, parentId: null, source: 'darooyab',
    label: String(label), labelEn: String(labelEn), url: linkOnSite('/DrugGroups/' + id, DaroUrl),
  }));
}
function readDarukade(raw: Array<Array<string | number | null>>): DirectoryNode[] {
  return raw.map(([id, parent, label, link]) => ({
    id: 'dk-' + id, parentId: parent === null ? null : 'dk-' + parent, source: 'darukade',
    label: String(label), url: linkOnSite(String(link), DaruUrl),
  }));
}

export const SOURCE_CATEGORIES: Record<DirectorySource, readonly DirectoryNode[]> = {
  darooyab: readDarooyab(darooyabIndex),
  darukade: readDarukade([...darukadeCare, ...darukadeNutrition, ...darukadeSports, ...darukadeChildren, ...darukadeDevices]),
};
const ALL = [...SOURCE_CATEGORIES.darooyab, ...SOURCE_CATEGORIES.darukade];
const BY_ID = new Map(ALL.map((n) => [n.id, n]));

export function directoryAncestors(id: string): DirectoryNode[] {
  const seen = new Set([id]);
  const out: DirectoryNode[] = [];
  let active = BY_ID.get(id);
  while (active?.parentId && !seen.has(active.parentId)) {
    seen.add(active.parentId);
    active = BY_ID.get(active.parentId);
    if (active) out.push(active);
  }
  return out.reverse();
}

const DAROOYAB_GENERIC_GROUP: Readonly<Record<string, number>> = {
  acetaminophen: 1, clindamycin: 3, metformin: 5, 'sodium valproate': 6,
  nystatin: 7, ketoconazole: 7, allopurinol: 8, bilastine: 9, desloratadine: 9,
  sumatriptan: 11, oseltamivir: 15, haloperidol: 16, salbutamol: 19, 'bempedoic acid + ezetimibe': 20,
  'selenium sulfide': 26, minoxidil: 26, ondansetron: 31, pantoprazole: 31, esomeprazole: 31, metoclopramide: 31,
  'levothyroxine sodium': 50,
  albendazole: 2, mebendazole: 2, escitalopram: 4, fluoxetine: 4, hydroxychloroquine: 10,
  dicyclomine: 12, metronidazole: 14, albumin: 17, alendronate: 18, teriparatide: 18,
  budesonide: 24, clobetasol: 24, acetylcysteine: 25, bromhexine: 25, 'levodopa-c': 28,
  'sodium chloride inf': 29, desmopressin: 33, azathioprine: 34, 'lidocaine-local': 35,
  baclofen: 36, calcitriol: 39, 'contraceptive ld': 46, 'immune globulin intravenous': 51,
  'silybum marianum': 52, donepezil: 54, pramipexole: 55, brimonidine: 56, tamsulosin: 57,
  'saccharomyces boulardii': 60,
};

function groupFromPath(path: string): string | undefined {
  return path.replace(/\/$/, '').match(/-(\d+)$/)?.[1];
}

function darukadeSelector(node: DirectoryNode): { groups: readonly string[]; type?: string } | undefined {
  const url = new URL(node.url);
  // These are exact public group selectors. Do not equate tags/brands/promotional URLs
  // with product records when no export records their membership.
  if (!url.pathname.startsWith('/products')
      || [...url.searchParams.keys()].some((key) => !['g', 'ty', 'p'].includes(key))) return;
  const qs = url.searchParams.get('g');
  const group = url.pathname !== '/products' ? groupFromPath(url.pathname) : undefined;
  const groups = qs?.split(',').filter((g) => /^\d+$/.test(g)) ?? (group ? [group] : []);
  if (!groups.length) return;
  const type = url.searchParams.get('ty') ?? undefined;
  if (type && type !== '68' && type !== '71') return;
  return { groups, type };
}

export function sellerGroupOfProduct(sourceUrl: string): string | undefined {
  const parts = new URL(sourceUrl).pathname.split('/').filter(Boolean);
  return parts[0] === 'products' && parts.length === 3 ? groupFromPath(parts[1]) : undefined;
}

const rowsByNode = new Map<string, Map<string, DirectoryProduct>>();
function addAt(id: string, product: DirectoryProduct): void {
  if (!BY_ID.has(id)) return;
  for (const key of [id, ...directoryAncestors(id).map((n) => n.id)]) {
    const rows = rowsByNode.get(key) ?? new Map<string, DirectoryProduct>();
    rows.set(product.id, product);
    rowsByNode.set(key, rows);
  }
}
function attachDarooyab(product: DirectoryProduct, ingredient?: string): void {
  const group = ingredient ? DAROOYAB_GENERIC_GROUP[ingredient.trim().toLowerCase()] : undefined;
  if (group !== undefined) addAt('dy-' + group, product);
}

const SELECTORS_BY_GROUP = new Map<string, Array<{ id: string; type?: string }>>();
for (const node of SOURCE_CATEGORIES.darukade) {
  const selector = darukadeSelector(node);
  if (!selector) continue;
  for (const group of new Set(selector.groups)) {
    const rows = SELECTORS_BY_GROUP.get(group) ?? [];
    rows.push({ id: node.id, type: selector.type });
    SELECTORS_BY_GROUP.set(group, rows);
  }
}

for (const row of OBSERVED_CATALOG_ADDITIONS) {
  if ((row.source !== 'darooyab' && row.source !== 'darukade') || !row.sourceUrl) continue;
  const item: DirectoryProduct = {
    id:row.id, source:row.source, title:row.brandFa, brand:row.brand,
    form:row.form, strength:row.strength, volumeMl:row.volumeMl, variant:row.variant, url:row.sourceUrl,
  };
  if (row.source === 'darooyab') {
    if (row.martindaleGroup !== undefined) addAt('dy-' + row.martindaleGroup, item);
    else attachDarooyab(item, row.ingredient);
    continue;
  }
  const group = sellerGroupOfProduct(row.sourceUrl);
  const forcedDepartment = row.directorySection ?? 'children'; // all earlier seller batches were from the child categories.
  const rootBySection = { care:'dk-1', nutrition:'dk-2', sports:'dk-6', children:'dk-3', devices:'dk-4' } as const;
  addAt(rootBySection[forcedDepartment], item);
  if (row.productType === 'مکمل') addAt('dk-2', item);
  for (const id of row.publicListingNodes ?? []) {
    if (BY_ID.get(id)?.source === 'darukade') addAt(id, item);
  }
  if (!group) continue;
  const formType = row.form === 'شربت' ? '68' : /قطره/.test(row.form) ? '71' : undefined;
  for (const s of SELECTORS_BY_GROUP.get(group) ?? []) {
    if (!s.type || s.type === formType) addAt(s.id, item);
  }
}

for (const row of DAROOYAB_RECOGNITION_PRODUCTS) {
  attachDarooyab({
    id:row.id, source:'darooyab', title:row.brandFa ?? row.brand, brand:row.brand,
    form:row.form, strength:row.strengthLabel, volumeMl:row.packageVolumeMl, url:row.sourceUrl,
  }, row.genericName);
}

export function productsForDirectoryNode(id: string): DirectoryProduct[] {
  return [...(rowsByNode.get(id)?.values() ?? [])];
}
export function localDirectoryCount(id: string): number {
  return rowsByNode.get(id)?.size ?? 0;
}
export function directoryCoverage(source: DirectorySource) {
  const nodes = SOURCE_CATEGORIES[source];
  const productIds = new Set<string>();
  let withLocal = 0;
  let leaves = 0;
  const parents = new Set(nodes.map((n) => n.parentId));
  for (const n of nodes) {
    if (!parents.has(n.id)) leaves++;
    const rows = rowsByNode.get(n.id);
    if (rows?.size) {
      withLocal++;
      for (const key of rows.keys()) productIds.add(key);
    }
  }
  return { entries: nodes.length, roots:nodes.filter((n) => !n.parentId).length, leaves,
    withLocal, noLocal: nodes.length - withLocal, uniqueLocalReferences: productIds.size };
}
