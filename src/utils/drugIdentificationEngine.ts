/**
 * Unified, deterministic, offline-capable Drug Identification Engine (موتور شناسایی دارو).
 *
 * Indexes ALL verified offline datasets in the app without fabricating facts:
 * - LOCAL_DRUG_FORMULARY (clinical monographs)
 * - OBSERVED_CATALOG_ADDITIONS (Iranian drugs, supplements & health items with verified packaging photos)
 * - IRAN_MARKET_PRODUCT_EXEMPLARS (manufacturer exemplars via matchIranianPackage)
 * - DAROOYAB_PUBLIC_PRODUCT_FACTS (observed public product pages)
 *
 * Safety principles:
 * - Zero AI calls. Every score, match flag, and status is deterministic and auditable.
 * - Never declares regulatory authenticity, TTAC validity, or clinical dosing safety.
 * - Missing, ambiguous, or conflicting evidence fails closed (`ambiguous`, `conflict`,
 *   `not-found`, `insufficient-evidence`, or `invalid-code`).
 */

import { DAROOYAB_PUBLIC_PRODUCT_FACTS } from '../data/darooyabPublicFacts';
import {
  IRAN_MANUFACTURERS,
  IRAN_MARKET_PRODUCT_EXEMPLARS,
} from '../data/iranManufacturerProducts';
import {
  LOCAL_DRUG_FORMULARY,
  type FormularyDrugRecord,
} from '../data/localDrugFormulary';
import {
  OBSERVED_CATALOG_ADDITIONS,
  type ObservedCatalogAddition,
} from '../data/observedCatalogAdditions';
import {
  matchIranianPackage,
  normalizePackageText,
  type ObservedPackageText,
  type PackagingResolution,
} from './iranPackageMatching';
import { normalizeIranCode, validGtinCheckDigit } from './iranRegistryImport';
import {
  reconcileReceiptDrugText,
  type ReceiptNameResolution,
} from './receiptDrugNames';
import {
  evaluateLocalInteractions,
  summarizePrescriptionRisk,
} from './pharmacyLogic';
import type {
  DrugInteraction,
  MedicationItem,
  PrescriptionRiskSummary,
} from '../types/pharmacy';

export type IdentificationMode = 'smart' | 'batch' | 'barcode' | 'package' | 'receipt';

export type IdentificationStatus =
  | 'candidate-found'
  | 'ambiguous'
  | 'conflict'
  | 'not-found'
  | 'insufficient-evidence'
  | 'invalid-code';

export type IdentificationMatchLevel = 'exact' | 'strong' | 'partial' | 'fuzzy';

export type IdentificationSourceKind =
  | 'formulary'
  | 'observed-darooyab'
  | 'observed-darukade'
  | 'observed-photo'
  | 'exemplar'
  | 'darooyab-fact';

export type FieldMatchState = 'matched' | 'partial' | 'conflict' | 'missing';

export interface FieldEvidence {
  field: 'brand' | 'generic' | 'strength' | 'dosageForm' | 'manufacturer' | 'gtin' | 'query';
  labelFa: string;
  status: FieldMatchState;
  detailFa?: string;
}

export interface IdentificationCandidate {
  id: string;
  source: IdentificationSourceKind;
  sourceLabelFa: string;
  productType: string;
  titleFa: string;
  titleEn: string;
  genericName: string | null;
  strength: string | null;
  dosageForm: string | null;
  manufacturer: string | null;
  gtinOnLabel: string | null;
  photoUrl: string | null;
  sourceUrl: string | null;
  score: number;
  matchLevel: IdentificationMatchLevel;
  evidence: FieldEvidence[];
  linkedFormularyId: string | null;
  regulatoryVerified: false;
  clinicalDoseVerified: false;
}

export interface ParsedBarcodeInfo {
  raw: string;
  normalized: string;
  kind: 'gtin' | 'irc' | 'gs1-datamatrix' | 'unknown';
  gtin: string | null;
  irc: string | null;
  expiryDate: string | null;
  batchNumber: string | null;
  serialNumber: string | null;
  checkDigitValid: boolean | null;
  validationMessageFa: string;
}

export interface ReceiptLineIdentification {
  lineNumber: number;
  rawLine: string;
  extractedName: string;
  extractedStrength: string;
  extractedForm: string;
  resolution: ReceiptNameResolution;
  candidates: IdentificationCandidate[];
}

export interface IdentificationResult {
  mode: IdentificationMode;
  status: IdentificationStatus;
  headlineFa: string;
  reasonsFa: string[];
  candidates: IdentificationCandidate[];
  barcodeInfo?: ParsedBarcodeInfo;
  exemplarResolution?: PackagingResolution;
  receiptLines?: ReceiptLineIdentification[];
  extractedTokens?: {
    drugTokens: string[];
    strength: string | null;
    dosageForm: string | null;
  };
  regulatoryVerified: false;
  clinicalDoseVerified: false;
}

export interface BatchItemResult {
  id: string;
  index: number;
  rawText: string;
  result: IdentificationResult;
  bestCandidate: IdentificationCandidate | null;
  selectedCandidateId: string | null;
  linkedFormularyDrug: FormularyDrugRecord | null;
  autoSelected: boolean;
}

export interface BatchIdentificationResult {
  totalCount: number;
  identifiedCount: number;
  ambiguousCount: number;
  notFoundCount: number;
  items: BatchItemResult[];
  interactions: DrugInteraction[];
  riskSummary: PrescriptionRiskSummary;
  screeningLimited: true;
  regulatoryVerified: false;
  clinicalDoseVerified: false;
}

export interface EngineCoverageStats {
  totalIndexed: number;
  formularyCount: number;
  observedCount: number;
  withPhotoCount: number;
  withGtinCount: number;
  exemplarCount: number;
}

interface IndexedRecord {
  id: string;
  source: IdentificationSourceKind;
  sourceLabelFa: string;
  productType: string;
  titleFa: string;
  titleEn: string;
  genericName: string | null;
  strength: string | null;
  dosageForm: string | null;
  manufacturer: string | null;
  gtinOnLabel: string | null;
  photoUrl: string | null;
  sourceUrl: string | null;
  linkedFormularyId: string | null;
  normTitleFa: string;
  normTitleEn: string;
  normGeneric: string;
  normManufacturer: string;
  normForm: string;
  normStrengthCompact: string;
  normGtin: string | null;
  keywords: string[];
  searchTokens: string[];
}

const PERSIAN_DIGITS: Record<string, string> = {
  '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
  '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
  '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
};

const SOURCE_LABELS: Record<IdentificationSourceKind, string> = {
  formulary: 'مونوگراف داخلی',
  'observed-darooyab': 'کاتالوگ دارویاب',
  'observed-darukade': 'کاتالوگ داروکده',
  'observed-photo': 'تصویر مرجع داروخانه',
  exemplar: 'کاتالوگ تولیدکننده',
  'darooyab-fact': 'برگه عمومی دارویاب',
};

const DOSAGE_FORM_KEYWORDS: Array<{ canonical: string; aliases: string[] }> = [
  { canonical: 'سوسپانسیون', aliases: ['سوسپانسیون', 'پودر برای سوسپانسیون', 'پودر سوسپانسیون', 'suspension', 'susp'] },
  { canonical: 'شربت', aliases: ['شربت', 'محلول خوراکی', 'syrup', 'syr', 'oral solution'] },
  { canonical: 'قطره', aliases: ['قطره', 'drops', 'drop', 'gocce'] },
  { canonical: 'کپسول نرم', aliases: ['کپسول نرم', 'پرل', 'سافت ژل', 'softgel', 'soft gel'] },
  { canonical: 'کپسول', aliases: ['کپسول', 'capsule', 'cap'] },
  { canonical: 'قرص جویدنی', aliases: ['قرص جویدنی', 'جویدنی', 'chewable'] },
  { canonical: 'قرص جوشان', aliases: ['قرص جوشان', 'جوشان', 'effervescent'] },
  { canonical: 'قرص', aliases: ['قرص', 'تابلت', 'tablet', 'tab'] },
  { canonical: 'آمپول', aliases: ['آمپول', 'ampoule', 'amp'] },
  { canonical: 'ویال', aliases: ['ویال', 'تزریقی', 'vial', 'injection'] },
  { canonical: 'اسپری', aliases: ['اسپری', 'افشانه', 'spray', 'inhaler'] },
  { canonical: 'شیاف', aliases: ['شیاف', 'suppository', 'supp'] },
  { canonical: 'پماد', aliases: ['پماد', 'ointment'] },
  { canonical: 'کرم', aliases: ['کرم', 'cream'] },
  { canonical: 'ژل', aliases: ['ژل', 'gel'] },
  { canonical: 'شامپو', aliases: ['شامپو', 'shampoo'] },
  { canonical: 'ساشه', aliases: ['ساشه', 'sachet'] },
  { canonical: 'قلم تزریقی', aliases: ['قلم تزریق', 'قلم', 'injection pen', 'pen'] },
  { canonical: 'سرنگ آماده', aliases: ['سرنگ آماده', 'سرنگ از پیش پر', 'prefilled syringe', 'pfs'] },
];

export function normalizeIdText(value: string): string {
  return (value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[۰-۹٠-٩]/g, (ch) => PERSIAN_DIGITS[ch] ?? ch)
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[أإ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ة/g, 'ه')
    .replace(/[\u200c\u200d\u064b-\u065f\u0640®™]/g, ' ')
    .replace(/[‐‑–—]/g, '-')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeStrengthCompact(value: string | null | undefined): string {
  if (!value) return '';
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[۰-۹٠-٩]/g, (ch) => PERSIAN_DIGITS[ch] ?? ch)
    .replace(/µg|μg|میکرو\s*گرم/g, 'mcg')
    .replace(/milligrams?|میلی\s*گرم/g, 'mg')
    .replace(/milliliters?|میلی\s*لیتر/g, 'ml')
    .replace(/grams?|گرم/g, 'g')
    .replace(/international\s*units?|واحد/g, 'iu')
    .replace(/درصد|٪/g, '%')
    .replace(/,/g, '')
    .replace(/٫/g, '.')
    .replace(/\s+/g, '')
    .replace(/\(.*$/, '')
    .trim();
}

function normalizeGtinDigits(value: string | null | undefined): string | null {
  if (!value) return null;
  const digits = normalizeIranCode(value).replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 14 ? digits : null;
}

function gtinsMatch(a: string, b: string): boolean {
  if (a === b) return true;
  // Compare GTIN-13 and GTIN-14 with leading zero padding
  const padA = a.padStart(14, '0');
  const padB = b.padStart(14, '0');
  return padA === padB;
}

export function boundedLevenshtein(a: string, b: string, maxDist = 2): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  const m = a.length;
  const n = b.length;
  let prev = new Array<number>(n + 1);
  let curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (curr[j] < rowMin) rowMin = curr[j];
    }
    if (rowMin > maxDist) return maxDist + 1;
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

function detectCanonicalForm(text: string): string | null {
  const norm = normalizeIdText(text);
  if (!norm) return null;
  for (const entry of DOSAGE_FORM_KEYWORDS) {
    for (const alias of entry.aliases) {
      const normAlias = normalizeIdText(alias);
      if (!normAlias) continue;
      if (norm === normAlias || norm.includes(` ${normAlias} `) || norm.startsWith(`${normAlias} `) || norm.endsWith(` ${normAlias}`)) {
        return entry.canonical;
      }
      if (normAlias.length >= 4 && norm.includes(normAlias)) {
        return entry.canonical;
      }
    }
  }
  return null;
}

const STRENGTH_EXTRACT_RE =
  /(\d+(?:[.,٫]\d+)?(?:\s*\/\s*\d+(?:[.,٫]\d+)?)?\s*(?:mg|mcg|μg|µg|ug|iu|g|ml|%|٪|میلی\s*گرم|میکرو\s*گرم|میلی\s*لیتر|واحد|گرم|درصد)(?:\s*\/\s*(?:\d+(?:[.,٫]\d+)?\s*)?(?:ml|میلی\s*لیتر))?)/iu;

const BARE_STRENGTH_RE = /(?:^|\s)(\d{1,4}(?:\.\d+)?)(?=\s|$)/;

export function extractQuerySignals(rawQuery: string): {
  drugTokens: string[];
  strength: string | null;
  dosageForm: string | null;
} {
  let working = (rawQuery ?? '')
    .normalize('NFKC')
    .replace(/[۰-۹٠-٩]/g, (ch) => PERSIAN_DIGITS[ch] ?? ch)
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u200c\u200d]/g, ' ')
    .trim();

  let strength: string | null = null;
  const unitMatch = working.match(STRENGTH_EXTRACT_RE);
  if (unitMatch) {
    strength = unitMatch[1].trim();
    working = working.replace(unitMatch[0], ' ');
  }

  let dosageForm: string | null = null;
  const lowerWorking = normalizeIdText(working);
  for (const entry of DOSAGE_FORM_KEYWORDS) {
    for (const alias of entry.aliases) {
      const normAlias = normalizeIdText(alias);
      if (!normAlias) continue;
      const re = new RegExp(`(?:^|\\s)${normAlias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=\\s|$)`, 'i');
      if (re.test(lowerWorking)) {
        dosageForm = entry.canonical;
        working = working.replace(new RegExp(alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'iu'), ' ');
        break;
      }
    }
    if (dosageForm) break;
  }

  // Extract a bare numeric strength (e.g., "آتورواستاتین 20") only when drug words also exist
  if (!strength) {
    const bareNorm = normalizeIdText(working);
    const bareMatch = bareNorm.match(BARE_STRENGTH_RE);
    const withoutNum = bareNorm.replace(BARE_STRENGTH_RE, ' ').trim();
    if (bareMatch && withoutNum.length >= 3) {
      strength = bareMatch[1];
      working = withoutNum;
    }
  }

  const drugTokens = normalizeIdText(working)
    .split(' ')
    .filter((t) => t.length >= 2);

  return { drugTokens, strength, dosageForm };
}

function buildFormularyLinkMap(formulary: readonly FormularyDrugRecord[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const drug of formulary) {
    const genKey = normalizeIdText(drug.genericName);
    const baseKey = genKey.split(' ')[0];
    if (genKey && !map.has(genKey)) map.set(genKey, drug.id);
    if (baseKey && baseKey.length >= 5 && !map.has(baseKey)) map.set(baseKey, drug.id);
    const faKey = normalizeIdText(drug.persianName);
    if (faKey && !map.has(faKey)) map.set(faKey, drug.id);
  }
  return map;
}

function sourceKindFromObserved(source: ObservedCatalogAddition['source']): IdentificationSourceKind {
  if (source === 'darooyab') return 'observed-darooyab';
  if (source === 'darukade') return 'observed-darukade';
  return 'observed-photo';
}

function buildIndex(): {
  records: IndexedRecord[];
  stats: EngineCoverageStats;
  formularyById: Map<string, FormularyDrugRecord>;
} {
  const records: IndexedRecord[] = [];
  const formularyById = new Map<string, FormularyDrugRecord>();
  const linkMap = buildFormularyLinkMap(LOCAL_DRUG_FORMULARY);

  const findLinkedFormularyId = (genericName: string | null, titleFa: string): string | null => {
    if (genericName) {
      const g = normalizeIdText(genericName);
      if (linkMap.has(g)) return linkMap.get(g)!;
      const primary = g.split(' ')[0];
      if (primary.length >= 5 && linkMap.has(primary)) return linkMap.get(primary)!;
    }
    const fa = normalizeIdText(titleFa);
    if (fa && linkMap.has(fa)) return linkMap.get(fa)!;
    return null;
  };

  for (const drug of LOCAL_DRUG_FORMULARY) {
    formularyById.set(drug.id, drug);
    const normTitleFa = normalizeIdText(drug.persianName);
    const normTitleEn = normalizeIdText(drug.brandName ?? drug.genericName);
    const normGeneric = normalizeIdText(drug.genericName);
    const keywords = (drug.keywords ?? []).map(normalizeIdText).filter(Boolean);
    const searchTokens = Array.from(
      new Set(
        `${normTitleFa} ${normTitleEn} ${normGeneric} ${keywords.join(' ')}`
          .split(' ')
          .filter((t) => t.length >= 2)
      )
    );
    records.push({
      id: `formulary:${drug.id}`,
      source: 'formulary',
      sourceLabelFa: SOURCE_LABELS.formulary,
      productType: 'دارو',
      titleFa: drug.persianName,
      titleEn: drug.brandName || drug.genericName,
      genericName: drug.genericName,
      strength: drug.strength || null,
      dosageForm: drug.dosageForm || null,
      manufacturer: null,
      gtinOnLabel: null,
      photoUrl: null,
      sourceUrl: null,
      linkedFormularyId: drug.id,
      normTitleFa,
      normTitleEn,
      normGeneric,
      normManufacturer: '',
      normForm: normalizeIdText(detectCanonicalForm(drug.dosageForm) ?? drug.dosageForm),
      normStrengthCompact: normalizeStrengthCompact(drug.strength),
      normGtin: null,
      keywords,
      searchTokens,
    });
  }

  let withPhotoCount = 0;
  let withGtinCount = 0;
  for (const row of OBSERVED_CATALOG_ADDITIONS) {
    const src = sourceKindFromObserved(row.source);
    const photoUrl = row.packagePhotoUrl?.trim() || null;
    if (photoUrl) withPhotoCount++;
    const gtin = normalizeGtinDigits(row.gtinOnLabel);
    if (gtin) withGtinCount++;
    const normTitleFa = normalizeIdText(row.brandFa);
    const normTitleEn = normalizeIdText(row.brand);
    const normGeneric = normalizeIdText(row.ingredient ?? '');
    const normManufacturer = normalizeIdText(row.labelCompany ?? '');
    const searchTokens = Array.from(
      new Set(
        `${normTitleFa} ${normTitleEn} ${normGeneric} ${normManufacturer} ${normalizeIdText(row.variant ?? '')}`
          .split(' ')
          .filter((t) => t.length >= 2)
      )
    );
    records.push({
      id: row.id,
      source: src,
      sourceLabelFa: SOURCE_LABELS[src],
      productType: row.productType,
      titleFa: row.brandFa,
      titleEn: row.brand,
      genericName: row.ingredient ?? null,
      strength: row.strength ?? (row.volumeMl ? `${row.volumeMl} mL` : null),
      dosageForm: row.form || null,
      manufacturer: row.labelCompany ?? null,
      gtinOnLabel: row.gtinOnLabel ?? null,
      photoUrl,
      sourceUrl: row.sourceUrl ?? null,
      linkedFormularyId: findLinkedFormularyId(row.ingredient ?? null, row.brandFa),
      normTitleFa,
      normTitleEn,
      normGeneric,
      normManufacturer,
      normForm: normalizeIdText(detectCanonicalForm(row.form) ?? row.form),
      normStrengthCompact: normalizeStrengthCompact(row.strength ?? ''),
      normGtin: gtin,
      keywords: row.variant ? [normalizeIdText(row.variant)] : [],
      searchTokens,
    });
  }

  for (const ex of IRAN_MARKET_PRODUCT_EXEMPLARS) {
    const maker = IRAN_MANUFACTURERS.find((m) => m.id === ex.manufacturerId);
    const normTitleEn = normalizeIdText(ex.brand);
    const normGeneric = normalizeIdText(ex.genericName);
    const normManufacturer = normalizeIdText(`${maker?.nameFa ?? ''} ${maker?.nameEn ?? ''}`);
    const searchTokens = Array.from(
      new Set(
        `${normTitleEn} ${normGeneric} ${normManufacturer}`.split(' ').filter((t) => t.length >= 2)
      )
    );
    records.push({
      id: `exemplar:${ex.id}`,
      source: 'exemplar',
      sourceLabelFa: SOURCE_LABELS.exemplar,
      productType: 'دارو',
      titleFa: ex.brand,
      titleEn: ex.brand,
      genericName: ex.genericName,
      strength: ex.strengthLabel,
      dosageForm: ex.form,
      manufacturer: maker?.nameFa ?? null,
      gtinOnLabel: null,
      photoUrl: null,
      sourceUrl: ex.sourceUrl,
      linkedFormularyId: findLinkedFormularyId(ex.genericName, ex.brand),
      normTitleFa: normTitleEn,
      normTitleEn,
      normGeneric,
      normManufacturer,
      normForm: normalizeIdText(detectCanonicalForm(ex.form) ?? ex.form),
      normStrengthCompact: normalizeStrengthCompact(ex.strengthLabel),
      normGtin: null,
      keywords: [],
      searchTokens,
    });
  }

  for (const fact of DAROOYAB_PUBLIC_PRODUCT_FACTS) {
    const normTitleEn = normalizeIdText(fact.brand);
    const normGeneric = normalizeIdText(fact.ingredient ?? '');
    const normManufacturer = normalizeIdText(fact.manufacturer ?? '');
    const searchTokens = Array.from(
      new Set(
        `${normTitleEn} ${normGeneric} ${normManufacturer}`.split(' ').filter((t) => t.length >= 2)
      )
    );
    records.push({
      id: `darooyab-fact:${fact.id}`,
      source: 'darooyab-fact',
      sourceLabelFa: SOURCE_LABELS['darooyab-fact'],
      productType: 'دارو',
      titleFa: fact.brand,
      titleEn: fact.brand,
      genericName: fact.ingredient,
      strength: fact.strength,
      dosageForm: fact.dosageForm,
      manufacturer: fact.manufacturer,
      gtinOnLabel: null,
      photoUrl: null,
      sourceUrl: fact.sourceUrl,
      linkedFormularyId: findLinkedFormularyId(fact.ingredient, fact.brand),
      normTitleFa: normTitleEn,
      normTitleEn,
      normGeneric,
      normManufacturer,
      normForm: normalizeIdText(detectCanonicalForm(fact.dosageForm ?? '') ?? fact.dosageForm ?? ''),
      normStrengthCompact: normalizeStrengthCompact(fact.strength),
      normGtin: null,
      keywords: [],
      searchTokens,
    });
  }

  return {
    records,
    formularyById,
    stats: {
      totalIndexed: records.length,
      formularyCount: LOCAL_DRUG_FORMULARY.length,
      observedCount: OBSERVED_CATALOG_ADDITIONS.length,
      withPhotoCount,
      withGtinCount,
      exemplarCount: IRAN_MARKET_PRODUCT_EXEMPLARS.length,
    },
  };
}

let cachedIndex: ReturnType<typeof buildIndex> | null = null;
function getIndex() {
  if (!cachedIndex) cachedIndex = buildIndex();
  return cachedIndex;
}

export function getEngineCoverageStats(): EngineCoverageStats {
  return getIndex().stats;
}

export function getLinkedFormularyDrug(id: string | null): FormularyDrugRecord | null {
  if (!id) return null;
  return getIndex().formularyById.get(id) ?? null;
}

/**
 * Parses plain GTIN (8/12/13/14 digits), 16-digit Iranian IRC, or GS1 DataMatrix
 * strings (with parenthesized or raw FNC1 AI tags like (01), (17), (10), (21)).
 */
export function parseBarcodeInput(rawInput: string): ParsedBarcodeInfo {
  const raw = (rawInput ?? '').trim();
  const ascii = raw.replace(/[۰-۹٠-٩]/g, (ch) => PERSIAN_DIGITS[ch] ?? ch);

  if (!ascii) {
    return {
      raw,
      normalized: '',
      kind: 'unknown',
      gtin: null,
      irc: null,
      expiryDate: null,
      batchNumber: null,
      serialNumber: null,
      checkDigitValid: null,
      validationMessageFa: 'کد بارکد، GTIN یا IRC وارد نشده است.',
    };
  }

  // GS1 DataMatrix with parenthesized AIs e.g. (01)06260123456789(17)270501(10)ABC12(21)9988
  const parenGtin = ascii.match(/\(01\)\s*(\d{14})/);
  if (parenGtin) {
    const gtin = parenGtin[1];
    const expMatch = ascii.match(/\(17\)\s*(\d{6})/);
    const lotMatch = ascii.match(/\(10\)\s*([^()]+)/);
    const serialMatch = ascii.match(/\(21\)\s*([^()]+)/);
    const checkDigitValid = validGtinCheckDigit(gtin);
    const expiryDate = expMatch
      ? `20${expMatch[1].slice(0, 2)}-${expMatch[1].slice(2, 4)}-${expMatch[1].slice(4, 6)}`
      : null;
    return {
      raw,
      normalized: gtin,
      kind: 'gs1-datamatrix',
      gtin,
      irc: null,
      expiryDate,
      batchNumber: lotMatch ? lotMatch[1].trim() : null,
      serialNumber: serialMatch ? serialMatch[1].trim() : null,
      checkDigitValid,
      validationMessageFa: checkDigitValid
        ? 'بارکد دوبعدی GS1 DataMatrix با رقم کنترلی GTIN معتبر خوانده شد.'
        : 'بارکد GS1 خوانده شد اما رقم کنترلی GTIN نامعتبر است؛ کد را دوباره بررسی کنید.',
    };
  }

  // Raw GS1 FNC1/ASCII29 without parens starting with 01 + 14 digits
  const rawGs1 = ascii.replace(/[\x1d]/g, '').match(/^01(\d{14})(?:17(\d{6}))?/);
  if (rawGs1 && ascii.replace(/\s/g, '').length > 16) {
    const gtin = rawGs1[1];
    const checkDigitValid = validGtinCheckDigit(gtin);
    const expiryDate = rawGs1[2]
      ? `20${rawGs1[2].slice(0, 2)}-${rawGs1[2].slice(2, 4)}-${rawGs1[2].slice(4, 6)}`
      : null;
    return {
      raw,
      normalized: gtin,
      kind: 'gs1-datamatrix',
      gtin,
      irc: null,
      expiryDate,
      batchNumber: null,
      serialNumber: null,
      checkDigitValid,
      validationMessageFa: checkDigitValid
        ? 'شناسه GTIN از رشته GS1 استخراج شد و رقم کنترلی آن معتبر است.'
        : 'شناسه GTIN استخراج‌شده رقم کنترلی معتبر ندارد.',
    };
  }

  const digitsOnly = normalizeIranCode(ascii).replace(/[^0-9]/g, '');
  if (!/^\d+$/.test(ascii.replace(/[\s\-_]/g, ''))) {
    return {
      raw,
      normalized: ascii,
      kind: 'unknown',
      gtin: null,
      irc: null,
      expiryDate: null,
      batchNumber: null,
      serialNumber: null,
      checkDigitValid: null,
      validationMessageFa: 'فرمت کد شناسایی نشد. GTIN (۸ تا ۱۴ رقم)، IRC (۱۶ رقم) یا رشته GS1 وارد کنید.',
    };
  }

  if (digitsOnly.length === 16) {
    return {
      raw,
      normalized: digitsOnly,
      kind: 'irc',
      gtin: null,
      irc: digitsOnly,
      expiryDate: null,
      batchNumber: null,
      serialNumber: null,
      checkDigitValid: true,
      validationMessageFa:
        'ساختار کد با شناسه ۱۶ رقمی IRC همخوانی دارد. استعلام رسمی وضعیت و اصالت فقط از طریق سامانه TTAC انجام می‌شود.',
    };
  }

  if ([8, 12, 13, 14].includes(digitsOnly.length)) {
    const checkDigitValid = validGtinCheckDigit(digitsOnly);
    return {
      raw,
      normalized: digitsOnly,
      kind: 'gtin',
      gtin: digitsOnly,
      irc: null,
      expiryDate: null,
      batchNumber: null,
      serialNumber: null,
      checkDigitValid,
      validationMessageFa: checkDigitValid
        ? `کد GTIN-${digitsOnly.length} دارای رقم کنترلی معتبر است.`
        : `رقم کنترلی کد GTIN-${digitsOnly.length} نامعتبر است؛ احتمال اشتباه در اسکن یا تایپ وجود دارد.`,
    };
  }

  return {
    raw,
    normalized: digitsOnly,
    kind: 'unknown',
    gtin: null,
    irc: null,
    expiryDate: null,
    batchNumber: null,
    serialNumber: null,
    checkDigitValid: false,
    validationMessageFa:
      'طول کد واردشده معتبر نیست. GTIN باید ۸، ۱۲، ۱۳ یا ۱۴ رقم و کد IRC ایران دقیقاً ۱۶ رقم باشد.',
  };
}

function toCandidate(
  rec: IndexedRecord,
  score: number,
  matchLevel: IdentificationMatchLevel,
  evidence: FieldEvidence[]
): IdentificationCandidate {
  return {
    id: rec.id,
    source: rec.source,
    sourceLabelFa: rec.sourceLabelFa,
    productType: rec.productType,
    titleFa: rec.titleFa,
    titleEn: rec.titleEn,
    genericName: rec.genericName,
    strength: rec.strength,
    dosageForm: rec.dosageForm,
    manufacturer: rec.manufacturer,
    gtinOnLabel: rec.gtinOnLabel,
    photoUrl: rec.photoUrl,
    sourceUrl: rec.sourceUrl,
    score: Math.max(0, Math.min(100, Math.round(score))),
    matchLevel,
    evidence,
    linkedFormularyId: rec.linkedFormularyId,
    regulatoryVerified: false,
    clinicalDoseVerified: false,
  };
}

function strengthMatchesCompact(queryStrength: string, recCompact: string): FieldMatchState {
  if (!recCompact) return 'missing';
  const qCompact = normalizeStrengthCompact(queryStrength);
  if (!qCompact) return 'missing';
  if (qCompact === recCompact) return 'matched';
  // Bare numeric match (e.g., query "20" vs catalog "20mg")
  if (/^\d+(?:\.\d+)?$/.test(qCompact)) {
    const leadNum = recCompact.match(/^(\d+(?:\.\d+)?)/)?.[1];
    if (leadNum === qCompact) return 'partial';
    return 'conflict';
  }
  if (recCompact.startsWith(qCompact) || qCompact.startsWith(recCompact)) {
    const qNum = qCompact.match(/^(\d+(?:\.\d+)?)/)?.[1];
    const rNum = recCompact.match(/^(\d+(?:\.\d+)?)/)?.[1];
    return qNum && rNum && qNum === rNum ? 'partial' : 'conflict';
  }
  return 'conflict';
}

function compareStrengthStrict(obs: string, recCompact: string): FieldMatchState {
  if (!obs.trim()) return 'missing';
  if (!recCompact) return 'missing';
  const o = normalizeStrengthCompact(obs);
  if (o === recCompact) return 'matched';
  if (/^\d+(?:\.\d+)?$/.test(o)) {
    const lead = recCompact.match(/^(\d+(?:\.\d+)?)/)?.[1];
    return lead === o ? 'partial' : 'conflict';
  }
  return 'conflict';
}

function tokenMatchScore(token: string, rec: IndexedRecord): 'exact' | 'prefix' | 'contains' | 'fuzzy' | null {
  if (rec.normTitleFa === token || rec.normTitleEn === token || rec.normGeneric === token) {
    return 'exact';
  }
  if (rec.searchTokens.includes(token)) return 'exact';
  if (rec.searchTokens.some((t) => t.startsWith(token))) return 'prefix';
  if (
    token.length >= 3 &&
    (rec.normTitleFa.includes(token) ||
      rec.normTitleEn.includes(token) ||
      rec.normGeneric.includes(token) ||
      rec.keywords.some((k) => k.includes(token)))
  ) {
    return 'contains';
  }
  // Bounded typo tolerance only for longer tokens to avoid unsafe short-word merges
  if (token.length >= 5) {
    const maxDist = token.length >= 8 ? 2 : 1;
    if (rec.searchTokens.some((t) => t.length >= 5 && boundedLevenshtein(token, t, maxDist) <= maxDist)) {
      return 'fuzzy';
    }
  }
  return null;
}

/**
 * Mode 1: Barcode / GTIN / IRC / GS1 DataMatrix Identification
 */
export function identifyByBarcode(rawCode: string): IdentificationResult {
  const barcodeInfo = parseBarcodeInput(rawCode);
  const { records } = getIndex();

  if (barcodeInfo.kind === 'unknown' || barcodeInfo.checkDigitValid === false) {
    return {
      mode: 'barcode',
      status: 'invalid-code',
      headlineFa: 'کد بارکد یا شناسه معتبر نیست',
      reasonsFa: [barcodeInfo.validationMessageFa],
      candidates: [],
      barcodeInfo,
      regulatoryVerified: false,
      clinicalDoseVerified: false,
    };
  }

  if (barcodeInfo.kind === 'irc') {
    return {
      mode: 'barcode',
      status: 'not-found',
      headlineFa: 'ساختار IRC معتبر است — استعلام زنده TTAC متصل نیست',
      reasonsFa: [
        barcodeInfo.validationMessageFa,
        'کاتالوگ آفلاین فاقد پایگاه داده زنده ۱۶ رقمی IRC است؛ نبود رکورد به معنای جعلی بودن دارو نیست.',
      ],
      candidates: [],
      barcodeInfo,
      regulatoryVerified: false,
      clinicalDoseVerified: false,
    };
  }

  const gtin = barcodeInfo.gtin!;
  const matches = records.filter((rec) => rec.normGtin && gtinsMatch(rec.normGtin, gtin));

  if (matches.length === 0) {
    return {
      mode: 'barcode',
      status: 'not-found',
      headlineFa: 'این GTIN در کاتالوگ آفلاین ثبت نشده است',
      reasonsFa: [
        barcodeInfo.validationMessageFa,
        'نبود GTIN در کاتالوگ محلی به معنای غیراصل بودن فرآورده نیست. برای تأیید اصالت، شناسه رهگیری را در سامانه TTAC استعلام کنید.',
      ],
      candidates: [],
      barcodeInfo,
      regulatoryVerified: false,
      clinicalDoseVerified: false,
    };
  }

  const candidates = matches.map((rec) =>
    toCandidate(rec, 98, 'exact', [
      { field: 'gtin', labelFa: 'GTIN روی بسته', status: 'matched', detailFa: rec.gtinOnLabel ?? gtin },
    ])
  );

  return {
    mode: 'barcode',
    status: candidates.length === 1 ? 'candidate-found' : 'ambiguous',
    headlineFa:
      candidates.length === 1
        ? 'تطبیق دقیق بر اساس GTIN ثبت‌شده روی برچسب'
        : `چند رکورد (${candidates.length}) برای این GTIN یافت شد`,
    reasonsFa: [
      barcodeInfo.validationMessageFa,
      'تطبیق محلی صرفاً بر اساس اطلاعات مشاهده‌شده برچسب است و تأیید رسمی اصالت TTAC محسوب نمی‌شود.',
    ],
    candidates,
    barcodeInfo,
    regulatoryVerified: false,
    clinicalDoseVerified: false,
  };
}

/**
 * Mode 2: Smart Multi-Signal Drug Identification (Free Text / Name / Strength / Form / Auto Barcode)
 */
export function identifySmartQuery(rawQuery: string, limit = 12): IdentificationResult {
  const trimmed = (rawQuery ?? '').trim();
  if (trimmed.length < 2) {
    return {
      mode: 'smart',
      status: 'insufficient-evidence',
      headlineFa: 'حداقل ۲ نویسه برای شناسایی دارو وارد کنید',
      reasonsFa: ['نام فارسی یا انگلیسی، برند، قدرت یا بارکد GTIN/IRC را وارد نمایید.'],
      candidates: [],
      regulatoryVerified: false,
      clinicalDoseVerified: false,
    };
  }

  // Auto-route purely numeric / GS1 barcode strings
  const asciiCompact = trimmed
    .replace(/[۰-۹٠-٩]/g, (ch) => PERSIAN_DIGITS[ch] ?? ch)
    .replace(/[\s\-_]/g, '');
  if (/^\d{8,16}$/.test(asciiCompact) || /\(01\)\d{14}/.test(asciiCompact)) {
    return identifyByBarcode(trimmed);
  }

  const extracted = extractQuerySignals(trimmed);
  const normFull = normalizeIdText(trimmed);
  const { records } = getIndex();

  if (extracted.drugTokens.length === 0 && !extracted.dosageForm && !extracted.strength) {
    return {
      mode: 'smart',
      status: 'insufficient-evidence',
      headlineFa: 'اطلاعات کافی برای شناسایی وجود ندارد',
      reasonsFa: ['لطفاً نام دارو یا ماده مؤثره را وارد کنید.'],
      candidates: [],
      extractedTokens: extracted,
      regulatoryVerified: false,
      clinicalDoseVerified: false,
    };
  }

  const scored: IdentificationCandidate[] = [];

  for (const rec of records) {
    let matchedCount = 0;
    let usedFuzzy = false;
    let score = 0;

    if (extracted.drugTokens.length > 0) {
      for (const token of extracted.drugTokens) {
        const hit = tokenMatchScore(token, rec);
        if (hit) {
          matchedCount++;
          if (hit === 'exact') score += 32;
          else if (hit === 'prefix') score += 24;
          else if (hit === 'contains') score += 16;
          else {
            score += 10;
            usedFuzzy = true;
          }
        }
      }
      if (matchedCount === 0) continue;
      // Require at least half of drug tokens to match to suppress noise
      if (matchedCount / extracted.drugTokens.length < 0.5) continue;
    }

    // Exact phrase bonus (check both full query and drug-only phrase without strength/form)
    const drugPhrase = extracted.drugTokens.join(' ');
    if (
      rec.normTitleFa === normFull ||
      rec.normTitleEn === normFull ||
      rec.normGeneric === normFull ||
      (drugPhrase.length >= 3 &&
        (rec.normTitleFa === drugPhrase ||
          rec.normTitleEn === drugPhrase ||
          rec.normGeneric === drugPhrase))
    ) {
      score += 45;
    } else if (
      rec.normTitleFa.startsWith(normFull) ||
      rec.normTitleEn.startsWith(normFull) ||
      rec.normGeneric.startsWith(normFull) ||
      (drugPhrase.length >= 3 &&
        (rec.normTitleFa.startsWith(drugPhrase) ||
          rec.normTitleEn.startsWith(drugPhrase) ||
          rec.normGeneric.startsWith(drugPhrase)))
    ) {
      score += 20;
    }

    const evidence: FieldEvidence[] = [];
    if (extracted.drugTokens.length > 0) {
      evidence.push({
        field: 'query',
        labelFa: 'نام / برند / ژنریک',
        status:
          matchedCount === extracted.drugTokens.length
            ? usedFuzzy
              ? 'partial'
              : 'matched'
            : 'partial',
        detailFa: usedFuzzy ? 'تطبیق تقریبی (املایی)' : undefined,
      });
    }

    let hasConflict = false;
    if (extracted.strength) {
      const sState = strengthMatchesCompact(extracted.strength, rec.normStrengthCompact);
      evidence.push({
        field: 'strength',
        labelFa: 'قدرت / غلظت',
        status: sState,
        detailFa: rec.strength ?? 'ثبت نشده',
      });
      if (sState === 'matched') score += 22;
      else if (sState === 'partial') score += 14;
      else if (sState === 'conflict') {
        score -= 22;
        hasConflict = true;
      }
    }

    if (extracted.dosageForm) {
      const normDesired = normalizeIdText(extracted.dosageForm);
      const formMatched =
        rec.normForm.includes(normDesired) || normDesired.includes(rec.normForm);
      const fState: FieldMatchState = !rec.normForm
        ? 'missing'
        : formMatched
          ? 'matched'
          : 'conflict';
      evidence.push({
        field: 'dosageForm',
        labelFa: 'شکل دارویی',
        status: fState,
        detailFa: rec.dosageForm ?? 'ثبت نشده',
      });
      if (fState === 'matched') score += 14;
      else if (fState === 'conflict') score -= 12;
    }

    // Small preference for items with verified photo or clinical monograph when scores tie
    if (rec.source === 'formulary') score += 6;
    if (rec.photoUrl) score += 4;

    if (score < 12) continue;

    const matchLevel: IdentificationMatchLevel =
      !usedFuzzy && !hasConflict && score >= 70
        ? 'exact'
        : !usedFuzzy && !hasConflict && score >= 45
          ? 'strong'
          : usedFuzzy && matchedCount === extracted.drugTokens.length
            ? 'fuzzy'
            : 'partial';

    scored.push(toCandidate(rec, score, matchLevel, evidence));
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      Number(Boolean(b.linkedFormularyId)) - Number(Boolean(a.linkedFormularyId)) ||
      Number(Boolean(b.photoUrl)) - Number(Boolean(a.photoUrl)) ||
      a.titleFa.localeCompare(b.titleFa, 'fa')
  );

  const top = scored.slice(0, limit);
  if (top.length === 0) {
    return {
      mode: 'smart',
      status: 'not-found',
      headlineFa: 'موردی با مشخصات واردشده در بانک آفلاین پیدا نشد',
      reasonsFa: [
        'املای نام برند یا ژنریک را بررسی کنید یا از بخش مشخصات بسته یا اسکنر آنلاین استفاده نمایید.',
      ],
      candidates: [],
      extractedTokens: extracted,
      regulatoryVerified: false,
      clinicalDoseVerified: false,
    };
  }

  const best = top[0];
  const hasMultipleStrong =
    top.length > 1 && top[1].score >= best.score - 5 && best.matchLevel !== 'exact';
  const status: IdentificationStatus =
    best.matchLevel === 'fuzzy'
      ? 'ambiguous'
      : hasMultipleStrong
        ? 'ambiguous'
        : best.matchLevel === 'exact' || best.matchLevel === 'strong'
          ? 'candidate-found'
          : 'ambiguous';

  return {
    mode: 'smart',
    status,
    headlineFa:
      status === 'candidate-found'
        ? `${top.length} کاندید مرتبط شناسایی شد (برترین تطبیق: ${best.titleFa})`
        : `${top.length} کاندید مشابه / تقریبی یافت شد — نیازمند انتخاب دقیق داروساز`,
    reasonsFa: [
      ...(best.matchLevel === 'fuzzy'
        ? ['نام واردشده تطبیق تقریبی/املایی دارد؛ حتماً نام دقیق و قدرت روی بسته را مقایسه کنید.']
        : []),
      'خروجی صرفاً کاندید شناسایی آفلاین است و تأیید اصالت، مجوز یا دوز بالینی محسوب نمی‌شود.',
    ],
    candidates: top,
    extractedTokens: extracted,
    regulatoryVerified: false,
    clinicalDoseVerified: false,
  };
}

/**
 * Mode 3: Structured Package / Box Identification (fail-closed field reconciliation)
 */
export function identifyByPackageFields(
  observed: ObservedPackageText,
  limit = 10
): IdentificationResult {
  const brand = (observed.brand ?? '').trim();
  const generic = (observed.generic ?? '').trim();
  const strength = (observed.strength ?? '').trim();
  const dosageForm = (observed.dosageForm ?? '').trim();
  const manufacturer = (observed.manufacturer ?? '').trim();

  const exemplarResolution = matchIranianPackage(observed);

  if (!brand && !generic) {
    return {
      mode: 'package',
      status: 'insufficient-evidence',
      headlineFa: 'برای شناسایی بسته حداقل نام برند یا ماده مؤثره لازم است',
      reasonsFa: ['قدرت، شکل دارویی و نام شرکت سازنده نیز دقت تطبیق و تشخیص مغایرت را بالا می‌برند.'],
      candidates: [],
      exemplarResolution,
      regulatoryVerified: false,
      clinicalDoseVerified: false,
    };
  }

  const normBrand = normalizePackageText(brand);
  const normGeneric = normalizePackageText(generic);
  const normForm = normalizePackageText(detectCanonicalForm(dosageForm) ?? dosageForm);
  const normMaker = normalizePackageText(manufacturer);

  const { records } = getIndex();
  const matches: IdentificationCandidate[] = [];
  let sawAnyConflict = false;

  for (const rec of records) {
    // Only consider records matching either brand or generic name
    const brandHit =
      normBrand.length >= 2 &&
      (rec.normTitleEn === normBrand ||
        rec.normTitleFa === normBrand ||
        rec.normTitleEn.startsWith(normBrand) ||
        rec.normTitleFa.startsWith(normBrand) ||
        rec.normTitleEn.includes(normBrand) ||
        rec.normTitleFa.includes(normBrand));
    const genericHit =
      normGeneric.length >= 3 &&
      (rec.normGeneric === normGeneric ||
        rec.normGeneric.includes(normGeneric) ||
        normGeneric.includes(rec.normGeneric) && rec.normGeneric.length >= 4);

    if (!brandHit && !genericHit) continue;
    if (brand && generic && !brandHit && !genericHit) continue;

    let score = 0;
    let hasFieldConflict = false;
    const evidence: FieldEvidence[] = [];

    if (brand) {
      const exactB = rec.normTitleEn === normBrand || rec.normTitleFa === normBrand;
      evidence.push({
        field: 'brand',
        labelFa: 'برند',
        status: brandHit ? (exactB ? 'matched' : 'partial') : 'conflict',
        detailFa: rec.titleFa || rec.titleEn,
      });
      if (exactB) score += 35;
      else if (brandHit) score += 22;
      else {
        hasFieldConflict = true;
        score -= 20;
      }
    }

    if (generic) {
      const gState: FieldMatchState = !rec.normGeneric
        ? 'missing'
        : genericHit
          ? rec.normGeneric === normGeneric
            ? 'matched'
            : 'partial'
          : 'conflict';
      evidence.push({
        field: 'generic',
        labelFa: 'ماده مؤثره',
        status: gState,
        detailFa: rec.genericName ?? 'ثبت نشده',
      });
      if (gState === 'matched') score += 30;
      else if (gState === 'partial') score += 20;
      else if (gState === 'conflict') {
        hasFieldConflict = true;
        score -= 25;
      }
    }

    if (strength) {
      const sState = compareStrengthStrict(strength, rec.normStrengthCompact);
      evidence.push({
        field: 'strength',
        labelFa: 'قدرت',
        status: sState,
        detailFa: rec.strength ?? 'ثبت نشده',
      });
      if (sState === 'matched') score += 22;
      else if (sState === 'partial') score += 12;
      else if (sState === 'conflict') {
        hasFieldConflict = true;
        score -= 24;
      }
    }

    if (dosageForm) {
      const fState: FieldMatchState = !rec.normForm
        ? 'missing'
        : rec.normForm.includes(normForm) || normForm.includes(rec.normForm)
          ? 'matched'
          : 'conflict';
      evidence.push({
        field: 'dosageForm',
        labelFa: 'شکل دارویی',
        status: fState,
        detailFa: rec.dosageForm ?? 'ثبت نشده',
      });
      if (fState === 'matched') score += 12;
      else if (fState === 'conflict') {
        hasFieldConflict = true;
        score -= 14;
      }
    }

    if (manufacturer) {
      const mState: FieldMatchState = !rec.normManufacturer
        ? 'missing'
        : rec.normManufacturer.includes(normMaker) || normMaker.includes(rec.normManufacturer)
          ? 'matched'
          : 'conflict';
      evidence.push({
        field: 'manufacturer',
        labelFa: 'شرکت سازنده',
        status: mState,
        detailFa: rec.manufacturer ?? 'ثبت نشده',
      });
      if (mState === 'matched') score += 12;
      else if (mState === 'conflict') {
        hasFieldConflict = true;
        score -= 14;
      }
    }

    if (hasFieldConflict) sawAnyConflict = true;
    if (rec.photoUrl) score += 3;

    const matchLevel: IdentificationMatchLevel =
      !hasFieldConflict && score >= 65
        ? 'exact'
        : !hasFieldConflict && score >= 40
          ? 'strong'
          : 'partial';

    matches.push(toCandidate(rec, score, matchLevel, evidence));
  }

  matches.sort(
    (a, b) =>
      b.score - a.score ||
      Number(Boolean(b.photoUrl)) - Number(Boolean(a.photoUrl)) ||
      a.titleFa.localeCompare(b.titleFa, 'fa')
  );

  const top = matches.slice(0, limit);

  if (exemplarResolution.status === 'conflict' && (!top.length || top[0].matchLevel !== 'exact')) {
    return {
      mode: 'package',
      status: 'conflict',
      headlineFa: 'مغایرت میان مشخصات واردشده و کاتالوگ شناسایی شد',
      reasonsFa: exemplarResolution.reasons,
      candidates: top,
      exemplarResolution,
      regulatoryVerified: false,
      clinicalDoseVerified: false,
    };
  }

  if (top.length === 0) {
    return {
      mode: 'package',
      status: 'not-found',
      headlineFa: 'فرآورده‌ای با این مشخصات در کاتالوگ محلی یافت نشد',
      reasonsFa: [
        'نبود رکورد به معنای جعلی بودن دارو نیست. نام برند، قدرت و شناسه TTAC را بررسی کنید.',
      ],
      candidates: [],
      exemplarResolution,
      regulatoryVerified: false,
      clinicalDoseVerified: false,
    };
  }

  const allConflicting = top.every((c) => c.evidence.some((e) => e.status === 'conflict'));
  const status: IdentificationStatus = allConflicting
    ? 'conflict'
    : top.length === 1 && !sawAnyConflict && top[0].matchLevel !== 'partial'
      ? 'candidate-found'
      : top[0].matchLevel === 'exact' && !top[0].evidence.some((e) => e.status === 'conflict')
        ? 'candidate-found'
        : 'ambiguous';

  return {
    mode: 'package',
    status,
    headlineFa:
      status === 'conflict'
        ? 'هشدار مغایرت: حداقل یکی از مشخصات با کاندیدها همخوانی ندارد'
        : status === 'candidate-found'
          ? 'کاندید همخوان با مشخصات بسته شناسایی شد'
          : `${top.length} کاندید احتمالی یافت شد — بررسی دستی بسته لازم است`,
    reasonsFa: [
      ...(status === 'conflict' ? ['قدرت، شکل دارویی، ماده مؤثره یا تولیدکننده را دقیقاً با بسته فیزیکی تطبیق دهید.'] : []),
      'عکس و تطبیق متنی به‌تنهایی اثبات اصالت یا مجوز IRC نیست؛ سامانه TTAC مرجع نهایی است.',
    ],
    candidates: top,
    exemplarResolution,
    regulatoryVerified: false,
    clinicalDoseVerified: false,
  };
}

/**
 * Mode 4: Multi-line Receipt / Prescription Text Verification
 * Enforces strict same-line evidence via reconcileReceiptDrugText; never invents missing strengths.
 */
export function identifyReceiptLines(rawText: string): IdentificationResult {
  const lines = (rawText ?? '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return {
      mode: 'receipt',
      status: 'insufficient-evidence',
      headlineFa: 'حداقل یک سطر از فیش یا نسخه چاپی را وارد کنید',
      reasonsFa: ['مثال: قرص دومپریدون ۱۰ عدد'],
      candidates: [],
      receiptLines: [],
      regulatoryVerified: false,
      clinicalDoseVerified: false,
    };
  }

  const receiptLines: ReceiptLineIdentification[] = [];
  const combinedCandidates: IdentificationCandidate[] = [];
  const seenCandidateIds = new Set<string>();

  lines.forEach((rawLine, index) => {
    // Strip trailing quantity patterns like "10 عدد" / "۲۰ عدد" so they are never treated as mg strength
    const withoutQty = rawLine
      .replace(/[۰-۹٠-٩]/g, (ch) => PERSIAN_DIGITS[ch] ?? ch)
      .replace(/\b\d+\s*(?:عدد|تا|بسته|ورق|بطری|جعبه|شیشه)\b/gi, ' ')
      .trim();

    const signals = extractQuerySignals(withoutQty);
    const extractedName = signals.drugTokens.join(' ').trim();
    const extractedStrength =
      signals.strength && /(?:mg|mcg|μg|µg|ug|iu|g|ml|%|٪|میلی\s*گرم|میکرو\s*گرم|واحد|گرم|درصد)/iu.test(signals.strength)
        ? signals.strength
        : '';
    const extractedForm = signals.dosageForm ?? '';

    const resolution = reconcileReceiptDrugText({
      visibleLine: rawLine,
      visibleDrugName: extractedName,
      visibleStrength: extractedStrength || undefined,
      visibleDosageForm: extractedForm || undefined,
      readability: extractedName.length >= 3 ? 'clear' : 'partial',
    });

    let lineCandidates: IdentificationCandidate[] = [];
    if (resolution.genericName) {
      const lookup = identifySmartQuery(
        [resolution.genericName, resolution.explicitStrength ?? '', extractedForm].filter(Boolean).join(' '),
        4
      );
      lineCandidates = lookup.candidates;
      for (const c of lineCandidates) {
        if (!seenCandidateIds.has(c.id)) {
          seenCandidateIds.add(c.id);
          combinedCandidates.push(c);
        }
      }
    }

    receiptLines.push({
      lineNumber: index + 1,
      rawLine,
      extractedName,
      extractedStrength,
      extractedForm,
      resolution,
      candidates: lineCandidates,
    });
  });

  const matchedCount = receiptLines.filter((r) => r.resolution.status === 'name-candidate').length;
  const status: IdentificationStatus =
    matchedCount === receiptLines.length
      ? 'candidate-found'
      : matchedCount > 0
        ? 'ambiguous'
        : 'not-found';

  return {
    mode: 'receipt',
    status,
    headlineFa: `تحلیل ${receiptLines.length} سطر فیش: ${matchedCount} نام کاندید شناسایی شد`,
    reasonsFa: [
      'تعداد اقلام (مانند «۱۰ عدد») به عنوان قدرت دارویی (mg) تفسیر نمی‌شود و قدرت نامشخص خالی می‌ماند.',
      'تطبیق نام روی فیش تأیید بالینی دوز یا نسخه نیست؛ بازبینی داروساز الزامی است.',
    ],
    candidates: combinedCandidates.slice(0, 12),
    receiptLines,
    regulatoryVerified: false,
    clinicalDoseVerified: false,
  };
}

/**
 * Splits a multi-drug free-text list entered by newline, Persian/Latin comma,
 * semicolon, or " + ", stripping leading bullet or numbering markers.
 */
export function splitBatchDrugEntries(rawInput: string): string[] {
  if (!rawInput) return [];
  const rawParts = rawInput.split(/\r?\n|[,،;؛]+|\s+\+\s+/);
  const cleaned: string[] = [];
  for (const part of rawParts) {
    const stripped = part
      .trim()
      .replace(/^(?:[•\-*]+|\d+[.)\-–]|[۰-۹]+[.)\-–])\s*/u, '')
      .trim();
    if (stripped.length >= 2) {
      cleaned.push(stripped);
    }
  }
  return cleaned;
}

/**
 * Evaluates deterministic local drug-drug interactions across a pharmacist-selected
 * set of formulary records from a simultaneous batch lookup.
 */
export function screenSelectedBatchCandidates(
  drugs: readonly FormularyDrugRecord[]
): {
  interactions: DrugInteraction[];
  riskSummary: PrescriptionRiskSummary;
} {
  const uniqueMap = new Map<string, MedicationItem>();
  for (const drug of drugs) {
    if (!uniqueMap.has(drug.id)) {
      uniqueMap.set(drug.id, {
        ...drug,
        sourceType: 'manual',
        verificationStatus: 'unverified-legacy',
      });
    }
  }
  const meds = Array.from(uniqueMap.values());
  const interactions = meds.length >= 2 ? evaluateLocalInteractions(meds) : [];
  const riskSummary = summarizePrescriptionRisk(meds, interactions);
  return { interactions, riskSummary };
}

/**
 * Mode 5: Simultaneous Multi-Drug Identification & Live Interaction Screening.
 * Resolves every drug name, strength, or barcode in the input simultaneously against
 * the full offline index and screens cross-interactions across unambiguously resolved
 * formulary items without auto-selecting ambiguous or missing items.
 */
export function identifySimultaneousItems(rawInput: string): BatchIdentificationResult {
  const entries = splitBatchDrugEntries(rawInput);

  if (entries.length === 0) {
    return {
      totalCount: 0,
      identifiedCount: 0,
      ambiguousCount: 0,
      notFoundCount: 0,
      items: [],
      interactions: [],
      riskSummary: {
        totalMedications: 0,
        majorCount: 0,
        moderateCount: 0,
        minorCount: 0,
        highAlertCount: 0,
        overallLevel: 'empty',
      },
      screeningLimited: true,
      regulatoryVerified: false,
      clinicalDoseVerified: false,
    };
  }

  let identifiedCount = 0;
  let ambiguousCount = 0;
  let notFoundCount = 0;

  const items: BatchItemResult[] = entries.map((rawText, idx) => {
    const result = identifySmartQuery(rawText, 6);
    const bestCandidate = result.candidates[0] ?? null;
    const linkedFormularyDrug = bestCandidate
      ? getLinkedFormularyDrug(bestCandidate.linkedFormularyId)
      : null;

    const autoSelected =
      result.status === 'candidate-found' && linkedFormularyDrug !== null;

    if (result.status === 'candidate-found') identifiedCount++;
    else if (result.status === 'ambiguous' || result.status === 'conflict') ambiguousCount++;
    else notFoundCount++;

    return {
      id: `batch-item-${idx}-${rawText.slice(0, 12)}`,
      index: idx + 1,
      rawText,
      result,
      bestCandidate,
      selectedCandidateId: bestCandidate?.id ?? null,
      linkedFormularyDrug,
      autoSelected,
    };
  });

  const autoSelectedDrugs = items
    .filter((item) => item.autoSelected && item.linkedFormularyDrug)
    .map((item) => item.linkedFormularyDrug!);

  const { interactions, riskSummary } = screenSelectedBatchCandidates(autoSelectedDrugs);

  return {
    totalCount: items.length,
    identifiedCount,
    ambiguousCount,
    notFoundCount,
    items,
    interactions,
    riskSummary,
    screeningLimited: true,
    regulatoryVerified: false,
    clinicalDoseVerified: false,
  };
}

