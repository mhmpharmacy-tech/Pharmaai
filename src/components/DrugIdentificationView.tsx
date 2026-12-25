import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Barcode,
  Box,
  CheckCircle2,
  ExternalLink,
  FileText,
  HelpCircle,
  Pill,
  Plus,
  ScanSearch,
  Search,
  ShieldAlert,
} from 'lucide-react';
import type { FormularyDrugRecord } from '../data/localDrugFormulary';
import {
  getEngineCoverageStats,
  getLinkedFormularyDrug,
  identifyByBarcode,
  identifyByPackageFields,
  identifyReceiptLines,
  identifySmartQuery,
  type FieldEvidence,
  type IdentificationCandidate,
  type IdentificationMode,
  type IdentificationResult,
} from '../utils/drugIdentificationEngine';
import { formatPersianDigits } from '../utils/pharmacyLogic';

interface DrugIdentificationViewProps {
  onAddFormularyDrug: (drug: FormularyDrugRecord) => void;
  onInspectFormularyDrug: (drug: FormularyDrugRecord) => void;
}

const MODE_TABS: Array<{ id: IdentificationMode; label: string; icon: typeof Search }> = [
  { id: 'smart', label: 'جستجوی هوشمند', icon: Search },
  { id: 'barcode', label: 'بارکد / GTIN / IRC', icon: Barcode },
  { id: 'package', label: 'مشخصات بسته', icon: Box },
  { id: 'receipt', label: 'متن فیش / نسخه', icon: FileText },
];

const MATCH_LEVEL_META: Record<
  IdentificationCandidate['matchLevel'],
  { label: string; className: string }
> = {
  exact: { label: 'تطبیق دقیق', className: 'border-teal-200 bg-teal-50 text-teal-900' },
  strong: { label: 'تطبیق قوی', className: 'border-emerald-200 bg-emerald-50 text-emerald-900' },
  partial: { label: 'تطبیق جزئی', className: 'border-amber-200 bg-amber-50 text-amber-900' },
  fuzzy: { label: 'تطبیق تقریبی / املایی', className: 'border-orange-200 bg-orange-50 text-orange-900' },
};

const EVIDENCE_STATE_CLASS: Record<FieldEvidence['status'], string> = {
  matched: 'border-teal-200 bg-teal-50 text-teal-900',
  partial: 'border-amber-200 bg-amber-50 text-amber-900',
  conflict: 'border-red-200 bg-red-50 text-red-900',
  missing: 'border-slate-200 bg-slate-50 text-slate-600',
};

const RECEIPT_STATUS_LABEL = {
  'name-candidate': { label: 'کاندید نام معتبر', className: 'text-teal-800 bg-teal-50 border-teal-200' },
  ambiguous: { label: 'مبهم / چند احتمال', className: 'text-amber-900 bg-amber-50 border-amber-200' },
  'historical-only': { label: 'آرشیوی (غیرقطعی)', className: 'text-slate-700 bg-slate-100 border-slate-200' },
  'not-found': { label: 'یافت نشد', className: 'text-red-800 bg-red-50 border-red-200' },
  unreadable: { label: 'ناخوانا', className: 'text-red-800 bg-red-50 border-red-200' },
} as const;

const SMART_EXAMPLES = [
  'آموکسی سیلین ۵۰۰',
  'Tamavir 60',
  'قرص دومپریدون',
  'آتوروستاتین ۲۰',
  'Demitron',
];

const SAMPLE_RECEIPT = `قرص دومپریدون ۱۰ عدد
قرص آموکسی سیلین ۵۰۰ میلی گرم
کپسول امپرازول ۲۰ میلی گرم ۳۰ عدد`;

function CandidatePhoto({ url, alt }: { url: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return (
      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
        <Pill className="h-7 w-7" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1">
      <img
        src={url}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}

export function DrugIdentificationView({
  onAddFormularyDrug,
  onInspectFormularyDrug,
}: DrugIdentificationViewProps) {
  const stats = useMemo(() => getEngineCoverageStats(), []);

  const [mode, setMode] = useState<IdentificationMode>('smart');
  const [smartQuery, setSmartQuery] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [pkgBrand, setPkgBrand] = useState('');
  const [pkgGeneric, setPkgGeneric] = useState('');
  const [pkgStrength, setPkgStrength] = useState('');
  const [pkgForm, setPkgForm] = useState('');
  const [pkgManufacturer, setPkgManufacturer] = useState('');
  const [receiptText, setReceiptText] = useState('');

  const [result, setResult] = useState<IdentificationResult | null>(null);

  const runSmart = (query = smartQuery) => {
    setSmartQuery(query);
    setResult(identifySmartQuery(query));
  };

  const runBarcode = (code = barcodeInput) => {
    setBarcodeInput(code);
    setResult(identifyByBarcode(code));
  };

  const runPackage = () => {
    setResult(
      identifyByPackageFields({
        brand: pkgBrand,
        generic: pkgGeneric,
        strength: pkgStrength,
        dosageForm: pkgForm,
        manufacturer: pkgManufacturer,
      })
    );
  };

  const runReceipt = (text = receiptText) => {
    setReceiptText(text);
    setResult(identifyReceiptLines(text));
  };

  const handleModeChange = (nextMode: IdentificationMode) => {
    setMode(nextMode);
    setResult(null);
  };

  const renderStatusBanner = (res: IdentificationResult) => {
    const isConflict = res.status === 'conflict' || res.status === 'invalid-code';
    const isFound = res.status === 'candidate-found';
    const isMissing = res.status === 'not-found' || res.status === 'insufficient-evidence';

    return (
      <div
        role="status"
        data-testid="identification-status-banner"
        data-status={res.status}
        className={`rounded-xl border px-4 py-3.5 text-xs leading-6 ${
          isConflict
            ? 'border-red-200 bg-red-50/85 text-red-950'
            : isFound
              ? 'border-teal-200 bg-teal-50/75 text-teal-950'
              : isMissing
                ? 'border-slate-300 bg-slate-50 text-slate-900'
                : 'border-amber-200 bg-amber-50/85 text-amber-950'
        }`}
      >
        <div className="flex items-start gap-2.5">
          {isConflict ? (
            <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          ) : isFound ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
          ) : isMissing ? (
            <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          )}
          <div className="space-y-1">
            <p className="text-sm font-bold">{res.headlineFa}</p>
            {res.reasonsFa.map((reason, idx) => (
              <p key={idx} className="opacity-90">
                {reason}
              </p>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderCandidateCard = (candidate: IdentificationCandidate) => {
    const levelMeta = MATCH_LEVEL_META[candidate.matchLevel];
    const linkedDrug = getLinkedFormularyDrug(candidate.linkedFormularyId);

    return (
      <article
        key={candidate.id}
        data-testid="identification-candidate"
        className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-teal-600/40 sm:flex-row sm:items-start"
      >
        <CandidatePhoto url={candidate.photoUrl} alt={candidate.titleFa} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-2">
                <h3 className="text-sm font-bold text-slate-900">{candidate.titleFa}</h3>
                {candidate.titleEn && candidate.titleEn !== candidate.titleFa && (
                  <span className="font-latin text-xs font-medium text-slate-500">
                    {candidate.titleEn}
                  </span>
                )}
              </div>
              {candidate.genericName && (
                <p className="font-latin mt-0.5 text-xs font-semibold text-teal-800">
                  {candidate.genericName}
                </p>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
              <span
                className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${levelMeta.className}`}
              >
                {levelMeta.label}
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                {candidate.sourceLabelFa}
              </span>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600">
            {candidate.strength && (
              <span className="font-clinical-mono font-semibold text-slate-900">
                {candidate.strength}
              </span>
            )}
            {candidate.dosageForm && <span>· {candidate.dosageForm}</span>}
            {candidate.manufacturer && <span>· تولیدکننده: {candidate.manufacturer}</span>}
            {candidate.productType && <span>· نوع: {candidate.productType}</span>}
            {candidate.gtinOnLabel && (
              <span className="font-clinical-mono text-[11px] text-slate-500">
                · GTIN: {candidate.gtinOnLabel}
              </span>
            )}
          </div>

          {/* Transparent field-by-field evidence */}
          {candidate.evidence.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {candidate.evidence.map((ev, idx) => (
                <span
                  key={`${ev.field}-${idx}`}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${EVIDENCE_STATE_CLASS[ev.status]}`}
                >
                  {ev.labelFa}
                  {ev.detailFa ? `: ${ev.detailFa}` : ''}
                </span>
              ))}
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
            {linkedDrug && (
              <>
                <button
                  type="button"
                  onClick={() => onAddFormularyDrug(linkedDrug)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>افزودن مونوگراف به نسخه</span>
                </button>
                <button
                  type="button"
                  onClick={() => onInspectFormularyDrug(linkedDrug)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <FileText className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  <span>مشاهده مونوگراف</span>
                </button>
              </>
            )}

            {candidate.sourceUrl && (
              <a
                href={candidate.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-50"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>منبع کاتالوگ</span>
              </a>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      <section
        aria-label="موتور شناسایی دارو"
        className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7"
      >
        {/* Header & Coverage Strip */}
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-700/20 bg-teal-50 text-teal-800">
              <ScanSearch className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                موتور شناسایی دارو (چندمعیاره و آفلاین)
              </h1>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                شناسایی قطعی و قابل‌ممیزی بر اساس نام، قدرت، شکل دارویی، بارکد GTIN/IRC و متن خطی فیش نسخه با نمایش عکس مرجع بسته‌بندی.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center">
              <p className="text-base font-extrabold text-slate-900 tabular-nums">
                {formatPersianDigits(stats.totalIndexed)}
              </p>
              <p className="text-[11px] text-slate-500">رکورد نمایه‌شده</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center">
              <p className="text-base font-extrabold text-teal-800 tabular-nums">
                {formatPersianDigits(stats.withPhotoCount)}
              </p>
              <p className="text-[11px] text-slate-500">عکس مرجع بسته</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center">
              <p className="text-base font-extrabold text-slate-900 tabular-nums">
                {formatPersianDigits(stats.formularyCount)}
              </p>
              <p className="text-[11px] text-slate-500">مونوگراف بالینی</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center">
              <p className="text-base font-extrabold text-slate-900 tabular-nums">
                {formatPersianDigits(stats.withGtinCount)}
              </p>
              <p className="text-[11px] text-slate-500">دارای GTIN برچسب</p>
            </div>
          </div>
        </div>

        {/* Mode Tabs */}
        <div
          role="tablist"
          aria-label="حالت‌های موتور شناسایی دارو"
          className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 sm:grid-cols-4"
        >
          {MODE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleModeChange(tab.id)}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-white text-teal-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Mode 1: Smart Query */}
        {mode === 'smart' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSmart();
            }}
            className="mt-5 space-y-3"
          >
            <label htmlFor="id-smart-input" className="block text-xs font-bold text-slate-700">
              نام فارسی یا انگلیسی، برند، قدرت، شکل دارویی یا کد بارکد را وارد کنید
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="id-smart-input"
                  type="text"
                  value={smartQuery}
                  onChange={(e) => setSmartQuery(e.target.value)}
                  placeholder="مثلاً: آموکسی سیلین ۵۰۰، Tamavir 60 یا آتوروستاتین ۲۰"
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-4 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
              <button
                type="submit"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
              >
                <ScanSearch className="h-4 w-4" aria-hidden="true" />
                <span>شناسایی دارو</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-500">نمونه‌های سریع:</span>
              {SMART_EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => runSmart(ex)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-teal-600/40 hover:bg-teal-50/50 hover:text-teal-900"
                >
                  {ex}
                </button>
              ))}
            </div>
          </form>
        )}

        {/* Mode 2: Barcode / GTIN / IRC */}
        {mode === 'barcode' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runBarcode();
            }}
            className="mt-5 space-y-3"
          >
            <label htmlFor="id-barcode-input" className="block text-xs font-bold text-slate-700">
              کد GTIN (۸ تا ۱۴ رقم)، IRC ایران (۱۶ رقم) یا رشته بارکد دوبعدی GS1 DataMatrix
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="id-barcode-input"
                type="text"
                dir="ltr"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                placeholder="مثال: (01)06260123456789(17)270501(10)A123 یا کد ۱۶ رقمی IRC"
                className="font-clinical-mono min-h-[44px] flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
              <button
                type="submit"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
              >
                <Barcode className="h-4 w-4" aria-hidden="true" />
                <span>بررسی و شناسایی کد</span>
              </button>
            </div>
            <p className="text-xs text-slate-500">
              رقم کنترلی GTIN و ساختار GS1 به‌صورت قطعی اعتبارسنجی می‌شوند. استعلام زنده اصالت و پروانه ایران فقط از طریق سامانه رسمی TTAC معتبر است.
            </p>
          </form>
        )}

        {/* Mode 3: Structured Package Fields */}
        {mode === 'package' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runPackage();
            }}
            className="mt-5 space-y-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="id-pkg-brand" className="block text-xs font-bold text-slate-700">
                  نام برند روی جعبه
                </label>
                <input
                  id="id-pkg-brand"
                  type="text"
                  value={pkgBrand}
                  onChange={(e) => setPkgBrand(e.target.value)}
                  placeholder="مثلاً: Tamavir یا دمیترون"
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
              <div>
                <label htmlFor="id-pkg-generic" className="block text-xs font-bold text-slate-700">
                  ماده مؤثره (ژنریک)
                </label>
                <input
                  id="id-pkg-generic"
                  type="text"
                  value={pkgGeneric}
                  onChange={(e) => setPkgGeneric(e.target.value)}
                  placeholder="مثلاً: Ondansetron"
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
              <div>
                <label htmlFor="id-pkg-strength" className="block text-xs font-bold text-slate-700">
                  قدرت / غلظت
                </label>
                <input
                  id="id-pkg-strength"
                  type="text"
                  value={pkgStrength}
                  onChange={(e) => setPkgStrength(e.target.value)}
                  placeholder="مثلاً: 4 mg یا 60 mg/5 mL"
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
              <div>
                <label htmlFor="id-pkg-form" className="block text-xs font-bold text-slate-700">
                  شکل دارویی
                </label>
                <input
                  id="id-pkg-form"
                  type="text"
                  value={pkgForm}
                  onChange={(e) => setPkgForm(e.target.value)}
                  placeholder="مثلاً: قرص، سوسپانسیون، کپسول"
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
              <div>
                <label htmlFor="id-pkg-maker" className="block text-xs font-bold text-slate-700">
                  شرکت سازنده / برند مالک
                </label>
                <input
                  id="id-pkg-maker"
                  type="text"
                  value={pkgManufacturer}
                  onChange={(e) => setPkgManufacturer(e.target.value)}
                  placeholder="مثلاً: تهران شیمی"
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
                >
                  <Box className="h-4 w-4" aria-hidden="true" />
                  <span>تطبیق مشخصات بسته</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Mode 4: Multi-line Receipt Text */}
        {mode === 'receipt' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runReceipt();
            }}
            className="mt-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="id-receipt-input" className="text-xs font-bold text-slate-700">
                متن سطرهای فیش یا نسخه چاپی (هر دارو در یک سطر)
              </label>
              <button
                type="button"
                onClick={() => runReceipt(SAMPLE_RECEIPT)}
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                درج نمونه فیش داروخانه
              </button>
            </div>
            <textarea
              id="id-receipt-input"
              rows={4}
              value={receiptText}
              onChange={(e) => setReceiptText(e.target.value)}
              placeholder={`مثلاً:\nقرص دومپریدون ۱۰ عدد\nآموکسی سیلین ۵۰۰ میلی گرم`}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm leading-7 text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>تحلیل و تطبیق سطرها</span>
            </button>
          </form>
        )}

        {/* Safety Boundary Disclaimer */}
        <div
          role="note"
          className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/60 px-3.5 py-2.5 text-xs leading-6 text-amber-950"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>
            این موتور کاملاً قطعی و بدون اتکا به هوش مصنوعی کار می‌کند و فقط کاندیدهای تطبیق متنی/بارکد را نمایش می‌دهد. هیچ نتیجه‌ای تأیید رسمی اصالت (TTAC)، مجوز IRC یا دوز درمانی محسوب نمی‌شود.
          </p>
        </div>
      </section>

      {/* Results Area */}
      {result && (
        <section aria-label="نتایج موتور شناسایی دارو" className="space-y-4">
          {renderStatusBanner(result)}

          {/* Barcode Parsed Metadata */}
          {result.barcodeInfo && (result.barcodeInfo.gtin || result.barcodeInfo.irc) && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="text-xs font-bold text-slate-700">جزئیات خوانده‌شده از کد</h2>
              <dl className="mt-2 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
                {result.barcodeInfo.gtin && (
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <dt className="text-slate-500">GTIN</dt>
                    <dd className="font-clinical-mono mt-0.5 font-bold text-slate-900">
                      {result.barcodeInfo.gtin}
                    </dd>
                  </div>
                )}
                {result.barcodeInfo.irc && (
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <dt className="text-slate-500">IRC</dt>
                    <dd className="font-clinical-mono mt-0.5 font-bold text-slate-900">
                      {result.barcodeInfo.irc}
                    </dd>
                  </div>
                )}
                {result.barcodeInfo.expiryDate && (
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <dt className="text-slate-500">تاریخ انقضا (AI 17)</dt>
                    <dd className="font-clinical-mono mt-0.5 font-bold text-slate-900">
                      {result.barcodeInfo.expiryDate}
                    </dd>
                  </div>
                )}
                {result.barcodeInfo.batchNumber && (
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <dt className="text-slate-500">سری ساخت / Batch (AI 10)</dt>
                    <dd className="font-clinical-mono mt-0.5 font-bold text-slate-900">
                      {result.barcodeInfo.batchNumber}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          {/* Receipt Line-by-Line Results */}
          {result.receiptLines && result.receiptLines.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="text-sm font-bold text-slate-900">نتیجه تفکیک سطرهای فیش</h2>
              <div className="mt-3 divide-y divide-slate-100">
                {result.receiptLines.map((line) => {
                  const meta = RECEIPT_STATUS_LABEL[line.resolution.status];
                  return (
                    <div key={line.lineNumber} className="py-3 text-xs leading-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold text-slate-900">
                          سطر {formatPersianDigits(line.lineNumber)}: {line.rawLine}
                        </p>
                        <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${meta.className}`}>
                          {meta.label}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600">
                        ژنریک پیشنهادی:{' '}
                        <strong className="font-latin text-slate-900">
                          {line.resolution.genericName ?? 'نامشخص'}
                        </strong>
                        {' · '}
                        قدرت صریح روی همان سطر:{' '}
                        <strong className="font-clinical-mono text-slate-900">
                          {line.resolution.explicitStrength ?? 'ثبت نشده (حدس زده نمی‌شود)'}
                        </strong>
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Candidate Cards */}
          {result.candidates.length > 0 && (
            <div className="space-y-3" data-testid="identification-candidates">
              <h2 className="text-sm font-bold text-slate-900">
                کاندیدهای شناسایی‌شده ({formatPersianDigits(result.candidates.length)})
              </h2>
              {result.candidates.map(renderCandidateCard)}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
