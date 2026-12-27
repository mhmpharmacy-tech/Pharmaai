import type { FormularyDrugRecord } from '../data/localDrugFormulary';
import type { ObservedCatalogAddition } from '../data/observedCatalogAdditions';
import { effectivePackageForm } from './dosageFormEvidence';
import {monographPresentationMatches} from './monographVariantEvidence';
import { isVerifiedCataloguePhotoUrl } from './cataloguePhotoSources';
import { equivalentStrength } from './strictStrength';
import { normalizeSearchText } from './localDrugSearch';

export type PackageSortMode = 'default' | 'fa-asc' | 'en-asc' | 'company-asc' | 'pack-desc';
export type ClinicalSortMode = 'default' | 'fa-asc' | 'en-asc' | 'high-alert-first' | 'most-rules';

export type ClinicalFormGroup =
  | 'all'
  | 'tablet'
  | 'capsule'
  | 'injectable'
  | 'liquid'
  | 'drops'
  | 'topical'
  | 'inhaler_spray'
  | 'suppository'
  | 'other';

export interface ClinicalFormOption {
  id: ClinicalFormGroup;
  labelFa: string;
  labelEn: string;
}

export const CLINICAL_FORM_OPTIONS: readonly ClinicalFormOption[] = [
  { id: 'all', labelFa: 'همه اشکال دارویی', labelEn: 'All forms' },
  { id: 'tablet', labelFa: 'قرص', labelEn: 'Tablet' },
  { id: 'capsule', labelFa: 'کپسول / پرل', labelEn: 'Capsule / Softgel' },
  { id: 'injectable', labelFa: 'آمپول / ویال / قلم', labelEn: 'Injectable / Pen' },
  { id: 'liquid', labelFa: 'شربت / سوسپانسیون / محلول', labelEn: 'Syrup / Suspension' },
  { id: 'drops', labelFa: 'قطره', labelEn: 'Drops' },
  { id: 'topical', labelFa: 'کرم / پماد / ژل موضعی', labelEn: 'Topical Cream / Gel' },
  { id: 'inhaler_spray', labelFa: 'اسپری / استنشاقی', labelEn: 'Inhaler / Spray' },
  { id: 'suppository', labelFa: 'شیاف / اویول', labelEn: 'Suppository' },
  { id: 'other', labelFa: 'سایر اشکال', labelEn: 'Other' },
];

export const STORAGE_KEY_PACKAGE_BOOKMARKS = 'mano_saved_packages_v1';
export const STORAGE_KEY_CLINICAL_BOOKMARKS = 'mano_saved_clinical_drugs_v1';

const SALT_WORDS = new Set([
  'sodium',
  'potassium',
  'calcium',
  'hydrochloride',
  'hcl',
  'sulfate',
  'sulphate',
  'maleate',
  'tartrate',
  'fumarate',
  'mesylate',
  'besylate',
  'besilate',
  'succinate',
  'phosphate',
  'acetate',
  'disodium',
  'axetil',
  'medoxomil',
  'nitrate',
  'citrate',
  'gluconate',
  'dihydrate',
  'trihydrate',
  'monohydrate',
  'sr',
  'xl',
  'er',
  'xr',
  'ec',
  'cr',
]);

function exactIngredientAlias(raw: string): string | undefined {
  const key = normalizeSearchText(raw);
  // These identities must never lose their chemically meaningful modifiers.
  if (/^(?:hyoscine|scopolamine) (?:n )?butyl ?bromide$/.test(key)) return 'hyoscine butylbromide';
  if (key === 'hyoscine' || key === 'scopolamine') return 'scopolamine';
  if (/^sodium chloride(?: inf)?$/.test(key)) return 'sodium chloride';
  if (key === 'potassium chloride') return 'potassium chloride';
  return undefined;
}

function normalizeIngredientCore(raw: string): string {
  const exact = exactIngredientAlias(raw);
  if (exact) return exact;
  const cleaned = normalizeSearchText(raw)
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\bvalaciclovir\b/g, 'valacyclovir')
    .replace(/\bparacetamol\b/g, 'acetaminophen')
    .replace(/\bglyburide\b/g, 'glibenclamide')
    .replace(/\balbuterol\b/g, 'salbutamol')
    .replace(/\bacetylcysteine\b/g, 'n acetylcysteine')
    .replace(/\blevodopa c\b/g, 'levodopa carbidopa')
    .replace(/\beye drops\b/g, ' ')
    .replace(/\btopical\b/g, ' ')
    .replace(/\bmr\b/g, ' ')
    .replace(/\bchlorhexidine gluconate\b/g, 'chlorhexidine')
    .replace(/\bmometasone furoate\b/g, 'mometasone')
    .replace(/\bsodium chloride inf\b/g, 'sodium chloride')
    .replace(/\bhuman albumin\b/g, 'albumin')
    .replace(/\bcontraceptive ld\b/g, 'ethinylestradiol levonorgestrel')
    .replace(/\bivig\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  // These ions are the active electrolyte, not removable salt modifiers of
  // another ingredient. Dropping them conflates sodium and potassium chloride.
  if (/^(sodium|potassium|calcium|magnesium) (chloride|bicarbonate|carbonate|citrate|phosphate|sulfate)$/.test(cleaned)) {
    return cleaned;
  }
  return cleaned
    .split(' ')
    .filter((token) => token.length > 0 && !SALT_WORDS.has(token))
    .join(' ');
}

function isGtinVerifiedPackage(row: ObservedCatalogAddition): boolean {
  const gtin = row.gtinOnLabel ?? '';
  return (
    /^\d{14}$/.test(gtin) &&
    [...gtin].reverse().reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0) % 10 === 0 &&
    !!row.alsoObservedInPhoto &&
    isVerifiedCataloguePhotoUrl(row.packagePhotoUrl, gtin)
  );
}

export function getClinicalFormGroup(dosageForm: string): Exclude<ClinicalFormGroup, 'all'> {
  const norm = normalizeSearchText(dosageForm);
  if (/(?:^|\s)(?:قرص|tablet|tab|قرص روکش دار|جویدنی|زیرزبانی|جوشان)(?:\s|$)/.test(norm)) {
    return 'tablet';
  }
  if (/(?:^|\s)(?:کپسول|پرل|capsule|softgel|pearl)(?:\s|$)/.test(norm)) {
    return 'capsule';
  }
  if (/(?:^|\s)(?:آمپول|ویال|سرنگ|قلم|تزریقی|پودر تزریقی|injection|vial|ampoule|pen)(?:\s|$)/.test(norm)) {
    return 'injectable';
  }
  if (/(?:^|\s)(?:اسپری|استنشاقی|دیسکس|توربوهالر|inhaler|spray|puff|dpi|mdi)(?:\s|$)/.test(norm)) {
    return 'inhaler_spray';
  }
  if (/(?:^|\s)(?:قطره|drops|drop)(?:\s|$)/.test(norm)) {
    return 'drops';
  }
  if (/(?:^|\s)(?:شیاف|اويول|اویول|suppository|ovule)(?:\s|$)/.test(norm)) {
    return 'suppository';
  }
  if (/(?:^|\s)(?:کرم|پماد|ژل|لوسیون|شامپو|cream|ointment|gel|lotion|shampoo)(?:\s|$)/.test(norm)) {
    return 'topical';
  }
  if (/(?:^|\s)(?:شربت|سوسپانسیون|محلول|الگزیر|ساشه|syrup|suspension|solution|sachet)(?:\s|$)/.test(norm)) {
    return 'liquid';
  }
  return 'other';
}

export interface CompanyOption {
  id: string;
  label: string;
  count: number;
}

export function buildCompanyOptions(rows: readonly ObservedCatalogAddition[]): CompanyOption[] {
  const map = new Map<string, number>();
  for (const row of rows) {
    const company = row.labelCompany?.trim();
    if (!company) continue;
    map.set(company, (map.get(company) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([label, count]) => ({ id: label, label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'fa'));
}

export function sortPackages(
  rows: readonly ObservedCatalogAddition[],
  mode: PackageSortMode
): ObservedCatalogAddition[] {
  const copy = [...rows];
  switch (mode) {
    case 'fa-asc':
      return copy.sort((a, b) => a.brandFa.localeCompare(b.brandFa, 'fa'));
    case 'en-asc':
      return copy.sort((a, b) => a.brand.localeCompare(b.brand, 'en', { sensitivity: 'base' }));
    case 'company-asc':
      return copy.sort((a, b) => {
        const ca = a.labelCompany?.trim() || '\uffff';
        const cb = b.labelCompany?.trim() || '\uffff';
        return ca.localeCompare(cb, 'fa') || a.brandFa.localeCompare(b.brandFa, 'fa');
      });
    case 'pack-desc':
      return copy.sort(
        (a, b) =>
          (b.packCount ?? b.volumeMl ?? 0) - (a.packCount ?? a.volumeMl ?? 0) ||
          Number(isGtinVerifiedPackage(b)) - Number(isGtinVerifiedPackage(a))
      );
    case 'default':
    default:
      return copy.sort(
        (a, b) =>
          Number(isGtinVerifiedPackage(b)) - Number(isGtinVerifiedPackage(a)) ||
          Number(!!b.packagePhotoUrl) - Number(!!a.packagePhotoUrl)
      );
  }
}

export interface ClinicalSortMeta {
  ruleCounts: Readonly<Record<string, number>>;
}

export function sortFormularyDrugs(
  drugs: readonly FormularyDrugRecord[],
  mode: ClinicalSortMode,
  meta?: ClinicalSortMeta
): FormularyDrugRecord[] {
  if (mode === 'default') return [...drugs];
  const copy = [...drugs];
  switch (mode) {
    case 'fa-asc':
      return copy.sort((a, b) => a.persianName.localeCompare(b.persianName, 'fa'));
    case 'en-asc':
      return copy.sort((a, b) =>
        a.genericName.localeCompare(b.genericName, 'en', { sensitivity: 'base' })
      );
    case 'high-alert-first':
      return copy.sort(
        (a, b) =>
          Number(Boolean(b.safety.highAlert)) - Number(Boolean(a.safety.highAlert)) ||
          a.persianName.localeCompare(b.persianName, 'fa')
      );
    case 'most-rules':
      return copy.sort((a, b) => {
        const diff = (meta?.ruleCounts[b.id] ?? 0) - (meta?.ruleCounts[a.id] ?? 0);
        return diff !== 0 ? diff : a.persianName.localeCompare(b.persianName, 'fa');
      });
    default:
      return copy;
  }
}

const NON_LINKABLE_PRODUCT_TYPES = new Set<ObservedCatalogAddition['productType']>([
  'بهداشتی',
  'تجهیزات پزشکی',
  'غذایی',
]);

function buildFormularyIngredientIndex(
  catalog: readonly FormularyDrugRecord[]
): Map<string, FormularyDrugRecord[]> {
  const index = new Map<string, FormularyDrugRecord[]>();
  const add = (key: string, drug: FormularyDrugRecord) => {
    if (key.length < 4) return;
    const list = index.get(key) ?? [];
    if (!list.some((d) => d.id === drug.id)) list.push(drug);
    index.set(key, list);
  };

  for (const drug of catalog) {
    add(normalizeIngredientCore(drug.genericName), drug);
    const parenStripped = drug.genericName.replace(/\([^)]*\)/g, '');
    if (parenStripped.includes('/')) {
      const sortedCombo = parenStripped
        .split('/')
        .map(normalizeIngredientCore)
        .filter(Boolean)
        .sort()
        .join(' + ');
      add(sortedCombo, drug);
    }
    const innerParen = drug.genericName.match(/\(([^)]+)\)/)?.[1];
    if (innerParen && !innerParen.includes('/')) {
      add(normalizeIngredientCore(innerParen), drug);
    }
  }
  return index;
}

/**
 * Safely finds a matching clinical monograph record for an observed Iranian package.
 * Uses only exact salt-normalized active-ingredient matching; returns null when missing
 * or for cosmetics/devices/food so non-drugs are never linked to clinical monographs.
 */
function matchFormularyDrugByScope(
  pkg: ObservedCatalogAddition,
  catalog: readonly FormularyDrugRecord[],
  cachedIndex?: Map<string, FormularyDrugRecord[]>,
  scope: 'ingredient' | 'presentation' = 'presentation'
): FormularyDrugRecord | null {
  // A directory entry alone does not establish a clinical match.
  if (pkg.source === 'pillix') return null;
  if (NON_LINKABLE_PRODUCT_TYPES.has(pkg.productType)) return null;
  const rawIng = pkg.ingredient?.trim();
  if (!rawIng) return null;

  const index = cachedIndex ?? buildFormularyIngredientIndex(catalog);
  const directKey = normalizeIngredientCore(rawIng);
  let candidates = index.get(directKey);

  if (!candidates && (rawIng.includes('+') || rawIng.includes('/'))) {
    const comboKey = rawIng
      .split(/[+/]/)
      .map(normalizeIngredientCore)
      .filter(Boolean)
      .sort()
      .join(' + ');
    candidates = index.get(comboKey);
  }

  if (!candidates || candidates.length === 0) return null;
  if (scope === 'presentation') {
    // Preserve salts and release modifiers in strict matching.
    const strictName = (value: string) => exactIngredientAlias(value) ?? value.normalize('NFKC').toLowerCase().trim()
      .replace(/\bparacetamol\b/g, 'acetaminophen')
      .replace(/\bvalaciclovir\b/g, 'valacyclovir')
      .replace(/\balbuterol\b/g, 'salbutamol')
      .replace(/\bglyburide\b/g, 'glibenclamide')
      .replace(/\s+/g, ' ');
    candidates = candidates.filter(c =>
      strictName(c.genericName) === strictName(rawIng) &&
      !!pkg.form.trim() && !!c.dosageForm.trim() &&
      monographPresentationMatches(c,effectivePackageForm(pkg))
    );
    if (candidates.length === 0) return null;
  }
  if (candidates.length === 1) {
    if (scope === 'ingredient') return candidates[0];
    const observed = pkg.strength ?? '';
    const expected = candidates[0].strength ?? '';
    if (!equivalentStrength(observed, expected)) return null;
    return candidates[0];
  }

  // If multiple strengths exist, prefer exact strength match
  const pkgStrength = pkg.strength ?? '';
  if (pkgStrength) {
    const exactStrength = candidates.filter(
      (c) => equivalentStrength(c.strength, pkgStrength)
    );
    if (exactStrength.length === 1) return exactStrength[0];
  }
  return null; // Ambiguous monograph: never choose by catalogue order.
}

/** Strict strength-level candidate; not a verified commercial package or dosing authority. */
export function findMatchingFormularyDrug(pkg: ObservedCatalogAddition, catalog: readonly FormularyDrugRecord[], cachedIndex?: Map<string, FormularyDrugRecord[]>): FormularyDrugRecord | null {
  return matchFormularyDrugByScope(pkg, catalog, cachedIndex, 'presentation');
}

/** Browse-only ingredient reference. Never use to infer dose, strength or package identity. */
export function findIngredientReference(pkg: ObservedCatalogAddition, catalog: readonly FormularyDrugRecord[], cachedIndex?: Map<string, FormularyDrugRecord[]>): {record: FormularyDrugRecord; scope: 'ingredient'; clinicalDoseVerified: false; packageVerified: false} | null {
  const record = matchFormularyDrugByScope(pkg, catalog, cachedIndex, 'ingredient');
  return record ? {record, scope:'ingredient', clinicalDoseVerified:false, packageVerified:false} : null;
}

export function buildPackageIndexForFormulary(
  catalog: readonly FormularyDrugRecord[],
  packages: readonly ObservedCatalogAddition[]
): {
  countByDrugId: Record<string, number>;
  photoCountByDrugId: Record<string, number>;
  verifiedCountByDrugId: Record<string, number>;
  firstQueryByDrugId: Record<string, string>;
} {
  const index = buildFormularyIngredientIndex(catalog);
  const countByDrugId: Record<string, number> = {};
  const photoCountByDrugId: Record<string, number> = {};
  const verifiedCountByDrugId: Record<string, number> = {};
  const firstQueryByDrugId: Record<string, string> = {};

  for (const pkg of packages) {
    // Browse counts may include ingredient references; verified counts require strict presentation agreement.
    const strict = findMatchingFormularyDrug(pkg, catalog, index);
    const matched = strict ?? findIngredientReference(pkg, catalog, index)?.record;
    if (!matched) continue;
    countByDrugId[matched.id] = (countByDrugId[matched.id] ?? 0) + 1;
    if (pkg.packagePhotoUrl) {
      photoCountByDrugId[matched.id] = (photoCountByDrugId[matched.id] ?? 0) + 1;
    }
    if (strict && isGtinVerifiedPackage(pkg)) {
      verifiedCountByDrugId[matched.id] = (verifiedCountByDrugId[matched.id] ?? 0) + 1;
    }
    if (!firstQueryByDrugId[matched.id] && pkg.ingredient) {
      firstQueryByDrugId[matched.id] = pkg.ingredient;
    }
  }

  return { countByDrugId, photoCountByDrugId, verifiedCountByDrugId, firstQueryByDrugId };
}

export function loadSavedIds(storageKey: string): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && item.length > 0);
  } catch {
    return [];
  }
}

export function saveSavedIds(storageKey: string, ids: readonly string[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}
