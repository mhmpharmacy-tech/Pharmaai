import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeftRight,
  Bookmark,
  Check,
  ChevronDown,
  Database,
  FileText,
  Layers,
  Package,
  Plus,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  FORMULARY_CATEGORIES,
  type FormularyCategory,
  type FormularyDrugRecord,
} from '../data/localDrugFormulary';
import { OBSERVED_CATALOG_ADDITIONS } from '../data/observedCatalogAdditions';
import { getClinicalEvidenceForDrug } from '../data/clinicalEvidence';
import { getAdverseDrugReactions, getAdrSummary, getCuratedAdrDrugIds } from '../data/formulary/adverseReactions';
import { IRAN_INDEX_PROVENANCE, IRAN_REFERENCE_INDEX } from '../data/iranReference';
import {
  IRAN_MANUFACTURERS,
  IRAN_MARKET_PRODUCT_EXEMPLARS,
  IRAN_REGULATOR_PORTALS,
} from '../data/iranManufacturerProducts';
import {
  countFormularyByCategory,
  normalizeSearchText,
  searchLocalFormulary,
} from '../utils/localDrugSearch';
import {
  evaluateDuplicateTherapies,
  evaluateLocalInteractions,
  getKnownRuleInteractionsForMedication,
  getMedicationKey,
} from '../utils/pharmacyLogic';
import { getCuratedOrganRuleIds } from '../utils/renalHepaticDosing';
import {
  CLINICAL_FORM_OPTIONS,
  STORAGE_KEY_CLINICAL_BOOKMARKS,
  buildPackageIndexForFormulary,
  getClinicalFormGroup,
  loadSavedIds,
  saveSavedIds,
  sortFormularyDrugs,
  type ClinicalFormGroup,
  type ClinicalSortMode,
} from '../utils/libraryEnhancements';
import type { MedicationItem } from '../types/pharmacy';
import { useLanguage } from '../i18n/LanguageContext';
import { PackageCatalogueView } from './PackageCatalogueView';
import { SourceCategoryIndex } from './SourceCategoryIndex';

interface LocalFormularyViewProps {
  catalog: FormularyDrugRecord[];
  storageEngine: 'indexeddb' | 'memory';
  activeMedications: MedicationItem[];
  onAddDrugToPrescription: (drug: FormularyDrugRecord) => void;
  onInspectDrugMonograph: (drug: FormularyDrugRecord) => void;
}

type LibraryViewMode = 'packages' | 'clinical' | 'iran-index' | 'iran-products' | 'source-index';

const PAGE_SIZE = 24;
const MAX_COMPARE = 3;

export function LocalFormularyView({
  catalog,
  storageEngine,
  activeMedications,
  onAddDrugToPrescription,
  onInspectDrugMonograph,
}: LocalFormularyViewProps) {
  const { locale, dir, fmtDigits } = useLanguage();
  const isEn = locale === 'en';
  const fmt = fmtDigits;

  const [libraryView, setLibraryView] = useState<LibraryViewMode>('packages');
  const [packageJumpQuery, setPackageJumpQuery] = useState<string>('');

  // Clinical library state
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FormularyCategory>('all');
  const [formGroup, setFormGroup] = useState<ClinicalFormGroup>('all');
  const [sortMode, setSortMode] = useState<ClinicalSortMode>('default');
  const [highAlertOnly, setHighAlertOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [curatedAdrOnly, setCuratedAdrOnly] = useState(false);
  const [curatedOrganOnly, setCuratedOrganOnly] = useState(false);
  const [evidenceOnly, setEvidenceOnly] = useState(false);
  const [withIranPackOnly, setWithIranPackOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [savedIdsList, setSavedIdsList] = useState<string[]>(() =>
    loadSavedIds(STORAGE_KEY_CLINICAL_BOOKMARKS)
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  // Archive & manufacturer states
  const [iranQuery, setIranQuery] = useState('');
  const [iranVisible, setIranVisible] = useState(PAGE_SIZE);
  const [manufacturerQuery, setManufacturerQuery] = useState('');
  const [manufacturerFilter, setManufacturerFilter] = useState('all');
  const [manufacturerVisible, setManufacturerVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [
    query,
    category,
    formGroup,
    sortMode,
    highAlertOnly,
    savedOnly,
    curatedAdrOnly,
    curatedOrganOnly,
    evidenceOnly,
    withIranPackOnly,
  ]);

  useEffect(() => setIranVisible(PAGE_SIZE), [iranQuery]);
  useEffect(() => setManufacturerVisible(PAGE_SIZE), [manufacturerFilter, manufacturerQuery]);

  useEffect(() => {
    if (!compareOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCompareOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [compareOpen]);

  const savedIds = useMemo(() => new Set(savedIdsList), [savedIdsList]);

  const toggleSaveDrug = (drugId: string) => {
    setSavedIdsList((prev) => {
      const next = prev.includes(drugId) ? prev.filter((id) => id !== drugId) : [...prev, drugId];
      saveSavedIds(STORAGE_KEY_CLINICAL_BOOKMARKS, next);
      return next;
    });
  };

  const toggleCompareDrug = (drugId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(drugId)) return prev.filter((id) => id !== drugId);
      if (prev.length >= MAX_COMPARE) return [...prev.slice(1), drugId];
      return [...prev, drugId];
    });
  };

  // Precomputed clinical completeness maps
  const curatedAdrSet = useMemo(() => new Set(getCuratedAdrDrugIds()), []);
  const curatedOrganSet = useMemo(() => new Set(getCuratedOrganRuleIds()), []);

  const evidenceSet = useMemo(() => {
    const set = new Set<string>();
    for (const drug of catalog) {
      if (getClinicalEvidenceForDrug(drug.genericName).length > 0) set.add(drug.id);
    }
    return set;
  }, [catalog]);

  const ruleCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const drug of catalog) {
      map[drug.id] = getKnownRuleInteractionsForMedication(drug).length;
    }
    return map;
  }, [catalog]);

  const packageIndex = useMemo(
    () => buildPackageIndexForFormulary(catalog, OBSERVED_CATALOG_ADDITIONS),
    [catalog]
  );

  const activeKeys = useMemo(
    () => new Set(activeMedications.map((m) => getMedicationKey(m))),
    [activeMedications]
  );

  const categoryCounts = useMemo(() => countFormularyByCategory(catalog), [catalog]);

  const totals = useMemo(() => {
    let highAlert = 0;
    let curatedAdr = 0;
    let curatedOrgan = 0;
    let withEvidence = 0;
    let withPack = 0;
    for (const d of catalog) {
      if (d.safety.highAlert) highAlert++;
      if (curatedAdrSet.has(d.id)) curatedAdr++;
      if (curatedOrganSet.has(d.id)) curatedOrgan++;
      if (evidenceSet.has(d.id)) withEvidence++;
      if ((packageIndex.countByDrugId[d.id] ?? 0) > 0) withPack++;
    }
    return { highAlert, curatedAdr, curatedOrgan, withEvidence, withPack };
  }, [catalog, curatedAdrSet, curatedOrganSet, evidenceSet, packageIndex]);

  const cachedCount = useMemo(() => catalog.filter((item) => item.cachedFromAi).length, [catalog]);

  const filteredDrugs = useMemo(() => {
    const base = searchLocalFormulary(catalog, query, category, undefined, highAlertOnly);
    const refined = base.filter((drug) => {
      if (formGroup !== 'all' && getClinicalFormGroup(drug.dosageForm) !== formGroup) return false;
      if (savedOnly && !savedIds.has(drug.id)) return false;
      if (curatedAdrOnly && !curatedAdrSet.has(drug.id)) return false;
      if (curatedOrganOnly && !curatedOrganSet.has(drug.id)) return false;
      if (evidenceOnly && !evidenceSet.has(drug.id)) return false;
      if (withIranPackOnly && (packageIndex.countByDrugId[drug.id] ?? 0) === 0) return false;
      return true;
    });
    return sortFormularyDrugs(refined, sortMode, { ruleCounts: ruleCountMap });
  }, [
    catalog,
    query,
    category,
    highAlertOnly,
    formGroup,
    savedOnly,
    savedIds,
    curatedAdrOnly,
    curatedAdrSet,
    curatedOrganOnly,
    curatedOrganSet,
    evidenceOnly,
    evidenceSet,
    withIranPackOnly,
    packageIndex,
    sortMode,
    ruleCountMap,
  ]);

  const displayedDrugs = useMemo(
    () => filteredDrugs.slice(0, visibleCount),
    [filteredDrugs, visibleCount]
  );

  // Live active-prescription screening for currently visible cards only (fast & deterministic)
  const visibleActiveConflicts = useMemo(() => {
    const map: Record<string, { major: number; moderate: number; duplicates: number }> = {};
    if (activeMedications.length === 0) return map;
    for (const drug of displayedDrugs) {
      if (activeKeys.has(getMedicationKey(drug))) continue;
      const interactions = evaluateLocalInteractions([drug, ...activeMedications]).filter(
        (i) => i.drugA.includes(drug.genericName) || i.drugB.includes(drug.genericName)
      );
      const duplicates = evaluateDuplicateTherapies([drug, ...activeMedications]).filter((d) =>
        d.medications.some((label) => label.includes(drug.genericName))
      );
      if (interactions.length > 0 || duplicates.length > 0) {
        map[drug.id] = {
          major: interactions.filter((i) => i.severity === 'major').length,
          moderate: interactions.filter((i) => i.severity === 'moderate').length,
          duplicates: duplicates.length,
        };
      }
    }
    return map;
  }, [displayedDrugs, activeMedications, activeKeys]);

  const remainingCount = Math.max(0, filteredDrugs.length - displayedDrugs.length);

  const compareDrugs = useMemo(
    () =>
      compareIds
        .map((id) => catalog.find((d) => d.id === id))
        .filter((d): d is FormularyDrugRecord => Boolean(d)),
    [compareIds, catalog]
  );

  const hasClinicalFilters =
    query !== '' ||
    category !== 'all' ||
    formGroup !== 'all' ||
    sortMode !== 'default' ||
    highAlertOnly ||
    savedOnly ||
    curatedAdrOnly ||
    curatedOrganOnly ||
    evidenceOnly ||
    withIranPackOnly;

  const resetClinicalFilters = () => {
    setQuery('');
    setCategory('all');
    setFormGroup('all');
    setSortMode('default');
    setHighAlertOnly(false);
    setSavedOnly(false);
    setCuratedAdrOnly(false);
    setCuratedOrganOnly(false);
    setEvidenceOnly(false);
    setWithIranPackOnly(false);
  };

  // Archive & manufacturer memos
  const indexedMatches = useMemo(() => {
    const words = normalizeSearchText(iranQuery).split(' ').filter(Boolean);
    if (!words.length) return IRAN_REFERENCE_INDEX;
    return IRAN_REFERENCE_INDEX.filter((entry) => {
      const normalizedHeading = normalizeSearchText(entry.heading);
      return words.every((word) => normalizedHeading.includes(word));
    });
  }, [iranQuery]);
  const indexedShown = indexedMatches.slice(0, iranVisible);

  const matchedManufacturerProducts = useMemo(() => {
    const tokens = normalizeSearchText(manufacturerQuery).split(' ').filter(Boolean);
    return IRAN_MARKET_PRODUCT_EXEMPLARS.filter((product) => {
      if (manufacturerFilter !== 'all' && product.manufacturerId !== manufacturerFilter) {
        return false;
      }
      const maker = IRAN_MANUFACTURERS.find((m) => m.id === product.manufacturerId);
      const searchable = normalizeSearchText(
        [
          product.brand,
          product.genericName,
          product.strengthLabel,
          product.form,
          maker?.nameFa,
          maker?.nameEn,
        ].join(' ')
      );
      return tokens.every((token) => searchable.includes(token));
    });
  }, [manufacturerQuery, manufacturerFilter]);
  const manufacturerShown = matchedManufacturerProducts.slice(0, manufacturerVisible);

  const openPackagesForDrug = (drug: FormularyDrugRecord) => {
    const querySeed =
      packageIndex.firstQueryByDrugId[drug.id] ||
      drug.genericName.replace(/\([^)]*\)/g, '').split('/')[0].trim();
    setPackageJumpQuery(querySeed);
    setLibraryView('packages');
  };

  // Unified sub-navigation across all 5 library sections
  const libraryTabs: Array<{ id: LibraryViewMode; label: string; count?: number }> = [
    {
      id: 'packages',
      label: isEn ? 'Iran Packages & Photos' : 'بانک بسته‌ها و عکس',
      count: OBSERVED_CATALOG_ADDITIONS.length,
    },
    {
      id: 'clinical',
      label: isEn ? 'Clinical Monographs' : 'مونوگراف‌های بالینی',
      count: catalog.length,
    },
    {
      id: 'iran-products',
      label: isEn ? 'Manufacturers' : 'تولیدکنندگان ایرانی',
      count: IRAN_MARKET_PRODUCT_EXEMPLARS.length,
    },
    {
      id: 'iran-index',
      label: isEn ? 'Generic Archive' : 'نمایه آرشیوی ژنریک',
      count: IRAN_REFERENCE_INDEX.length,
    },
    {
      id: 'source-index',
      label: isEn ? 'Source Categories' : 'دسته‌های منابع',
    },
  ];

  const headerNav: ReactNode = (
    <nav
      aria-label={isEn ? 'Drug library sections' : 'بخش‌های کتابخانه دارویی'}
      data-testid="library-sub-nav"
      className="mb-4 flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1"
    >
      {libraryTabs.map((tab) => {
        const active = libraryView === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => setLibraryView(tab.id)}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              active
                ? 'bg-white text-teal-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`text-[11px] tabular-nums ${
                  active ? 'text-teal-700' : 'text-slate-400'
                }`}
              >
                ({fmt(tab.count)})
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  if (libraryView === 'packages') {
    return (
      <PackageCatalogueView
        clinicalCount={catalog.length}
        onOpenClinical={() => setLibraryView('clinical')}
        onOpenSources={() => setLibraryView('source-index')}
        catalog={catalog}
        onInspectMonograph={onInspectDrugMonograph}
        initialQuery={packageJumpQuery}
        onClearInitialQuery={() => setPackageJumpQuery('')}
        headerNav={headerNav}
      />
    );
  }

  if (libraryView === 'source-index') {
    return (
      <div className="space-y-2" dir={dir}>
        <div className="rounded-2xl border border-slate-200 bg-white px-4 pt-4 pb-1 sm:px-6">
          {headerNav}
        </div>
        <SourceCategoryIndex onBack={() => setLibraryView('packages')} />
      </div>
    );
  }

  if (libraryView === 'iran-products') {
    return (
      <section
        aria-label="نمونه محصولات و شرکت‌های داروسازی ایران"
        className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7"
        dir={dir}
      >
        {headerNav}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              {isEn ? 'Iranian Manufacturers & Products' : 'محصولات و تولیدکنندگان ایرانی'}
            </h1>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {fmt(IRAN_MARKET_PRODUCT_EXEMPLARS.length)}{' '}
              {isEn ? 'sample products from' : 'نمونه فرآورده از'}{' '}
              {fmt(IRAN_MANUFACTURERS.length)}{' '}
              {isEn ? 'manufacturers with declared source' : 'شرکت با منبع مشخص'}
            </p>
          </div>
        </div>
        <div
          className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-950"
          role="note"
        >
          این نمونه‌ها صرفاً اطلاعات شرکت/برند/قدرت/فرم دارویی از کاتالوگ ۲۰۲۴ یا فهرست ثانویه‌اند.
          ثبت IRC و وضعیت فعلی تولید/عرضه، تصویر بسته و قیمت هنوز از TTAC به‌طور مستقل تأیید نشده‌اند.
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="search"
            value={manufacturerQuery}
            onChange={(e) => setManufacturerQuery(e.target.value)}
            placeholder={
              isEn
                ? 'Search brand, active ingredient, strength or manufacturer'
                : 'جست‌وجوی برند، ماده مؤثره، قدرت یا تولیدکننده'
            }
            aria-label="جست‌وجوی محصولات دارویی ایرانی"
            className="min-h-[44px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:outline-none"
          />
          <select
            value={manufacturerFilter}
            onChange={(e) => setManufacturerFilter(e.target.value)}
            aria-label="فیلتر شرکت سازنده"
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="all">{isEn ? 'All manufacturers' : 'همه تولیدکنندگان'}</option>
            {IRAN_MANUFACTURERS.map((maker) => (
              <option key={maker.id} value={maker.id}>
                {maker.nameFa}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-3 text-xs text-slate-500" data-testid="iran-manufacturer-result-count">
          {fmt(matchedManufacturerProducts.length)} {isEn ? 'results' : 'نتیجه'}
        </p>
        {manufacturerShown.length === 0 ? (
          <p className="mt-6 text-sm text-slate-600">
            {isEn
              ? 'No products match this search.'
              : 'محصولی مطابق این جست‌وجو ثبت نشده است.'}
          </p>
        ) : (
          <ul
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
            data-testid="iran-manufacturer-products"
          >
            {manufacturerShown.map((product) => {
              const maker = IRAN_MANUFACTURERS.find((m) => m.id === product.manufacturerId);
              return (
                <li key={product.id} className="rounded-xl border border-slate-200 p-4">
                  <p className="text-sm font-bold text-slate-900">{product.brand}</p>
                  <p className="mt-1 text-xs text-slate-700">{product.genericName}</p>
                  <p className="mt-1 text-xs text-slate-600" dir="ltr">
                    {product.strengthLabel} · {product.form}
                  </p>
                  <p className="mt-2 text-xs font-medium text-slate-800">{maker?.nameFa}</p>
                  <p className="mt-2 text-[11px] text-amber-800">
                    IRC استعلام نشده · عکس مرجعِ مجاز ثبت نشده
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs">
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      href={product.sourceUrl}
                      className="font-semibold text-teal-700 underline underline-offset-2"
                    >
                      منبع ثبت محصول
                    </a>
                    {product.externalPhotoPageUrl && (
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href={product.externalPhotoPageUrl}
                        className="font-semibold text-teal-700 underline underline-offset-2"
                      >
                        مشاهده صفحه حاوی عکس محصول
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {matchedManufacturerProducts.length > manufacturerShown.length && (
          <button
            type="button"
            onClick={() => setManufacturerVisible((n) => n + PAGE_SIZE)}
            className="mt-5 min-h-[42px] rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-teal-800"
          >
            نمایش موارد بیشتر ({fmt(matchedManufacturerProducts.length - manufacturerShown.length)}{' '}
            باقی‌مانده)
          </button>
        )}
        <p className="mt-6 text-xs text-slate-600">
          بررسی شناسه اصالت و اطلاعات رسمی:{' '}
          <a
            href={IRAN_REGULATOR_PORTALS.ttac}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-teal-700 underline"
          >
            TTAC
          </a>
        </p>
      </section>
    );
  }

  if (libraryView === 'iran-index') {
    return (
      <section
        aria-label="نمایه آرشیوی داروهای ژنریک ایران"
        className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7"
        dir={dir}
      >
        {headerNav}
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            {isEn ? 'Iran Generic Drug Archive Index' : 'نمایه داروهای ژنریک ایران'}
          </h1>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            {fmt(IRAN_REFERENCE_INDEX.length)} عنوان استخراج‌شده از کتاب آرشیوی (
            {fmt(IRAN_INDEX_PROVENANCE.archiveYear)} میلادی)
          </p>
        </div>
        <div
          role="note"
          className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950"
        >
          این بخش فقط فهرست نام‌های موجود در یک کتاب قدیمی است؛ دوز، شکل دارویی، مجوز فروش فعلی،
          موجودی و ایمنی هیچ‌یک از این مدخل‌ها تأیید نشده‌اند. از این نمایه نباید برای تجویز، محاسبه
          دوز یا بررسی تداخل استفاده شود.
        </div>
        <div className="relative mt-5">
          <Search
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={iranQuery}
            onChange={(event) => setIranQuery(event.target.value)}
            aria-label="جست‌وجوی نام فارسی یا انگلیسی در نمایه تاریخی ایران"
            placeholder="جست‌وجوی فارسی یا انگلیسی؛ مانند ایبوپروفن، Ibuprofen، متفورمین"
            className="min-h-[46px] w-full rounded-lg border border-slate-300 bg-white py-2 pr-10 pl-4 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
          />
        </div>
        <p className="mt-3 text-xs text-slate-600" data-testid="iran-index-result-count">
          {fmt(indexedMatches.length)} نتیجه از {fmt(IRAN_REFERENCE_INDEX.length)} عنوان
        </p>
        {indexedShown.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed border-slate-200 p-5 text-sm text-slate-600">
            عنوانی مطابق عبارت جست‌وجو یافت نشد. املای فارسی یا انگلیسی را تغییر دهید.
          </p>
        ) : (
          <ul
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
            data-testid="iran-index-list"
          >
            {indexedShown.map((entry) => (
              <li key={entry.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-bold leading-7 text-slate-900">{entry.heading}</p>
                <p className="mt-2 text-xs text-slate-600">
                  صفحه PDF: {fmt(entry.sourcePdfPage)} · فقط نمایه تاریخی · فاقد تأیید بالینی
                </p>
              </li>
            ))}
          </ul>
        )}
        {indexedMatches.length > indexedShown.length && (
          <button
            type="button"
            onClick={() => setIranVisible((count) => count + PAGE_SIZE)}
            className="mt-5 min-h-[42px] rounded-lg border border-teal-200 bg-teal-50 px-4 py-2 text-sm font-bold text-teal-800 hover:bg-teal-100"
          >
            نمایش موارد بیشتر ({fmt(indexedMatches.length - indexedShown.length)} باقی‌مانده)
          </button>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label={
        isEn
          ? 'Offline Clinical Drug Library'
          : 'بانک دارویی آفلاین و استعلام سریع ژنریک'
      }
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7"
      dir={dir}
    >
      {headerNav}

      <div className="border-b border-slate-100 pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              {isEn
                ? 'Offline Clinical Drug Library'
                : 'بانک دارویی آفلاین جامع (استعلام سریع ژنریک)'}
            </h1>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              {isEn
                ? 'Instant offline search across clinical monographs with live interaction warnings against the active prescription, side-by-side comparison, and Iran package cross-links.'
                : 'جستجوی آنی آفلاین نام ژنریک، فارسی یا برند با بررسی زنده تداخل با نسخه فعال، مقایسه کنارهم داروها، فیلتر کامل‌بودن مستندات و پیوند مستقیم به عکس بسته‌های ایرانی.'}
            </p>
          </div>

          <div
            data-testid="formulary-total-badge"
            className="flex shrink-0 items-center gap-2 text-xs text-slate-500 tabular-nums"
          >
            <Database className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>
              {fmt(catalog.length)} {isEn ? 'drugs in' : 'قلم دارو در'}{' '}
              {storageEngine === 'indexeddb'
                ? isEn
                  ? 'local IndexedDB'
                  : 'IndexedDB محلی'
                : isEn
                  ? 'local memory'
                  : 'حافظه محلی'}
              {cachedCount > 0 ? ` · ${fmt(cachedCount)} ذخیره خودکار` : ''}
            </span>
          </div>
        </div>

        {/* Clinical Library Coverage Strip */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl bg-teal-50/80 p-3">
            <strong className="text-lg font-extrabold text-teal-900 tabular-nums">
              {fmt(catalog.length)}
            </strong>
            <p className="text-[11px] text-teal-900">
              {isEn ? 'Clinical monographs' : 'مونوگراف بالینی'}
            </p>
          </div>
          <div className="rounded-xl bg-red-50/80 p-3">
            <strong className="text-lg font-extrabold text-red-900 tabular-nums">
              {fmt(totals.highAlert)}
            </strong>
            <p className="text-[11px] text-red-900">
              {isEn ? 'High-alert drugs' : 'داروی پرخطر (High-Alert)'}
            </p>
          </div>
          <div className="rounded-xl bg-sky-50/80 p-3">
            <strong className="text-lg font-extrabold text-sky-900 tabular-nums">
              {fmt(totals.curatedAdr)} / {fmt(totals.curatedOrgan)}
            </strong>
            <p className="text-[11px] text-sky-900">
              {isEn ? 'ADR % / Renal-Hepatic' : 'جدول عوارض / کلیه و کبد'}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <strong className="text-lg font-extrabold text-slate-900 tabular-nums">
              {fmt(totals.withPack)}
            </strong>
            <p className="text-[11px] text-slate-700">
              {isEn ? 'Linked to Iran packs' : 'دارای بسته مرتبط در ایران'}
            </p>
          </div>
        </div>

        <details className="mt-3 rounded-xl border border-slate-200 px-4 py-3 text-sm">
          <summary className="cursor-pointer font-bold text-teal-800">
            {isEn
              ? 'US Drug Labels · openFDA Archive'
              : 'برچسب‌های دارویی آمریکا · openFDA'}
          </summary>
          <p className="my-2 text-xs leading-6 text-slate-600">
            نمایهٔ اکسل برای هر ژنریک، تعداد رکوردهای هم‌نام و یک نمونه برچسب آمریکایی را نشان می‌دهد.
            پیش از استفادهٔ بالینی، ترکیب، شکل، قدرت و راه مصرف فرآورده را بررسی کنید.
          </p>
          <div className="flex flex-wrap gap-4 text-teal-800 underline">
            <a href={import.meta.env.BASE_URL + 'openfda/formulary-labels.csv'} download>
              دریافت نمایهٔ اکسل (CSV)
            </a>
            <a href={import.meta.env.BASE_URL + 'openfda/example-labels.zip'} download>
              متن کامل ۵ برچسب نمونه (JSON)
            </a>
            <a href={import.meta.env.BASE_URL + 'openfda/manifest.json'} download>
              مشخصات فایل‌ها و SHA-256
            </a>
            <a
              href="https://open.fda.gov/apis/drug/label/download/"
              target="_blank"
              rel="noreferrer"
            >
              دانلود آرشیو از FDA
            </a>
          </div>
        </details>

        {/* Search + Dosage Form + Sort */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <Search
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="جستجوی نام ژنریک یا فارسی دارو در بانک آفلاین"
              placeholder={
                isEn
                  ? 'Search generic, Persian name, brand or indication…'
                  : 'جستجوی سریع: ریواروکسابان، لانتوس، نوافن، روآکوتان، Clopidogrel...'
              }
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="پاک کردن عبارت جستجو"
                className="absolute left-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <select
            aria-label={isEn ? 'Filter by dosage form' : 'فیلتر شکل دارویی'}
            value={formGroup}
            onChange={(e) => setFormGroup(e.target.value as ClinicalFormGroup)}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm lg:col-span-3"
          >
            {CLINICAL_FORM_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {isEn ? opt.labelEn : opt.labelFa}
              </option>
            ))}
          </select>

          <select
            aria-label={isEn ? 'Sort drugs' : 'مرتب‌سازی داروها'}
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as ClinicalSortMode)}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm lg:col-span-3"
          >
            <option value="default">{isEn ? 'Sort: Relevance' : 'مرتب‌سازی: مرتبط‌ترین'}</option>
            <option value="fa-asc">{isEn ? 'Persian name (A–Z)' : 'نام فارسی (الف–ی)'}</option>
            <option value="en-asc">{isEn ? 'Generic name (A–Z)' : 'نام انگلیسی (A–Z)'}</option>
            <option value="high-alert-first">
              {isEn ? 'High-alert first' : 'پرخطرها در ابتدا'}
            </option>
            <option value="most-rules">
              {isEn ? 'Most known interactions' : 'بیشترین تداخل شناخته‌شده'}
            </option>
          </select>
        </div>

        {/* Smart Clinical Filter Toggles */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={highAlertOnly}
            onClick={() => setHighAlertOnly((prev) => !prev)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              highAlertOnly
                ? 'border-red-300 bg-red-50 text-red-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isEn
                ? `High-Alert (${fmt(totals.highAlert)})`
                : `فقط پرخطر (${fmt(totals.highAlert)})`}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={savedOnly}
            onClick={() => setSavedOnly((prev) => !prev)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              savedOnly
                ? 'border-amber-400 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isEn
                ? `Saved (${fmt(savedIdsList.length)})`
                : `نشان‌شده‌ها (${fmt(savedIdsList.length)})`}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={curatedAdrOnly}
            onClick={() => setCuratedAdrOnly((prev) => !prev)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              curatedAdrOnly
                ? 'border-sky-300 bg-sky-50 text-sky-900'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>
              {isEn
                ? `ADR % table (${fmt(totals.curatedAdr)})`
                : `جدول عوارض با درصد (${fmt(totals.curatedAdr)})`}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={curatedOrganOnly}
            onClick={() => setCuratedOrganOnly((prev) => !prev)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              curatedOrganOnly
                ? 'border-teal-300 bg-teal-50 text-teal-900'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>
              {isEn
                ? `Renal / Hepatic (${fmt(totals.curatedOrgan)})`
                : `تعدیل کلیه/کبد (${fmt(totals.curatedOrgan)})`}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={evidenceOnly}
            onClick={() => setEvidenceOnly((prev) => !prev)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              evidenceOnly
                ? 'border-indigo-300 bg-indigo-50 text-indigo-900'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>
              {isEn
                ? `With sources (${fmt(totals.withEvidence)})`
                : `دارای منبع علمی (${fmt(totals.withEvidence)})`}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={withIranPackOnly}
            onClick={() => setWithIranPackOnly((prev) => !prev)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              withIranPackOnly
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Package className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isEn
                ? `Has Iran pack (${fmt(totals.withPack)})`
                : `دارای بسته ایرانی (${fmt(totals.withPack)})`}
            </span>
          </button>

          <span
            data-testid="formulary-result-count"
            className="ms-auto shrink-0 text-xs text-slate-500 tabular-nums"
          >
            {isEn
              ? `${fmt(filteredDrugs.length)} of ${fmt(catalog.length)} drugs`
              : `${fmt(filteredDrugs.length)} نتیجه از ${fmt(catalog.length)} دارو`}
          </span>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="group"
          aria-label="فیلتر رده درمانی داروها"
          className="mt-4 flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {FORMULARY_CATEGORIES.map((tab) => {
            const active = category === tab.id;
            const count = categoryCounts[tab.id] ?? 0;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(tab.id)}
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    active ? 'font-semibold text-teal-700' : 'text-slate-400'
                  }`}
                >
                  ({fmt(count)})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Side-by-side comparison tray */}
      {compareDrugs.length > 0 && (
        <div
          data-testid="formulary-compare-tray"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/80 px-4 py-3"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs text-teal-950">
            <ArrowLeftRight className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span className="font-bold">
              {isEn
                ? `Compare (${fmt(compareDrugs.length)}/${fmt(MAX_COMPARE)}):`
                : `لیست مقایسه (${fmt(compareDrugs.length)}/${fmt(MAX_COMPARE)}):`}
            </span>
            {compareDrugs.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => toggleCompareDrug(d.id)}
                className="inline-flex items-center gap-1 rounded-md border border-teal-300 bg-white px-2 py-1 text-[11px] font-semibold text-teal-900 hover:bg-teal-100"
              >
                <span>{d.persianName}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white"
            >
              {isEn ? 'Clear' : 'پاک‌سازی'}
            </button>
            <button
              type="button"
              disabled={compareDrugs.length < 2}
              onClick={() => setCompareOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-bold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isEn ? 'Compare side-by-side' : 'مقایسه کنار هم'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Results List */}
      {filteredDrugs.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            {savedOnly && savedIdsList.length === 0
              ? isEn
                ? 'No saved clinical drugs yet.'
                : 'هنوز دارویی نشان‌گذاری نشده است.'
              : query
                ? isEn
                  ? `No drugs found for "${query}".`
                  : `دارویی با عبارت «${query}» در این فیلتر یافت نشد`
                : isEn
                  ? 'No drugs match the selected filters.'
                  : 'دارویی با فیلتر انتخاب‌شده یافت نشد'}
          </p>
          <p className="mt-1 text-xs leading-6 text-slate-500">
            {isEn
              ? 'Try clearing filters or changing the search term.'
              : 'می‌توانید فیلتر رده درمانی، شکل دارویی یا کلیدواژه را تغییر دهید.'}
          </p>
          {hasClinicalFilters && (
            <button
              type="button"
              onClick={resetClinicalFilters}
              className="mt-3 inline-flex min-h-[36px] items-center rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {isEn
                ? `Show all ${fmt(catalog.length)} drugs`
                : `نمایش همه ${fmt(catalog.length)} دارو`}
            </button>
          )}
        </div>
      ) : (
        <>
          <ul
            className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2"
            data-testid="formulary-list"
          >
            {displayedDrugs.map((drug) => {
              const isInActivePrescription = activeKeys.has(getMedicationKey(drug));
              const isSaved = savedIds.has(drug.id);
              const isCompared = compareIds.includes(drug.id);
              const hasPendingReferenceNotes = evidenceSet.has(drug.id);
              const hasCuratedAdr = curatedAdrSet.has(drug.id);
              const hasCuratedOrgan = curatedOrganSet.has(drug.id);
              const ruleCount = ruleCountMap[drug.id] ?? 0;
              const iranPackCount = packageIndex.countByDrugId[drug.id] ?? 0;
              const activeConflict = visibleActiveConflicts[drug.id];

              return (
                <li
                  key={drug.id}
                  className={`flex flex-col justify-between rounded-xl border bg-white p-4 transition-colors duration-150 ${
                    activeConflict && activeConflict.major > 0
                      ? 'border-red-300 hover:border-red-400'
                      : 'border-slate-200/90 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <h2 className="text-base font-bold text-slate-900">
                            {drug.persianName}
                          </h2>
                          <span className="font-latin text-xs font-semibold text-slate-500">
                            {drug.genericName}
                          </span>
                          <span className="font-clinical-mono text-xs font-semibold text-teal-800">
                            {drug.strength}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          aria-pressed={isCompared}
                          aria-label={
                            isCompared
                              ? isEn
                                ? `Remove ${drug.genericName} from comparison`
                                : `حذف ${drug.persianName} از مقایسه`
                              : isEn
                                ? `Add ${drug.genericName} to comparison`
                                : `افزودن ${drug.persianName} به مقایسه`
                          }
                          onClick={() => toggleCompareDrug(drug.id)}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                            isCompared
                              ? 'border-teal-400 bg-teal-50 text-teal-800'
                              : 'border-slate-200 bg-white text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-pressed={isSaved}
                          aria-label={
                            isSaved
                              ? isEn
                                ? `Remove ${drug.genericName} from saved`
                                : `حذف ${drug.persianName} از نشان‌شده‌ها`
                              : isEn
                                ? `Save ${drug.genericName}`
                                : `نشان‌گذاری ${drug.persianName}`
                          }
                          onClick={() => toggleSaveDrug(drug.id)}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                            isSaved
                              ? 'border-amber-300 bg-amber-50 text-amber-700'
                              : 'border-slate-200 bg-white text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          <Bookmark
                            className={`h-3.5 w-3.5 ${isSaved ? 'fill-amber-500' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>

                    {/* Clean unboxed inline metadata */}
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span>{drug.dosageForm}</span>
                      <span aria-hidden="true">·</span>
                      <span>{drug.therapeuticClass}</span>
                      {drug.safety.highAlert && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                            <AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isEn ? 'High-Alert' : 'پرخطر'}</span>
                          </span>
                        </>
                      )}
                    </div>

                    {/* Clinical capability strip */}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                      {ruleCount > 0 && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700 tabular-nums">
                          {fmt(ruleCount)} {isEn ? 'interaction rules' : 'قاعده تداخل'}
                        </span>
                      )}
                      {hasCuratedAdr && (
                        <span className="rounded-md bg-sky-50 px-2 py-0.5 font-semibold text-sky-800">
                          {isEn ? 'ADR %' : 'عوارض %'}
                        </span>
                      )}
                      {hasCuratedOrgan && (
                        <span className="rounded-md bg-teal-50 px-2 py-0.5 font-semibold text-teal-800">
                          {isEn ? 'Renal/Hepatic' : 'تعدیل کلیه/کبد'}
                        </span>
                      )}
                      {hasPendingReferenceNotes && (
                        <span className="rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-900">
                          {isEn ? 'Sources pending review' : 'یادداشت علمی منبع‌دار'}
                        </span>
                      )}
                      {drug.cachedFromAi && (
                        <span className="rounded-md bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">
                          تولیدشده با AI؛ تأییدنشده
                        </span>
                      )}
                    </div>

                    {/* Live active-prescription warning */}
                    {activeConflict && (
                      <div
                        data-testid="formulary-active-rx-warning"
                        className={`mt-2.5 flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[11px] leading-5 ${
                          activeConflict.major > 0
                            ? 'border-red-200 bg-red-50 text-red-900'
                            : 'border-amber-200 bg-amber-50 text-amber-950'
                        }`}
                      >
                        {activeConflict.major > 0 ? (
                          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-700" aria-hidden="true" />
                        ) : (
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
                        )}
                        <span className="font-semibold">
                          {isEn
                            ? `Active Rx alert: ${[
                                activeConflict.major > 0 ? `${activeConflict.major} major` : '',
                                activeConflict.moderate > 0
                                  ? `${activeConflict.moderate} moderate`
                                  : '',
                                activeConflict.duplicates > 0
                                  ? `${activeConflict.duplicates} duplicate therapy`
                                  : '',
                              ]
                                .filter(Boolean)
                                .join(' · ')}`
                            : `هشدار نسبت به نسخه فعال: ${[
                                activeConflict.major > 0
                                  ? `${fmt(activeConflict.major)} تداخل شدید`
                                  : '',
                                activeConflict.moderate > 0
                                  ? `${fmt(activeConflict.moderate)} تداخل متوسط`
                                  : '',
                                activeConflict.duplicates > 0
                                  ? `${fmt(activeConflict.duplicates)} تکرار درمانی`
                                  : '',
                              ]
                                .filter(Boolean)
                                .join(' · ')}`}
                        </span>
                      </div>
                    )}

                    <p className="mt-2.5 line-clamp-2 text-xs leading-6 text-slate-700">
                      <strong className="font-semibold text-slate-900">
                        {isEn ? 'Adult dose: ' : 'دوز بزرگسالان: '}
                      </strong>
                      {drug.dosing.adultDose}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs leading-5 text-slate-500">
                      <strong className="font-medium text-slate-700">
                        {isEn ? 'Administration: ' : 'مصرف: '}
                      </strong>
                      {drug.usage.withFood}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div>
                      {iranPackCount > 0 && (
                        <button
                          type="button"
                          onClick={() => openPackagesForDrug(drug)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-teal-800 hover:bg-teal-50"
                        >
                          <Package className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {isEn
                              ? `${fmt(iranPackCount)} Iran packs`
                              : `${fmt(iranPackCount)} بسته ایرانی`}
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectDrugMonograph(drug)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <FileText className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        <span>{isEn ? 'Monograph' : 'مشاهده جزئیات'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddDrugToPrescription(drug)}
                        className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          isInActivePrescription
                            ? 'border border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                            : 'bg-teal-700 text-white hover:bg-teal-800'
                        }`}
                      >
                        {isInActivePrescription ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isEn ? 'In Active Rx' : 'در نسخه فعال'}</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isEn ? 'Add to Rx' : 'افزودن به نسخه'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {remainingCount > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <span>
                  {isEn
                    ? `Show next ${fmt(Math.min(PAGE_SIZE, remainingCount))} (${fmt(remainingCount)} remaining)`
                    : `نمایش ${fmt(Math.min(PAGE_SIZE, remainingCount))} داروی بعدی (${fmt(remainingCount)} مورد باقیمانده)`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredDrugs.length)}
                className="inline-flex min-h-[40px] items-center rounded-lg px-3 py-2 text-xs font-medium text-teal-700 transition-colors hover:bg-teal-50"
              >
                {isEn
                  ? `Show all ${fmt(filteredDrugs.length)}`
                  : `نمایش همه ${fmt(filteredDrugs.length)} مورد`}
              </button>
            </div>
          )}
        </>
      )}

      {/* Side-by-Side Clinical Comparison Modal */}
      {compareOpen && compareDrugs.length >= 2 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? 'Side-by-side drug comparison' : 'مقایسه بالینی داروها'}
          data-testid="formulary-compare-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4"
          onClick={() => setCompareOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {isEn
                    ? 'Side-by-Side Clinical Drug Comparison'
                    : 'مقایسه کنار هم مونوگراف‌های بالینی'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {isEn
                    ? 'Deterministic local data for pharmacist review only.'
                    : 'مقایسه داده‌های آفلاین کتابخانه جهت بازبینی سریع داروساز.'}
                </p>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close comparison' : 'بستن مقایسه'}
                onClick={() => setCompareOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="w-40 p-3 text-start font-bold text-slate-700">
                      {isEn ? 'Parameter' : 'شاخص بالینی'}
                    </th>
                    {compareDrugs.map((drug) => (
                      <th key={drug.id} className="p-3 text-start align-top">
                        <div className="text-sm font-extrabold text-slate-900">
                          {drug.persianName}
                        </div>
                        <div className="font-latin text-[11px] font-semibold text-slate-500">
                          {drug.genericName} · {drug.strength}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="p-3 font-semibold text-slate-700">
                      {isEn ? 'Class & Form' : 'رده و شکل دارویی'}
                    </td>
                    {compareDrugs.map((drug) => (
                      <td key={drug.id} className="p-3 align-top leading-5 text-slate-700">
                        {drug.therapeuticClass} · {drug.dosageForm}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700">
                      {isEn ? 'High-Alert / Rules' : 'پرخطر / قواعد تداخل'}
                    </td>
                    {compareDrugs.map((drug) => (
                      <td key={drug.id} className="p-3 align-top text-slate-700">
                        <span
                          className={
                            drug.safety.highAlert
                              ? 'font-bold text-red-700'
                              : 'font-medium text-slate-600'
                          }
                        >
                          {drug.safety.highAlert
                            ? isEn
                              ? 'High-Alert'
                              : 'پرخطر'
                            : isEn
                              ? 'Standard'
                              : 'معمول'}
                        </span>
                        {' · '}
                        {fmt(ruleCountMap[drug.id] ?? 0)}{' '}
                        {isEn ? 'rules' : 'قاعده تداخل'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700">
                      {isEn ? 'Adult Dose' : 'دوز بزرگسالان'}
                    </td>
                    {compareDrugs.map((drug) => (
                      <td key={drug.id} className="p-3 align-top leading-5 text-slate-800">
                        {drug.dosing.adultDose}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700">
                      {isEn ? 'Pediatric Dose' : 'دوز کودکان'}
                    </td>
                    {compareDrugs.map((drug) => (
                      <td key={drug.id} className="p-3 align-top leading-5 text-slate-700">
                        {drug.dosing.pediatricDose}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700">
                      {isEn ? 'Renal / Hepatic' : 'تعدیل کلیه و کبد'}
                    </td>
                    {compareDrugs.map((drug) => (
                      <td key={drug.id} className="p-3 align-top leading-5 text-slate-700">
                        {drug.dosing.renalHepaticAdjustment}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700">
                      {isEn ? 'Food & Timing' : 'نحوه و زمان مصرف'}
                    </td>
                    {compareDrugs.map((drug) => (
                      <td key={drug.id} className="p-3 align-top leading-5 text-slate-700">
                        <div>{drug.usage.withFood}</div>
                        <div className="mt-1 text-slate-500">{drug.usage.timing}</div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700">
                      {isEn ? 'Missed Dose' : 'دوز فراموش‌شده'}
                    </td>
                    {compareDrugs.map((drug) => (
                      <td key={drug.id} className="p-3 align-top leading-5 text-slate-700">
                        {drug.usage.missedDose}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700">
                      {isEn ? 'Pregnancy / Lactation' : 'بارداری و شیردهی'}
                    </td>
                    {compareDrugs.map((drug) => (
                      <td key={drug.id} className="p-3 align-top leading-5 text-slate-700">
                        {drug.safety.pregnancyLactation}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700">
                      {isEn ? 'ADR Profile' : 'تفکیک عوارض'}
                    </td>
                    {compareDrugs.map((drug) => {
                      const summary = getAdrSummary(getAdverseDrugReactions(drug));
                      return (
                        <td key={drug.id} className="p-3 align-top leading-5 text-slate-700">
                          {fmt(summary.commonCount)} رایج · {fmt(summary.seriousCount)} خطرناک
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-700">
                      {isEn ? 'Critical Warnings' : 'هشدارهای حیاتی'}
                    </td>
                    {compareDrugs.map((drug) => (
                      <td key={drug.id} className="p-3 align-top leading-5 text-red-900">
                        <ul className="list-disc space-y-1 ps-4">
                          {drug.safety.criticalWarnings.slice(0, 3).map((w, idx) => (
                            <li key={idx}>{w}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
