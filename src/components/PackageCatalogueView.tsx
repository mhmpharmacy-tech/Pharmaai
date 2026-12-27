import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  FileText,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  OBSERVED_CATALOG_ADDITIONS,
  type CatalogEvidenceSource,
  type ObservedCatalogAddition,
} from '../data/observedCatalogAdditions';
import type { FormularyDrugRecord } from '../data/localDrugFormulary';
import { IRAN_REGULATOR_PORTALS } from '../data/iranManufacturerProducts';
import {
  buildCategoryOptions,
  buildFormOptions,
  getAhfsSummary,
  getFormGroup,
  getPrimaryCategory,
  type PhotoFilterMode,
} from '../utils/catalogCategorization';
import {
  STORAGE_KEY_PACKAGE_BOOKMARKS,
  buildCompanyOptions,
  findMatchingFormularyDrug,
  loadSavedIds,
  saveSavedIds,
  sortPackages,
  type PackageSortMode,
} from '../utils/libraryEnhancements';
import { normalizeSearchText } from '../utils/localDrugSearch';
import { useLanguage } from '../i18n/LanguageContext';
import { CataloguePackagePhoto } from './CataloguePackagePhoto';

export const PACKAGE_SOURCES: Record<CatalogEvidenceSource, string> = {
  pillix: 'پیلیکس',
  darooyab: 'دارویاب',
  darukade: 'داروکده',
  manufacturer: 'سایت رسمی تولیدکننده',
  photo: 'مشاهدهٔ بسته',
};

const TYPES: ObservedCatalogAddition['productType'][] = [
  'دارو',
  'مکمل',
  'بهداشتی',
  'تجهیزات پزشکی',
  'غذایی',
];
const PAGE = 24;

import { isSafeCataloguePhotoUrl as isSafePhotoUrl, isVerifiedCataloguePhotoUrl } from '../utils/cataloguePhotoSources';

export interface PackageFilterExtras {
  categoryId?: string;
  formGroup?: string;
  photoFilter?: PhotoFilterMode;
  company?: string;
  savedIds?: ReadonlySet<string>;
  savedOnly?: boolean;
  sortMode?: PackageSortMode;
}

export function isVerifiedPackage(row: ObservedCatalogAddition): boolean {
  const gtin = row.gtinOnLabel ?? '';
  return (
    /^\d{14}$/.test(gtin) &&
    [...gtin].reverse().reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0) % 10 === 0 &&
    !!row.alsoObservedInPhoto &&
    isVerifiedCataloguePhotoUrl(row.packagePhotoUrl, gtin)
  );
}

export function verifiedPackageCount(rows: readonly ObservedCatalogAddition[]): number {
  return new Set(rows.filter(isVerifiedPackage).map((r) => r.gtinOnLabel)).size;
}

function matchesSource(row: ObservedCatalogAddition, source: string) {
  return source === 'all' || row.source === source || (source === 'pillix' && !!row.pillix);
}

export function filterPackages(
  rows: readonly ObservedCatalogAddition[],
  query: string,
  type: string,
  source: string,
  verifiedOnly: boolean,
  extras?: PackageFilterExtras
) {
  const tokens = normalizeSearchText(query).split(' ').filter(Boolean);
  const categoryId = extras?.categoryId ?? 'all';
  const formGroup = extras?.formGroup ?? 'all';
  const photoFilter = extras?.photoFilter ?? 'all';
  const company = extras?.company ?? 'all';
  const savedOnly = Boolean(extras?.savedOnly);
  const savedIds = extras?.savedIds;
  const sortMode: PackageSortMode = extras?.sortMode ?? 'default';

  const filtered = rows.filter((r) => {
    if (type !== 'all' && r.productType !== type) return false;
    if (!matchesSource(r, source)) return false;
    if (verifiedOnly && !isVerifiedPackage(r)) return false;
    if (categoryId !== 'all' && getPrimaryCategory(r).id !== categoryId) return false;
    if (formGroup !== 'all' && getFormGroup(r) !== formGroup) return false;
    if (photoFilter === 'with-photo' && !r.packagePhotoUrl) return false;
    if (photoFilter === 'no-photo' && !!r.packagePhotoUrl) return false;
    if (company !== 'all' && (r.labelCompany?.trim() ?? '') !== company) return false;
    if (savedOnly && (!savedIds || !savedIds.has(r.id))) return false;
    if (!tokens.length) return true;
    const category = getPrimaryCategory(r);
    const label = normalizeSearchText(
      [
        r.brand,
        r.brandFa,
        r.ingredient,
        r.labelCompany,
        r.form,
        r.strength,
        r.volumeMl,
        r.packCount,
        r.variant,
        r.gtinOnLabel,
        r.pillix && '0' + r.pillix.gtin,
        r.pillix && PACKAGE_SOURCES.pillix,
        r.ingredient === 'Permethrin' && 'پرمترین',
        r.productType,
        category.label,
        getAhfsSummary(r),
        PACKAGE_SOURCES[r.source],
      ]
        .filter(Boolean)
        .join(' ')
    );
    return tokens.every((t) => label.includes(t));
  });

  return sortPackages(filtered, sortMode);
}

interface PackageCatalogueViewProps {
  clinicalCount: number;
  onOpenClinical: () => void;
  onOpenSources: () => void;
  catalog?: FormularyDrugRecord[];
  onInspectMonograph?: (drug: FormularyDrugRecord) => void;
  initialQuery?: string;
  onClearInitialQuery?: () => void;
  headerNav?: ReactNode;
}

export function PackageCatalogueView({
  clinicalCount,
  onOpenClinical,
  onOpenSources,
  catalog,
  onInspectMonograph,
  initialQuery,
  onClearInitialQuery,
  headerNav,
}: PackageCatalogueViewProps) {
  const { locale, dir, fmtDigits } = useLanguage();
  const isEn = locale === 'en';
  const fmt = fmtDigits;

  const [query, setQuery] = useState(initialQuery ?? '');
  const [type, setType] = useState('all');
  const [source, setSource] = useState('all');
  const [categoryId, setCategoryId] = useState('all');
  const [formGroup, setFormGroup] = useState('all');
  const [company, setCompany] = useState('all');
  const [photoFilter, setPhotoFilter] = useState<PhotoFilterMode>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortMode, setSortMode] = useState<PackageSortMode>('default');
  const [limit, setLimit] = useState(PAGE);
  const [savedIdsList, setSavedIdsList] = useState<string[]>(() =>
    loadSavedIds(STORAGE_KEY_PACKAGE_BOOKMARKS)
  );
  const [copiedGtin, setCopiedGtin] = useState<string | null>(null);
  const [inspectedPkg, setInspectedPkg] = useState<ObservedCatalogAddition | null>(null);

  useEffect(() => {
    if (initialQuery !== undefined && initialQuery !== '') {
      setQuery(initialQuery);
      setType('all');
      setSource('all');
      setCategoryId('all');
      setFormGroup('all');
      setCompany('all');
      setPhotoFilter('all');
      setVerifiedOnly(false);
      setSavedOnly(false);
      setLimit(PAGE);
    }
  }, [initialQuery]);

  useEffect(() => {
    if (!inspectedPkg) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectedPkg(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedPkg]);

  const savedIds = useMemo(() => new Set(savedIdsList), [savedIdsList]);

  const toggleSavePackage = (pkgId: string) => {
    setSavedIdsList((prev) => {
      const next = prev.includes(pkgId)
        ? prev.filter((id) => id !== pkgId)
        : [...prev, pkgId];
      saveSavedIds(STORAGE_KEY_PACKAGE_BOOKMARKS, next);
      return next;
    });
  };

  const handleCopyGtin = async (gtin: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(gtin);
        setCopiedGtin(gtin);
        window.setTimeout(() => setCopiedGtin((curr) => (curr === gtin ? null : curr)), 1800);
      }
    } catch {
      // Clipboard blocked in sandboxed iframe — keep silent
    }
  };

  const all = OBSERVED_CATALOG_ADDITIONS;
  const verified = useMemo(() => verifiedPackageCount(all), [all]);
  const withPhotoTotal = useMemo(() => all.filter((r) => !!r.packagePhotoUrl).length, [all]);

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = { all: all.length };
    for (const r of all) counts[r.productType] = (counts[r.productType] ?? 0) + 1;
    return counts;
  }, [all]);

  const baseForOptions = useMemo(
    () =>
      all.filter(
        (r) =>
          (type === 'all' || r.productType === type) &&
          matchesSource(r, source)
      ),
    [all, type, source]
  );
  const categoryOptions = useMemo(() => buildCategoryOptions(baseForOptions), [baseForOptions]);
  const formOptions = useMemo(() => buildFormOptions(baseForOptions), [baseForOptions]);
  const companyOptions = useMemo(() => buildCompanyOptions(baseForOptions), [baseForOptions]);

  const filtered = useMemo(
    () =>
      filterPackages(all, query, type, source, verifiedOnly, {
        categoryId,
        formGroup,
        photoFilter,
        company,
        savedIds,
        savedOnly,
        sortMode,
      }),
    [
      all,
      query,
      type,
      source,
      verifiedOnly,
      categoryId,
      formGroup,
      photoFilter,
      company,
      savedIds,
      savedOnly,
      sortMode,
    ]
  );
  const visible = filtered.slice(0, limit);

  const hasActiveFilters =
    query !== '' ||
    type !== 'all' ||
    source !== 'all' ||
    categoryId !== 'all' ||
    formGroup !== 'all' ||
    company !== 'all' ||
    photoFilter !== 'all' ||
    verifiedOnly ||
    savedOnly ||
    sortMode !== 'default';

  const resetFilters = () => {
    setQuery('');
    setType('all');
    setSource('all');
    setCategoryId('all');
    setFormGroup('all');
    setCompany('all');
    setPhotoFilter('all');
    setVerifiedOnly(false);
    setSavedOnly(false);
    setSortMode('default');
    setLimit(PAGE);
    onClearInitialQuery?.();
  };

  const inspectedCategory = inspectedPkg ? getPrimaryCategory(inspectedPkg) : null;
  const inspectedAhfs = inspectedPkg ? getAhfsSummary(inspectedPkg) : null;
  const inspectedMonograph =
    inspectedPkg && catalog ? findMatchingFormularyDrug(inspectedPkg, catalog) : null;

  return (
    <section
      aria-label={isEn ? 'Iran Package & Product Catalogue' : 'بانک بسته‌ها و محصولات ایران'}
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
      dir={dir}
    >
      {headerNav}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            {isEn ? 'Iran Package & Product Catalogue' : 'بانک بسته‌ها و محصولات ایران'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isEn
              ? 'Indexed by Darooyab Martindale/AHFS therapeutic groups and Darukade specialist categories.'
              : 'دسته‌بندی‌شده بر اساس گروه‌های درمانی مارتیندیل/AHFS دارویاب و شاخه‌های تخصصی داروکده'}
          </p>
        </div>
        {!headerNav && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenClinical}
              className="rounded-lg border border-teal-700 px-3 py-2 text-sm font-bold text-teal-800 hover:bg-teal-50"
            >
              {isEn
                ? `Clinical Monographs (${fmt(clinicalCount)})`
                : `مونوگراف‌های بالینی (${fmt(clinicalCount)})`}
            </button>
            <button
              type="button"
              onClick={onOpenSources}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-teal-800 hover:bg-slate-50"
            >
              {isEn ? 'Source Categories' : 'دسته‌های منابع'}
            </button>
          </div>
        )}
      </div>

      <div
        className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"
        aria-label={isEn ? 'Library statistics' : 'آمار کتابخانه'}
      >
        <div className="rounded-xl bg-teal-50 p-3">
          <strong
            data-testid="verified-package-count"
            className="text-2xl font-extrabold text-teal-900 tabular-nums"
          >
            {fmt(verified)}
          </strong>
          <p className="text-xs text-teal-900">
            {isEn
              ? 'Unique packages matched by photo & barcode'
              : 'بستهٔ یکتا با عکس و بارکد تطبیق‌یافته'}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 p-3">
          <strong
            data-testid="package-reference-count"
            className="text-2xl font-extrabold text-slate-900 tabular-nums"
          >
            {fmt(all.length)}
          </strong>
          <p className="text-xs text-slate-700">
            {isEn ? 'Categorized product references' : 'مرجع محصول (دسته‌بندی‌شده)'}
          </p>
        </div>
        <div className="rounded-xl bg-sky-50 p-3">
          <strong
            data-testid="package-photo-count"
            className="text-2xl font-extrabold text-sky-900 tabular-nums"
          >
            {fmt(withPhotoTotal)}
          </strong>
          <p className="text-xs text-sky-900">
            {isEn ? 'Products with source package photo' : 'محصول دارای عکس واقعی منبع'}
          </p>
        </div>
      </div>

      <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-6 text-amber-900">
        {isEn
          ? 'Photo and barcode matching is not official regulatory verification, authenticity proof, stock confirmation, or clinical prescribing. This catalogue tracks packaging identity separately from the active prescription basket.'
          : 'تطبیق عکس و بارکد، تأیید رسمی، اصالت واحد، موجودی یا تجویز بالینی نیست. این بخش صرفاً کاتالوگ هویت بسته است و مستقیماً نسخه ایجاد نمی‌کند.'}
      </p>

      <div
        role="tablist"
        aria-label={isEn ? 'Main product categories' : 'دسته‌های اصلی محصولات'}
        className="mt-4 flex flex-wrap gap-2"
      >
        {(['all', ...TYPES] as const).map((t) => {
          const active = type === t;
          const label = t === 'all' ? (isEn ? 'All categories' : 'همه دسته‌ها') : t;
          return (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setType(t);
                setCategoryId('all');
                setFormGroup('all');
                setCompany('all');
                setLimit(PAGE);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                active
                  ? 'border-teal-700 bg-teal-700 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-300 hover:text-teal-800'
              }`}
            >
              {label} ({fmt(typeCounts[t] ?? 0)})
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <input
            type="search"
            aria-label={isEn ? 'Search product or barcode' : 'جست‌وجوی محصول یا بارکد'}
            placeholder={
              isEn
                ? 'Product name, generic, company, category or GTIN…'
                : 'نام محصول، ژنریک، شرکت، دسته یا GTIN…'
            }
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE);
              if (e.target.value === '') onClearInitialQuery?.();
            }}
            className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
          />
        </div>
        <select
          aria-label={isEn ? 'Therapeutic or specialist group' : 'گروه درمانی یا دسته تخصصی'}
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setLimit(PAGE);
          }}
          className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm"
        >
          <option value="all">
            {isEn
              ? `All groups (${fmt(categoryOptions.length)})`
              : `همه گروه‌های درمانی / تخصصی (${fmt(categoryOptions.length)})`}
          </option>
          {categoryOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label} ({fmt(c.count)})
            </option>
          ))}
        </select>
        <select
          aria-label={isEn ? 'Dosage form or product type' : 'شکل دارویی یا نوع محصول'}
          value={formGroup}
          onChange={(e) => {
            setFormGroup(e.target.value);
            setLimit(PAGE);
          }}
          className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm"
        >
          <option value="all">
            {isEn ? 'All dosage forms / types' : 'همه اشکال دارویی / انواع'}
          </option>
          {formOptions.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label} ({fmt(f.count)})
            </option>
          ))}
        </select>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <select
          aria-label={isEn ? 'Manufacturer' : 'شرکت سازنده'}
          value={company}
          onChange={(e) => {
            setCompany(e.target.value);
            setLimit(PAGE);
          }}
          className="min-h-10 max-w-[240px] rounded-lg border border-slate-300 bg-white px-3 text-sm"
        >
          <option value="all">
            {isEn
              ? `All manufacturers (${fmt(companyOptions.length)})`
              : `همه شرکت‌های سازنده (${fmt(companyOptions.length)})`}
          </option>
          {companyOptions.slice(0, 180).map((c) => (
            <option key={c.id} value={c.id}>
              {c.label} ({fmt(c.count)})
            </option>
          ))}
        </select>

        <select
          aria-label={isEn ? 'Source' : 'منبع محصول'}
          value={source}
          onChange={(e) => {
            setSource(e.target.value);
            setCategoryId('all');
            setCompany('all');
            setLimit(PAGE);
          }}
          className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
        >
          <option value="all">{isEn ? 'All sources' : 'همه منابع'}</option>
          {Object.entries(PACKAGE_SOURCES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>

        <select
          aria-label={isEn ? 'Photo status' : 'وضعیت عکس'}
          value={photoFilter}
          onChange={(e) => {
            setPhotoFilter(e.target.value as PhotoFilterMode);
            setLimit(PAGE);
          }}
          className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
        >
          <option value="all">{isEn ? 'All photo states' : 'همه وضعیت‌های عکس'}</option>
          <option value="with-photo">{isEn ? 'With source photo' : 'دارای عکس منبع'}</option>
          <option value="no-photo">{isEn ? 'Without photo' : 'بدون عکس'}</option>
        </select>

        <select
          aria-label={isEn ? 'Sort order' : 'مرتب‌سازی بسته‌ها'}
          value={sortMode}
          onChange={(e) => {
            setSortMode(e.target.value as PackageSortMode);
            setLimit(PAGE);
          }}
          className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
        >
          <option value="default">
            {isEn ? 'Sort: Verified & photo first' : 'مرتب‌سازی: تطبیق‌یافته و عکس‌دار'}
          </option>
          <option value="fa-asc">{isEn ? 'Persian name (A–Z)' : 'نام فارسی (الف–ی)'}</option>
          <option value="en-asc">{isEn ? 'English brand (A–Z)' : 'نام انگلیسی (A–Z)'}</option>
          <option value="company-asc">{isEn ? 'Manufacturer' : 'شرکت سازنده'}</option>
          <option value="pack-desc">
            {isEn ? 'Largest pack / volume' : 'بیشترین تعداد / حجم بسته'}
          </option>
        </select>

        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => {
              setVerifiedOnly(e.target.checked);
              setLimit(PAGE);
            }}
          />
          {isEn ? 'Verified packages only' : 'فقط بسته‌های تطبیق‌یافته'}
        </label>

        <button
          type="button"
          aria-pressed={savedOnly}
          onClick={() => {
            setSavedOnly((prev) => !prev);
            setLimit(PAGE);
          }}
          className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
            savedOnly
              ? 'border-amber-400 bg-amber-50 text-amber-900'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {isEn
              ? `Saved (${fmt(savedIdsList.length)})`
              : `نشان‌شده‌ها (${fmt(savedIdsList.length)})`}
          </span>
        </button>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-10 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-teal-800 hover:bg-slate-50"
          >
            {isEn ? 'Reset filters' : 'پاک کردن فیلترها'}
          </button>
        )}
      </div>

      <p role="status" className="mt-4 text-xs text-slate-600">
        {isEn
          ? `${fmt(filtered.length)} references match · ${fmt(verifiedPackageCount(filtered))} verified with photo & barcode · ${fmt(filtered.filter((r) => !!r.packagePhotoUrl).length)} with photo`
          : `${fmt(filtered.length)} مرجع مطابق جست‌وجو · ${fmt(verifiedPackageCount(filtered))} بسته با عکس و بارکد · ${fmt(filtered.filter((r) => !!r.packagePhotoUrl).length)} دارای عکس`}
      </p>

      {!visible.length && (
        <p className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-sm text-slate-600">
          {savedOnly && savedIdsList.length === 0
            ? isEn
              ? 'No packages saved yet. Click the bookmark icon on any package card to save it.'
              : 'هنوز بسته‌ای نشان‌گذاری نشده است. روی آیکون نشانک کنار کارت هر بسته کلیک کنید.'
            : isEn
              ? 'No matching packages found. Try adjusting filters or search terms.'
              : 'موردی پیدا نشد. فیلترها یا نام محصول را تغییر دهید.'}
        </p>
      )}

      <ul
        className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        data-testid="package-catalogue-grid"
      >
        {visible.map((r) => {
          const category = getPrimaryCategory(r);
          const ahfs = getAhfsSummary(r);
          const isSaved = savedIds.has(r.id);
          const verifiedPkg = isVerifiedPackage(r);
          const matchedMonograph = catalog ? findMatchingFormularyDrug(r, catalog) : null;
          const canZoom = isSafePhotoUrl(r.packagePhotoUrl);

          return (
            <li
              key={r.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 transition-colors hover:border-slate-300"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-1">
                      <h2 className="text-sm font-bold text-slate-900">{r.brandFa}</h2>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                        {r.productType}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600" dir="ltr">
                      {r.brand}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={isSaved}
                    aria-label={
                      isSaved
                        ? isEn
                          ? `Remove ${r.brandFa} from saved`
                          : `حذف ${r.brandFa} از نشان‌شده‌ها`
                        : isEn
                          ? `Save ${r.brandFa}`
                          : `نشان‌گذاری ${r.brandFa}`
                    }
                    onClick={() => toggleSavePackage(r.id)}
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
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

                <p className="mt-1.5 text-[11px] font-medium text-teal-800" data-testid="package-card-category">
                  {isEn ? 'Category:' : 'دسته:'} {category.label}
                </p>
                {ahfs && (
                  <p className="mt-0.5 line-clamp-2 text-[10px] leading-4 text-slate-500">
                    {ahfs}
                  </p>
                )}

                <div className="mt-2 flex items-start gap-2">
                  <CataloguePackagePhoto name={r.brandFa} url={r.packagePhotoUrl} />
                  {canZoom && (
                    <button
                      type="button"
                      onClick={() => setInspectedPkg(r)}
                      aria-label={
                        isEn
                          ? `Inspect details and enlarge photo for ${r.brandFa}`
                          : `بزرگ‌نمایی عکس و جزئیات ${r.brandFa}`
                      }
                      className="mt-2 inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <ZoomIn className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                      <span>{isEn ? 'Inspect' : 'بزرگ‌نمایی'}</span>
                    </button>
                  )}
                </div>

                {!r.packagePhotoUrl && (
                  <p className="mt-2 text-[11px] text-amber-800">
                    {isEn ? 'Exact package photo not yet indexed' : 'عکس دقیق بسته هنوز ثبت نشده'}
                  </p>
                )}

                <p className="mt-2 text-xs leading-6 text-slate-700">
                  {[
                    r.ingredient,
                    r.strength,
                    r.form,
                    r.variant,
                    r.volumeMl ? `${fmt(r.volumeMl)} ${isEn ? 'mL' : 'میلی‌لیتر'}` : undefined,
                    r.packCount
                      ? `${fmt(r.packCount)} ${isEn ? 'units/pack' : 'عدد در بسته'}`
                      : undefined,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {r.labelCompany && <p className="text-xs text-slate-600">{r.labelCompany}</p>}
                <p
                  className={
                    verifiedPkg
                      ? 'mt-2 text-xs font-bold text-teal-800'
                      : 'mt-2 text-xs text-amber-800'
                  }
                >
                  {verifiedPkg
                    ? isEn
                      ? 'Photo & barcode matched'
                      : 'عکس و بارکد تطبیق‌یافته'
                    : isEn
                      ? 'Identity reference · needs pack check'
                      : 'مرجع هویت؛ نیازمند تطبیق بسته'}
                </p>

                {r.pillix && (
                  <a className="block text-xs text-teal-800 underline" target="_blank" rel="noopener noreferrer"
                    href={r.pillix.source}>
                    {isEn ? 'Pillix GTIN (label unverified)' : 'شناسهٔ پیلیکس (تأییدنشده روی بسته)'} <bdi>{r.pillix.gtin}</bdi>
                  </a>
                )}
                {r.gtinOnLabel && (
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-600">
                    <span>
                      GTIN:{' '}
                      <span dir="ltr" className="font-mono">
                        {r.gtinOnLabel}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyGtin(r.gtinOnLabel!)}
                      aria-label={isEn ? 'Copy GTIN barcode' : 'کپی بارکد GTIN'}
                      className="inline-flex items-center gap-1 rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-teal-800"
                    >
                      {copiedGtin === r.gtinOnLabel ? (
                        <>
                          <Check className="h-3 w-3 text-teal-700" aria-hidden="true" />
                          <span>{isEn ? 'Copied' : 'کپی شد'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>{isEn ? 'Copy' : 'کپی'}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  {r.sourceUrl && (
                    <a
                      className="inline-flex items-center gap-1 font-semibold text-teal-700 underline"
                      href={r.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>
                        {isEn ? 'Source:' : 'منبع:'} {PACKAGE_SOURCES[r.source]}
                      </span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setInspectedPkg(r)}
                    className="font-semibold text-slate-600 hover:text-teal-800 hover:underline"
                  >
                    {isEn ? 'Details' : 'جزئیات بسته'}
                  </button>
                </div>

                {matchedMonograph && onInspectMonograph && (
                  <button
                    type="button"
                    onClick={() => onInspectMonograph(matchedMonograph)}
                    className="inline-flex items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2 py-1 text-[11px] font-semibold text-teal-800 hover:bg-teal-100"
                  >
                    <FileText className="h-3 w-3" aria-hidden="true" />
                    <span>{isEn ? 'Monograph' : 'مونوگراف بالینی'}</span>
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {visible.length < filtered.length && (
        <button
          className="mt-4 min-h-11 rounded-lg border border-teal-700 px-4 text-sm font-bold text-teal-800 hover:bg-teal-50"
          type="button"
          onClick={() => setLimit((n) => n + PAGE)}
        >
          {isEn
            ? `Show more (${fmt(filtered.length - visible.length)} remaining)`
            : `نمایش بیشتر (${fmt(filtered.length - visible.length)} باقی‌مانده)`}
        </button>
      )}

      {/* Package Detail & Zoom Lightbox Modal */}
      {inspectedPkg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? 'Package details' : 'جزئیات بسته و عکس'}
          data-testid="package-detail-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4"
          onClick={() => setInspectedPkg(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">{inspectedPkg.brandFa}</h2>
                <p className="text-xs font-medium text-slate-600" dir="ltr">
                  {inspectedPkg.brand}
                </p>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close dialog' : 'بستن پنجره'}
                onClick={() => setInspectedPkg(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isSafePhotoUrl(inspectedPkg.packagePhotoUrl) && (
              <div className="mt-4 flex justify-center rounded-xl border border-slate-100 bg-slate-50 p-4">
                <img
                  src={inspectedPkg.packagePhotoUrl}
                  alt={`عکس بستهٔ ${inspectedPkg.brandFa}`}
                  referrerPolicy="no-referrer"
                  className="max-h-72 w-auto rounded-lg object-contain"
                />
              </div>
            )}

            <dl className="mt-4 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-2.5">
                <dt className="text-slate-500">{isEn ? 'Product type' : 'نوع محصول'}</dt>
                <dd className="mt-0.5 font-bold text-slate-900">{inspectedPkg.productType}</dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <dt className="text-slate-500">{isEn ? 'Category' : 'دسته تخصصی'}</dt>
                <dd className="mt-0.5 font-bold text-teal-900">{inspectedCategory?.label}</dd>
              </div>
              {inspectedPkg.ingredient && (
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <dt className="text-slate-500">{isEn ? 'Active ingredient' : 'ماده مؤثره'}</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900" dir="ltr">
                    {inspectedPkg.ingredient}
                  </dd>
                </div>
              )}
              {inspectedPkg.labelCompany && (
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <dt className="text-slate-500">{isEn ? 'Manufacturer' : 'شرکت سازنده'}</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">{inspectedPkg.labelCompany}</dd>
                </div>
              )}
              {(inspectedPkg.strength || inspectedPkg.form) && (
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <dt className="text-slate-500">{isEn ? 'Strength & form' : 'قدرت و شکل دارویی'}</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {[inspectedPkg.strength, inspectedPkg.form].filter(Boolean).join(' · ')}
                  </dd>
                </div>
              )}
              {(inspectedPkg.packCount || inspectedPkg.volumeMl) && (
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <dt className="text-slate-500">{isEn ? 'Pack size / volume' : 'تعداد / حجم بسته'}</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {[
                      inspectedPkg.packCount
                        ? `${fmt(inspectedPkg.packCount)} ${isEn ? 'units' : 'عدد'}`
                        : undefined,
                      inspectedPkg.volumeMl
                        ? `${fmt(inspectedPkg.volumeMl)} ${isEn ? 'mL' : 'میلی‌لیتر'}`
                        : undefined,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </dd>
                </div>
              )}
              {inspectedPkg.pillix && (
                <div className="rounded-lg bg-slate-50 p-2.5 sm:col-span-2">
                  <dt>{isEn ? 'Pillix GTIN (label unverified)' : 'شناسهٔ پیلیکس (تأییدنشده روی بسته)'}</dt>
                  <dd><a className="text-teal-800 underline" target="_blank" rel="noopener noreferrer"
                    href={inspectedPkg.pillix.source}><bdi>{inspectedPkg.pillix.gtin}</bdi></a></dd>
                </div>
              )}
              {inspectedPkg.gtinOnLabel && (
                <div className="rounded-lg bg-slate-50 p-2.5 sm:col-span-2">
                  <dt className="text-slate-500">GTIN</dt>
                  <dd className="mt-0.5 flex items-center justify-between gap-2 font-mono font-bold text-slate-900">
                    <span dir="ltr">{inspectedPkg.gtinOnLabel}</span>
                    <button
                      type="button"
                      onClick={() => handleCopyGtin(inspectedPkg.gtinOnLabel!)}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 font-sans text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {copiedGtin === inspectedPkg.gtinOnLabel ? (
                        <>
                          <Check className="h-3 w-3 text-teal-700" aria-hidden="true" />
                          <span>{isEn ? 'Copied' : 'کپی شد'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>{isEn ? 'Copy barcode' : 'کپی بارکد'}</span>
                        </>
                      )}
                    </button>
                  </dd>
                </div>
              )}
            </dl>

            {inspectedAhfs && (
              <p className="mt-3 text-xs leading-5 text-slate-600">{inspectedAhfs}</p>
            )}

            <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-950">
              {isEn
                ? 'This reference image and metadata are for visual comparison only. Official registration, authenticity, and recall status must be verified via TTAC.'
                : 'این تصویر و اطلاعات صرفاً برای مقایسه ظاهری بسته است. اصالت، ثبت IRC و وضعیت مجوز باید از طریق سامانه رسمی TTAC استعلام شود.'}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <div className="flex flex-wrap gap-2">
                {inspectedPkg.sourceUrl && (
                  <a
                    href={inspectedPkg.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-teal-800 hover:bg-slate-50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isEn ? 'Source page' : 'صفحه منبع'} ({PACKAGE_SOURCES[inspectedPkg.source]})
                    </span>
                  </a>
                )}
                <a
                  href={IRAN_REGULATOR_PORTALS.ttac}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isEn ? 'Check TTAC' : 'استعلام TTAC'}</span>
                </a>
              </div>

              {inspectedMonograph && onInspectMonograph && (
                <button
                  type="button"
                  onClick={() => {
                    setInspectedPkg(null);
                    onInspectMonograph(inspectedMonograph);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-bold text-white hover:bg-teal-800"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isEn ? 'Open clinical monograph' : 'مشاهده مونوگراف بالینی مرتبط'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
