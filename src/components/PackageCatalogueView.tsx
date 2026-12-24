import { useMemo, useState } from 'react';
import { OBSERVED_CATALOG_ADDITIONS, type ObservedCatalogAddition, type CatalogEvidenceSource } from '../data/observedCatalogAdditions';
import {
  buildCategoryOptions,
  buildFormOptions,
  getAhfsSummary,
  getFormGroup,
  getPrimaryCategory,
  type PhotoFilterMode,
} from '../utils/catalogCategorization';
import { normalizeSearchText } from '../utils/localDrugSearch';
import { formatPersianDigits as fa } from '../utils/pharmacyLogic';
import { CataloguePackagePhoto } from './CataloguePackagePhoto';

export const PACKAGE_SOURCES: Record<CatalogEvidenceSource, string> = {
  darooyab: 'دارویاب', darukade: 'داروکده', photo: 'مشاهدهٔ بسته',
};
const TYPES: ObservedCatalogAddition['productType'][] = ['دارو', 'مکمل', 'بهداشتی', 'تجهیزات پزشکی', 'غذایی'];
const PAGE = 24;

export interface PackageFilterExtras {
  categoryId?: string;
  formGroup?: string;
  photoFilter?: PhotoFilterMode;
}

export function isVerifiedPackage(row: ObservedCatalogAddition): boolean {
  const gtin = row.gtinOnLabel ?? '';
  return /^\d{14}$/.test(gtin) && [...gtin].reverse().reduce((s,d,i) => s + Number(d) * (i % 2 ? 3 : 1),0) % 10 === 0
    && !!row.alsoObservedInPhoto && /^https:\/\/statics\.darukade\.com\/Images\/Products\/\d+\.jpg$/.test(row.packagePhotoUrl ?? '');
}
export function verifiedPackageCount(rows: readonly ObservedCatalogAddition[]): number {
  return new Set(rows.filter(isVerifiedPackage).map(r => r.gtinOnLabel)).size;
}
export function filterPackages(
  rows: readonly ObservedCatalogAddition[],
  query: string,
  type: string,
  source: string,
  verifiedOnly: boolean,
  extras?: PackageFilterExtras,
) {
  const tokens = normalizeSearchText(query).split(' ').filter(Boolean);
  const categoryId = extras?.categoryId ?? 'all';
  const formGroup = extras?.formGroup ?? 'all';
  const photoFilter = extras?.photoFilter ?? 'all';
  return rows.filter(r => {
    if (type !== 'all' && r.productType !== type) return false;
    if (source !== 'all' && r.source !== source) return false;
    if (verifiedOnly && !isVerifiedPackage(r)) return false;
    if (categoryId !== 'all' && getPrimaryCategory(r).id !== categoryId) return false;
    if (formGroup !== 'all' && getFormGroup(r) !== formGroup) return false;
    if (photoFilter === 'with-photo' && !r.packagePhotoUrl) return false;
    if (photoFilter === 'no-photo' && !!r.packagePhotoUrl) return false;
    if (!tokens.length) return true;
    const category = getPrimaryCategory(r);
    const label = normalizeSearchText([
      r.brand, r.brandFa, r.ingredient, r.labelCompany, r.form, r.strength,
      r.volumeMl, r.packCount, r.variant, r.gtinOnLabel, r.productType,
      category.label, getAhfsSummary(r), PACKAGE_SOURCES[r.source],
    ].filter(Boolean).join(' '));
    return tokens.every(t => label.includes(t));
  }).sort((a,b) => Number(isVerifiedPackage(b)) - Number(isVerifiedPackage(a)) || Number(!!b.packagePhotoUrl) - Number(!!a.packagePhotoUrl));
}

export function PackageCatalogueView({ clinicalCount, onOpenClinical, onOpenSources }: {
  clinicalCount: number; onOpenClinical: () => void; onOpenSources: () => void;
}) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [source, setSource] = useState('all');
  const [categoryId, setCategoryId] = useState('all');
  const [formGroup, setFormGroup] = useState('all');
  const [photoFilter, setPhotoFilter] = useState<PhotoFilterMode>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [limit, setLimit] = useState(PAGE);

  const all = OBSERVED_CATALOG_ADDITIONS;
  const verified = useMemo(() => verifiedPackageCount(all), [all]);
  const withPhotoTotal = useMemo(() => all.filter(r => !!r.packagePhotoUrl).length, [all]);

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = { all: all.length };
    for (const r of all) counts[r.productType] = (counts[r.productType] ?? 0) + 1;
    return counts;
  }, [all]);

  const baseForOptions = useMemo(
    () => all.filter(r => (type === 'all' || r.productType === type) && (source === 'all' || r.source === source)),
    [all, type, source],
  );
  const categoryOptions = useMemo(() => buildCategoryOptions(baseForOptions), [baseForOptions]);
  const formOptions = useMemo(() => buildFormOptions(baseForOptions), [baseForOptions]);

  const filtered = useMemo(
    () => filterPackages(all, query, type, source, verifiedOnly, { categoryId, formGroup, photoFilter }),
    [all, query, type, source, verifiedOnly, categoryId, formGroup, photoFilter],
  );
  const visible = filtered.slice(0, limit);

  const hasActiveFilters = query !== '' || type !== 'all' || source !== 'all' || categoryId !== 'all' || formGroup !== 'all' || photoFilter !== 'all' || verifiedOnly;
  const resetFilters = () => {
    setQuery('');
    setType('all');
    setSource('all');
    setCategoryId('all');
    setFormGroup('all');
    setPhotoFilter('all');
    setVerifiedOnly(false);
    setLimit(PAGE);
  };

  return <section aria-label="بانک بسته‌ها و محصولات ایران" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6" dir="rtl">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">بانک بسته‌ها و محصولات ایران</h1>
        <p className="mt-1 text-sm text-slate-600">دسته‌بندی‌شده بر اساس گروه‌های درمانی مارتیندیل/AHFS دارویاب و شاخه‌های تخصصی داروکده</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onOpenClinical} className="rounded-lg border border-teal-700 px-3 py-2 text-sm font-bold text-teal-800">مونوگراف‌های بالینی ({fa(clinicalCount)})</button>
        <button type="button" onClick={onOpenSources} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-teal-800">دسته‌های منابع</button>
      </div>
    </div>

    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3" aria-label="آمار کتابخانه">
      <div className="rounded-xl bg-teal-50 p-3">
        <strong data-testid="verified-package-count" className="text-2xl font-extrabold text-teal-900">{fa(verified)}</strong>
        <p className="text-xs text-teal-900">بستهٔ یکتا با عکس و بارکد تطبیق‌یافته</p>
      </div>
      <div className="rounded-xl bg-slate-50 p-3">
        <strong data-testid="package-reference-count" className="text-2xl font-extrabold text-slate-900">{fa(all.length)}</strong>
        <p className="text-xs text-slate-700">مرجع محصول (دسته‌بندی‌شده)</p>
      </div>
      <div className="rounded-xl bg-sky-50 p-3">
        <strong data-testid="package-photo-count" className="text-2xl font-extrabold text-sky-900">{fa(withPhotoTotal)}</strong>
        <p className="text-xs text-sky-900">محصول دارای عکس واقعی منبع</p>
      </div>
    </div>

    <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-6 text-amber-900">تطبیق عکس و بارکد، تأیید رسمی، اصالت واحد، موجودی یا تجویز بالینی نیست. این بخش صرفاً کاتالوگ هویت بسته است و به نسخه اضافه نمی‌کند.</p>

    <div role="tablist" aria-label="دسته‌های اصلی محصولات" className="mt-4 flex flex-wrap gap-2">
      {(['all', ...TYPES] as const).map((t) => {
        const active = type === t;
        const label = t === 'all' ? 'همه دسته‌ها' : t;
        return (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => { setType(t); setCategoryId('all'); setFormGroup('all'); setLimit(PAGE); }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
              active
                ? 'border-teal-700 bg-teal-700 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-300 hover:text-teal-800'
            }`}
          >
            {label} ({fa(typeCounts[t] ?? 0)})
          </button>
        );
      })}
    </div>

    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
      <input
        type="search"
        aria-label="جست‌وجوی محصول یا بارکد"
        placeholder="نام محصول، ژنریک، شرکت، دسته یا GTIN…"
        value={query}
        onChange={e => { setQuery(e.target.value); setLimit(PAGE); }}
        className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm sm:col-span-2"
      />
      <select
        aria-label="گروه درمانی یا دسته تخصصی"
        value={categoryId}
        onChange={e => { setCategoryId(e.target.value); setLimit(PAGE); }}
        className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm"
      >
        <option value="all">همه گروه‌های درمانی / تخصصی ({fa(categoryOptions.length)})</option>
        {categoryOptions.map(c => (
          <option key={c.id} value={c.id}>{c.label} ({fa(c.count)})</option>
        ))}
      </select>
      <select
        aria-label="شکل دارویی یا نوع محصول"
        value={formGroup}
        onChange={e => { setFormGroup(e.target.value); setLimit(PAGE); }}
        className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm"
      >
        <option value="all">همه اشکال دارویی / انواع</option>
        {formOptions.map(f => (
          <option key={f.id} value={f.id}>{f.label} ({fa(f.count)})</option>
        ))}
      </select>
    </div>

    <div className="mt-2 flex flex-wrap items-center gap-2">
      <select
        aria-label="منبع محصول"
        value={source}
        onChange={e => { setSource(e.target.value); setCategoryId('all'); setLimit(PAGE); }}
        className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm"
      >
        <option value="all">همه منابع</option>
        {Object.entries(PACKAGE_SOURCES).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      <select
        aria-label="وضعیت عکس"
        value={photoFilter}
        onChange={e => { setPhotoFilter(e.target.value as PhotoFilterMode); setLimit(PAGE); }}
        className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm"
      >
        <option value="all">همه وضعیت‌های عکس</option>
        <option value="with-photo">دارای عکس منبع</option>
        <option value="no-photo">بدون عکس</option>
      </select>
      <label className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
        <input type="checkbox" checked={verifiedOnly} onChange={e => { setVerifiedOnly(e.target.checked); setLimit(PAGE); }}/> فقط بسته‌های تطبیق‌یافته
      </label>
      {hasActiveFilters && (
        <button
          type="button"
          onClick={resetFilters}
          className="min-h-10 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-teal-800 hover:bg-slate-50"
        >
          پاک کردن فیلترها
        </button>
      )}
    </div>

    <p role="status" className="mt-4 text-xs text-slate-600">
      {fa(filtered.length)} مرجع مطابق جست‌وجو · {fa(verifiedPackageCount(filtered))} بسته با عکس و بارکد · {fa(filtered.filter(r => !!r.packagePhotoUrl).length)} دارای عکس
    </p>
    {!visible.length && <p className="mt-5 text-sm text-slate-600">موردی پیدا نشد. فیلترها یا نام محصول را تغییر دهید.</p>}
    <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="package-catalogue-grid">
      {visible.map(r => {
        const category = getPrimaryCategory(r);
        const ahfs = getAhfsSummary(r);
        return (
          <li key={r.id} className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-start justify-between gap-1">
              <h2 className="text-sm font-bold text-slate-900">{r.brandFa}</h2>
              <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700">{r.productType}</span>
            </div>
            <p className="mt-1 text-xs text-slate-600" dir="ltr">{r.brand}</p>
            <p className="mt-1.5 text-[11px] font-medium text-teal-800" data-testid="package-card-category">
              دسته: {category.label}
            </p>
            {ahfs && (
              <p className="mt-0.5 line-clamp-2 text-[10px] leading-4 text-slate-500">
                {ahfs}
              </p>
            )}
            <CataloguePackagePhoto name={r.brandFa} url={r.packagePhotoUrl}/>
            {!r.packagePhotoUrl && <p className="mt-2 text-[11px] text-amber-800">عکس دقیق بسته هنوز ثبت نشده</p>}
            <p className="mt-2 text-xs leading-6 text-slate-700">{[r.ingredient,r.strength,r.form,r.variant,r.volumeMl ? fa(r.volumeMl)+' میلی‌لیتر' : undefined,r.packCount ? fa(r.packCount)+' عدد در بسته' : undefined].filter(Boolean).join(' · ')}</p>
            {r.labelCompany && <p className="text-xs text-slate-600">{r.labelCompany}</p>}
            <p className={isVerifiedPackage(r) ? 'mt-2 text-xs font-bold text-teal-800' : 'mt-2 text-xs text-amber-800'}>{isVerifiedPackage(r) ? 'عکس و بارکد تطبیق‌یافته' : 'مرجع هویت؛ نیازمند تطبیق بسته'}</p>
            {r.gtinOnLabel && <p className="text-xs text-slate-600">GTIN: <span dir="ltr" className="font-mono">{r.gtinOnLabel}</span></p>}
            {r.sourceUrl && <a className="mt-2 inline-block text-xs font-semibold text-teal-700 underline" href={r.sourceUrl} target="_blank" rel="noopener noreferrer">منبع: {PACKAGE_SOURCES[r.source]}</a>}
          </li>
        );
      })}
    </ul>
    {visible.length < filtered.length && <button className="mt-4 min-h-11 rounded-lg border border-teal-700 px-4 text-sm font-bold text-teal-800" type="button" onClick={() => setLimit(n => n+PAGE)}>نمایش بیشتر ({fa(filtered.length-visible.length)} باقی‌مانده)</button>}
  </section>;
}
