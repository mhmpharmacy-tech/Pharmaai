import { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Barcode,
  Box,
  CheckCircle2,
  ExternalLink,
  FileText,
  HelpCircle,
  Layers,
  Pill,
  Plus,
  ScanSearch,
  Search,
  ShieldAlert,
  X,
  ZoomIn,
} from 'lucide-react';
import type { FormularyDrugRecord } from '../data/localDrugFormulary';
import type { MedicationItem } from '../types/pharmacy';
import {
  checkCandidateAgainstActivePrescription,
  getEngineCoverageStats,
  getLinkedFormularyDrug,
  identifyByBarcode,
  identifyByPackageFields,
  identifyReceiptLines,
  identifySimultaneousItems,
  identifySmartQuery,
  screenSelectedBatchCandidates,
  type BatchIdentificationResult,
  type FieldEvidence,
  type IdentificationCandidate,
  type IdentificationMode,
  type IdentificationResult,
} from '../utils/drugIdentificationEngine';
import { formatPersianDigits } from '../utils/pharmacyLogic';

interface DrugIdentificationViewProps {
  initialQuery?: string;
  initialBarcode?: string;
  initialBatch?: string;
  initialNotice?: string;
  localOcrEnabled?: boolean;
  accessToken?: string;
  activeMedications?: MedicationItem[];
  onAddFormularyDrug: (drug: FormularyDrugRecord) => void;
  onAddMultipleFormularyDrugs?: (drugs: FormularyDrugRecord[]) => void;
  onInspectFormularyDrug: (drug: FormularyDrugRecord) => void;
}

const MODE_TABS: Array<{ id: IdentificationMode; label: string; icon: typeof Search }> = [
  { id: 'batch', label: 'تشخیص همزمان', icon: Layers },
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

const SAMPLE_BATCH = `وارفارین ۵
آسپرین ۸۰
امپرازول ۲۰
Tamavir 60`;

function CandidatePhoto({
  url,
  alt,
  onZoom,
}: {
  url: string | null;
  alt: string;
  onZoom?: () => void;
}) {
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return (
      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
        <Pill className="h-7 w-7" aria-hidden="true" />
      </div>
    );
  }

  if (onZoom) {
    return (
      <button
        type="button"
        onClick={onZoom}
        aria-label={`بزرگ‌نمایی تصویر جعبه ${alt}`}
        className="group relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1 transition-colors hover:border-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
      >
        <img
          src={url}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-1 left-1 flex h-5 w-5 items-center justify-center rounded-md bg-slate-900/75 text-white opacity-0 transition-opacity group-hover:opacity-100"
        >
          <ZoomIn className="h-3 w-3" />
        </span>
      </button>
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
  initialQuery = '',
  initialBarcode = '',
  initialBatch = '',
  initialNotice = '',
  localOcrEnabled = false,
  accessToken = '',
  activeMedications = [],
  onAddFormularyDrug,
  onAddMultipleFormularyDrugs,
  onInspectFormularyDrug,
}: DrugIdentificationViewProps) {
  const stats = useMemo(() => getEngineCoverageStats(), []);

  const [mode, setMode] = useState<IdentificationMode>(initialBarcode ? 'barcode' : initialQuery ? 'smart' : 'batch');
  const [smartQuery, setSmartQuery] = useState(initialQuery);
  const [batchInput, setBatchInput] = useState(initialBatch);
  const [barcodeInput, setBarcodeInput] = useState(initialBarcode);
  const [pkgBrand, setPkgBrand] = useState('');
  const [pkgGeneric, setPkgGeneric] = useState('');
  const [pkgStrength, setPkgStrength] = useState('');
  const [pkgForm, setPkgForm] = useState('');
  const [pkgManufacturer, setPkgManufacturer] = useState('');
  const [pkgCode, setPkgCode] = useState('');
  const [receiptText, setReceiptText] = useState('');
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrNotice, setOcrNotice] = useState('');
  const importLocalReceipt = async (file: File) => {
    if (!localOcrEnabled) { setOcrNotice("استخراج آزمایشی متن محلی غیرفعال است."); return; }
    if (!['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)) {
      setOcrNotice('OCR فقط در نصب محلی قابل استفاده است.');
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setOcrNotice('تصویر معتبر PNG، JPEG یا WebP حداکثر ۱۰ مگابایت انتخاب کنید.');
      return;
    }
    setOcrBusy(true);
    setOcrNotice('');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const response = await fetch('/api/ocr-local', {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'x-pharmaai-access-token': accessToken},
        body: JSON.stringify({imageBase64: dataUrl, mimeType: file.type}),
        redirect: 'error',
        cache: 'no-store',
      });
      if (!response.ok) throw new Error('OCR محلی در دسترس نیست.');
      const data = await response.json();
      if (typeof data.text !== 'string' || !data.text.trim()) throw new Error('متن خوانا یافت نشد.');
      setReceiptText(data.text);
      setResult(null);
      setOcrNotice('متن استخراج‌شده را با تصویر اصلی تطبیق دهید و سپس تحلیل را اجرا کنید.');
    } catch (error) {
      setOcrNotice(error instanceof Error ? error.message : 'خواندن تصویر ناموفق بود.');
    } finally {
      setOcrBusy(false);
    }
  };
  const [inspectedCandidate, setInspectedCandidate] = useState<IdentificationCandidate | null>(null);

  const [result, setResult] = useState<IdentificationResult | null>(() => initialBarcode ? identifyByBarcode(initialBarcode) : null);
  const [batchResult, setBatchResult] = useState<BatchIdentificationResult | null>(null);
  const [selectedBatchCandidateIds, setSelectedBatchCandidateIds] = useState<Record<string, string>>({});
  const [checkedBatchItemIds, setCheckedBatchItemIds] = useState<Record<string, boolean>>({});
  const [batchAddedCount, setBatchAddedCount] = useState<number | null>(null);

  useEffect(() => {
    if (!inspectedCandidate) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectedCandidate(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspectedCandidate]);

  const applyBatchResult = (res: BatchIdentificationResult) => {
    setBatchResult(res);
    const nextSelected: Record<string, string> = {};
    const nextChecked: Record<string, boolean> = {};
    for (const item of res.items) {
      if (item.selectedCandidateId) {
        nextSelected[item.id] = item.selectedCandidateId;
      }
      nextChecked[item.id] = initialBatch ? false : item.autoSelected;
    }
    setSelectedBatchCandidateIds(nextSelected);
    setCheckedBatchItemIds(nextChecked);
    setBatchAddedCount(null);
  };

  // Live simultaneous identification while typing in smart mode
  useEffect(() => {
    if (mode !== 'smart') return;
    if (smartQuery.trim().length < 2) {
      setResult(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setResult(identifySmartQuery(smartQuery));
    }, 180);
    return () => window.clearTimeout(timer);
  }, [mode, smartQuery]);

  // Live simultaneous multi-drug identification while typing/pasting in batch mode
  useEffect(() => {
    if (mode !== 'batch') return;
    if (batchInput.trim().length < 2) {
      setBatchResult(null);
      setBatchAddedCount(null);
      return;
    }
    const timer = window.setTimeout(() => {
      applyBatchResult(identifySimultaneousItems(batchInput));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [mode, batchInput]);

  const liveBatchScreening = useMemo(() => {
    if (!batchResult) return null;
    const selectedDrugs: FormularyDrugRecord[] = [];
    for (const item of batchResult.items) {
      if (!checkedBatchItemIds[item.id]) continue;
      const chosenId = selectedBatchCandidateIds[item.id] ?? item.selectedCandidateId;
      const chosenCandidate = item.result.candidates.find((c) => c.id === chosenId) ?? item.bestCandidate;
      const linked = chosenCandidate ? getLinkedFormularyDrug(chosenCandidate.linkedFormularyId) : null;
      if (linked) selectedDrugs.push(linked);
    }
    return {
      selectedDrugs,
      ...screenSelectedBatchCandidates(selectedDrugs),
    };
  }, [batchResult, checkedBatchItemIds, selectedBatchCandidateIds]);

  const runSmart = (query = smartQuery) => {
    setSmartQuery(query);
    setResult(identifySmartQuery(query));
  };

  const runBatch = (text = batchInput) => {
    setBatchInput(text);
    applyBatchResult(identifySimultaneousItems(text));
  };

  const runBarcode = (code = barcodeInput) => {
    setBarcodeInput(code);
    setResult(identifyByBarcode(code));
  };

  const runPackage = () => {
    const trimmedCode = pkgCode.trim();
    setResult(
      identifyByPackageFields({
        brand: pkgBrand,
        generic: pkgGeneric,
        strength: pkgStrength,
        dosageForm: pkgForm,
        manufacturer: pkgManufacturer,
        gtin: trimmedCode || undefined,
        irc: trimmedCode || undefined,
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
    setBatchAddedCount(null);
  };

  const handleAddSelectedBatchDrugs = () => {
    if (!liveBatchScreening || liveBatchScreening.selectedDrugs.length === 0) return;
    if (onAddMultipleFormularyDrugs) {
      onAddMultipleFormularyDrugs(liveBatchScreening.selectedDrugs);
    } else {
      for (const drug of liveBatchScreening.selectedDrugs) {
        onAddFormularyDrug(drug);
      }
    }
    setBatchAddedCount(liveBatchScreening.selectedDrugs.length);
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
    const activeCheck = checkCandidateAgainstActivePrescription(candidate, activeMedications);
    const totalActiveAlerts =
      activeCheck.interactions.length +
      activeCheck.duplicateAlerts.length +
      activeCheck.multiDrugAlerts.length;

    return (
      <article
        key={candidate.id}
        data-testid="identification-candidate"
        className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-teal-600/40 sm:flex-row sm:items-start"
      >
        <CandidatePhoto
          url={candidate.photoUrl}
          alt={candidate.titleFa}
          onZoom={candidate.photoUrl ? () => setInspectedCandidate(candidate) : undefined}
        />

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
              {activeCheck.isHighAlert && (
                <span className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-800">
                  <AlertOctagon className="h-3 w-3" aria-hidden="true" />
                  High-Alert
                </span>
              )}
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
            {activeCheck.knownRuleCount > 0 && (
              <span className="text-[11px] font-semibold text-slate-700 tabular-nums">
                · {formatPersianDigits(activeCheck.knownRuleCount)} قاعده تداخل شناخته‌شده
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

          {/* Live Active-Prescription Interaction & Duplicate Warning */}
          {totalActiveAlerts > 0 && (
            <div
              data-testid="candidate-active-rx-warning"
              className={`mt-2.5 rounded-lg border px-3 py-2 text-xs leading-5 ${
                activeCheck.maxSeverity === 'major'
                  ? 'border-red-300 bg-red-50/90 text-red-950'
                  : 'border-amber-300 bg-amber-50/90 text-amber-950'
              }`}
            >
              <p className="font-bold">
                هشدار هم‌زمانی با نسخه فعال ({formatPersianDigits(totalActiveAlerts)} مورد):
              </p>
              <ul className="mt-1 space-y-0.5">
                {activeCheck.multiDrugAlerts.map((m) => (
                  <li key={m.id}>• {m.titleFa}</li>
                ))}
                {activeCheck.duplicateAlerts.map((d) => (
                  <li key={d.id}>• {d.classLabelFa}: {d.medications.join(' + ')}</li>
                ))}
                {activeCheck.interactions.slice(0, 3).map((inter) => (
                  <li key={inter.id}>
                    • <strong>{inter.drugA} + {inter.drugB}</strong> — {inter.clinicalEffect}
                  </li>
                ))}
              </ul>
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
      {initialNotice && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">{initialNotice}</p>}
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
          className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 sm:grid-cols-5"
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
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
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

        {/* Mode 0: Simultaneous Multi-Drug Detection */}
        {mode === 'batch' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runBatch();
            }}
            className="mt-5 space-y-3"
            data-testid="simultaneous-batch-form"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="id-batch-input" className="text-xs font-bold text-slate-700">
                چند دارو یا بارکد را همزمان وارد کنید (هر خط یک دارو، یا جداشده با کاما / ویرگول / +)
              </label>
              <button
                type="button"
                onClick={() => runBatch(SAMPLE_BATCH)}
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                درج نمونه تشخیص همزمان
              </button>
            </div>
            <textarea
              id="id-batch-input"
              rows={4}
              value={batchInput}
              onChange={(e) => {
                setBatchInput(e.target.value);
                setBatchAddedCount(null);
              }}
              placeholder={`مثلاً:\nوارفارین ۵\nآسپرین ۸۰\nامپرازول ۲۰\nTamavir 60`}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm leading-7 text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>شناسایی و بررسی تداخل همزمان</span>
              </button>
              <span className="text-xs text-slate-500">
                نتایج به‌صورت زنده هنگام تایپ یا جای‌گذاری متن به‌روزرسانی می‌شوند.
              </span>
            </div>
          </form>
        )}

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
              <div>
                <label htmlFor="id-pkg-code" className="block text-xs font-bold text-slate-700">
                  بارکد روی جعبه (GTIN / IRC — اختیاری)
                </label>
                <input
                  id="id-pkg-code"
                  type="text"
                  dir="ltr"
                  value={pkgCode}
                  onChange={(e) => setPkgCode(e.target.value)}
                  placeholder="مثال: 06260646701097"
                  className="font-clinical-mono mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
                >
                  <Box className="h-4 w-4" aria-hidden="true" />
                  <span>تطبیق مشخصات و بارکد جعبه</span>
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
            {typeof window !== 'undefined' && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname) && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold">استخراج متن تصویر روی سرور محلی (اختیاری)</label>
                <input type="file" accept="image/png,image/jpeg,image/webp" disabled={!localOcrEnabled || ocrBusy}
                  onChange={e => { const file = e.target.files?.[0]; if (file) void importLocalReceipt(file); e.target.value = ''; }} />
                {!localOcrEnabled && <p role="status">استخراج آزمایشی متن محلی غیرفعال است؛ متن را دستی وارد کنید.</p>}
                {ocrBusy && <p role="status">در حال استخراج متن محلی…</p>}
                {ocrNotice && <p role="status" className="text-xs">{ocrNotice}</p>}
              </div>
            )}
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

      {/* Simultaneous Batch Results */}
      {mode === 'batch' && batchResult && liveBatchScreening && (
        <section
          aria-label="نتایج تشخیص همزمان چند دارو"
          data-testid="simultaneous-batch-results"
          className="space-y-4"
        >
          {/* KPI Strip + Bulk Action */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              <span>
                کل اقلام:{' '}
                <strong className="tabular-nums text-slate-900">
                  {formatPersianDigits(batchResult.totalCount)}
                </strong>
              </span>
              <span>
                شناسایی‌شده:{' '}
                <strong className="tabular-nums text-teal-800">
                  {formatPersianDigits(batchResult.identifiedCount)}
                </strong>
              </span>
              <span>
                مبهم:{' '}
                <strong className="tabular-nums text-amber-800">
                  {formatPersianDigits(batchResult.ambiguousCount)}
                </strong>
              </span>
              <span>
                یافت‌نشده:{' '}
                <strong className="tabular-nums text-red-800">
                  {formatPersianDigits(batchResult.notFoundCount)}
                </strong>
              </span>
              <span>
                تداخل‌های همزمان:{' '}
                <strong
                  className={`tabular-nums ${
                    liveBatchScreening.interactions.some((i) => i.severity === 'major')
                      ? 'text-red-800'
                      : liveBatchScreening.interactions.length > 0
                        ? 'text-amber-800'
                        : 'text-slate-700'
                  }`}
                >
                  {formatPersianDigits(liveBatchScreening.interactions.length)}
                </strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {batchAddedCount !== null && (
                <span className="text-xs font-semibold text-teal-800">
                  {formatPersianDigits(batchAddedCount)} دارو به نسخه افزوده شد
                </span>
              )}
              <button
                type="button"
                disabled={liveBatchScreening.selectedDrugs.length === 0}
                onClick={handleAddSelectedBatchDrugs}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  افزودن اقلام انتخاب‌شده به نسخه ({formatPersianDigits(liveBatchScreening.selectedDrugs.length)})
                </span>
              </button>
            </div>
          </div>

          {/* Live Cross-Interaction Screening Panel */}
          {liveBatchScreening.selectedDrugs.length >= 2 && (
            <div
              role="status"
              data-testid="simultaneous-interactions-panel"
              className={`rounded-xl border p-4 text-xs leading-6 ${
                liveBatchScreening.riskSummary.overallLevel === 'critical'
                  ? 'border-red-200 bg-red-50/85 text-red-950'
                  : liveBatchScreening.interactions.length > 0
                    ? 'border-amber-200 bg-amber-50/85 text-amber-950'
                    : 'border-slate-300 bg-slate-50 text-slate-900'
              }`}
            >
              {liveBatchScreening.interactions.length === 0 &&
              liveBatchScreening.duplicateAlerts.length === 0 &&
              liveBatchScreening.multiDrugAlerts.length === 0 ? (
                <p>
                  <strong>غربالگری محدود همزمان:</strong> بین اقلام انتخاب‌شده تداخلی در قواعد محلی گزارش نشد. نبود هشدار به معنی تأیید ایمنی ترکیب نیست و بررسی داروساز ضروری است.
                </p>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm font-bold">
                    هشدار تداخل / تکرار همزمان بین اقلام انتخاب‌شده (
                    {formatPersianDigits(
                      liveBatchScreening.interactions.length +
                        liveBatchScreening.duplicateAlerts.length +
                        liveBatchScreening.multiDrugAlerts.length
                    )}{' '}
                    مورد)
                  </p>
                  <ul className="space-y-1.5">
                    {liveBatchScreening.multiDrugAlerts.map((alert) => (
                      <li
                        key={alert.id}
                        className="rounded-lg border border-red-300 bg-red-50/90 px-3 py-2 text-red-950"
                      >
                        <strong className="block">{alert.titleFa}</strong>
                        <p className="mt-0.5">{alert.clinicalEffectFa}</p>
                        <p className="mt-0.5 font-medium text-slate-900">{alert.managementFa}</p>
                      </li>
                    ))}
                    {liveBatchScreening.duplicateAlerts.map((dup) => (
                      <li
                        key={dup.id}
                        className="rounded-lg border border-amber-300 bg-amber-50/90 px-3 py-2 text-amber-950"
                      >
                        <strong className="block">{dup.classLabelFa} ({dup.medications.join(' · ')})</strong>
                        <p className="mt-0.5">{dup.riskFa}</p>
                        <p className="mt-0.5 font-medium text-slate-900">{dup.managementFa}</p>
                      </li>
                    ))}
                    {liveBatchScreening.interactions.map((inter) => (
                      <li
                        key={inter.id}
                        className="rounded-lg border border-black/10 bg-white/80 px-3 py-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="text-slate-900">
                            {inter.drugA} + {inter.drugB}
                          </strong>
                          <span
                            className={`font-bold ${
                              inter.severity === 'major'
                                ? 'text-red-800'
                                : inter.severity === 'moderate'
                                  ? 'text-amber-800'
                                  : 'text-slate-700'
                            }`}
                          >
                            {inter.severity === 'major'
                              ? 'تداخل شدید (Major)'
                              : inter.severity === 'moderate'
                                ? 'تداخل متوسط (Moderate)'
                                : 'تداخل خفیف (Minor)'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-slate-700">{inter.clinicalEffect}</p>
                        <p className="mt-0.5 font-medium text-slate-900">{inter.management}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Per-item resolution cards */}
          <div className="space-y-2.5">
            {batchResult.items.map((item) => {
              const chosenId = selectedBatchCandidateIds[item.id] ?? item.selectedCandidateId;
              const chosen =
                item.result.candidates.find((c) => c.id === chosenId) ?? item.bestCandidate;
              const linked = chosen ? getLinkedFormularyDrug(chosen.linkedFormularyId) : null;
              const isChecked = Boolean(checkedBatchItemIds[item.id] && linked);
              const statusBadge =
                item.result.status === 'candidate-found'
                  ? 'border-teal-200 bg-teal-50 text-teal-900'
                  : item.result.status === 'not-found' || item.result.status === 'invalid-code'
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900';

              return (
                <article
                  key={item.id}
                  data-testid="batch-item-row"
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-start"
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      disabled={!linked}
                      onChange={(e) => {
                        setCheckedBatchItemIds((prev) => ({
                          ...prev,
                          [item.id]: e.target.checked,
                        }));
                        setBatchAddedCount(null);
                      }}
                      aria-label={`انتخاب ${item.rawText} برای افزودن به نسخه`}
                      className="mt-2 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700 disabled:opacity-40"
                    />
                    <CandidatePhoto url={chosen?.photoUrl ?? null} alt={chosen?.titleFa ?? item.rawText} />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-slate-500">
                        قلم {formatPersianDigits(item.index)}: <strong className="text-slate-900">{item.rawText}</strong>
                      </p>
                      <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${statusBadge}`}>
                        {item.result.status === 'candidate-found'
                          ? 'کاندید شناسایی شد'
                          : item.result.status === 'not-found'
                            ? 'یافت نشد'
                            : item.result.status === 'invalid-code'
                              ? 'کد نامعتبر'
                              : 'مبهم — بررسی دستی'}
                      </span>
                    </div>

                    {chosen ? (
                      <>
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="text-sm font-bold text-slate-900">{chosen.titleFa}</span>
                          {chosen.genericName && (
                            <span className="font-latin text-xs font-semibold text-teal-800">
                              {chosen.genericName}
                            </span>
                          )}
                          {chosen.strength && (
                            <span className="font-clinical-mono text-xs text-slate-700">
                              {chosen.strength}
                            </span>
                          )}
                          {chosen.dosageForm && (
                            <span className="text-xs text-slate-500">· {chosen.dosageForm}</span>
                          )}
                        </div>

                        {item.result.candidates.length > 1 && (
                          <div className="pt-1">
                            <select
                              value={chosen.id}
                              aria-label={`انتخاب کاندید جایگزین برای ${item.rawText}`}
                              onChange={(e) => {
                                setSelectedBatchCandidateIds((prev) => ({
                                  ...prev,
                                  [item.id]: e.target.value,
                                }));
                                setBatchAddedCount(null);
                              }}
                              className="min-h-[34px] max-w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs text-slate-800 focus:border-teal-700 focus:outline-none"
                            >
                              {item.result.candidates.map((cand) => (
                                <option key={cand.id} value={cand.id}>
                                  {cand.titleFa}
                                  {cand.strength ? ` — ${cand.strength}` : ''}
                                  {` (${cand.sourceLabelFa})`}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {!linked && (
                          <p className="text-[11px] text-amber-800">
                            این رکورد در بانک عکس/کاتالوگ یافت شد ولی مونوگراف بالینی متصل ندارد؛ برای مشاهده جزئیات به لینک منبع کاتالوگ مراجعه کنید.
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-xs text-slate-600">
                        کاندید معتبری یافت نشد؛ نام را دقیق‌تر وارد کنید یا در اسکنر آنلاین استعلام نمایید.
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Single-Mode Results Area */}
      {mode !== 'batch' && result && (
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
              {result.barcodeInfo.expiryMessageFa && (
                <p
                  role="alert"
                  className={`mt-3 rounded-lg border px-3 py-2 text-xs font-semibold ${
                    result.barcodeInfo.expiryStatus === 'expired'
                      ? 'border-red-300 bg-red-50 text-red-900'
                      : result.barcodeInfo.expiryStatus === 'expiring-soon'
                        ? 'border-amber-300 bg-amber-50 text-amber-900'
                        : 'border-teal-200 bg-teal-50 text-teal-900'
                  }`}
                >
                  {result.barcodeInfo.expiryMessageFa}
                </p>
              )}
            </div>
          )}

          {/* Receipt Line-by-Line Results */}
          {result.receiptLines && result.receiptLines.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">نتیجه تفکیک سطرهای فیش</h2>
                {result.linkedFormularyDrugs && result.linkedFormularyDrugs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onAddMultipleFormularyDrugs) {
                        onAddMultipleFormularyDrugs(result.linkedFormularyDrugs!);
                      } else {
                        result.linkedFormularyDrugs!.forEach((d) => onAddFormularyDrug(d));
                      }
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1 text-xs font-semibold text-white hover:bg-teal-800"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>افزودن اقلام فیش به نسخه ({formatPersianDigits(result.linkedFormularyDrugs.length)})</span>
                  </button>
                )}
              </div>

              {((result.crossInteractions?.length ?? 0) > 0 ||
                (result.duplicateAlerts?.length ?? 0) > 0 ||
                (result.multiDrugAlerts?.length ?? 0) > 0) && (
                <div className="rounded-xl border border-red-200 bg-red-50/75 p-3 text-xs leading-6 text-red-950">
                  <p className="font-bold">هشدار تداخل / تکرار بین داروهای این فیش:</p>
                  <ul className="mt-1 space-y-1">
                    {result.multiDrugAlerts?.map((m) => (
                      <li key={m.id}>• <strong>{m.titleFa}</strong></li>
                    ))}
                    {result.duplicateAlerts?.map((d) => (
                      <li key={d.id}>• <strong>{d.classLabelFa}</strong>: {d.medications.join(' · ')}</li>
                    ))}
                    {result.crossInteractions?.map((inter) => (
                      <li key={inter.id}>
                        • <strong>{inter.drugA} + {inter.drugB}</strong> — {inter.clinicalEffect}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="divide-y divide-slate-100">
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

      {/* Box Photo Lightbox Inspection Modal */}
      {inspectedCandidate && inspectedCandidate.photoUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`بازبینی تصویر جعبه ${inspectedCandidate.titleFa}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-xs"
          onClick={() => setInspectedCandidate(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  {inspectedCandidate.titleFa}
                </h2>
                {inspectedCandidate.genericName && (
                  <p className="font-latin mt-0.5 text-xs font-semibold text-teal-800">
                    {inspectedCandidate.genericName}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setInspectedCandidate(null)}
                aria-label="بستن پنجره تصویر جعبه"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex max-h-[380px] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
              <img
                src={inspectedCandidate.photoUrl}
                alt={inspectedCandidate.titleFa}
                referrerPolicy="no-referrer"
                className="max-h-[350px] w-auto object-contain"
              />
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
              {inspectedCandidate.strength && (
                <div className="rounded-lg bg-slate-50 p-2">
                  <dt className="text-slate-500">قدرت</dt>
                  <dd className="font-clinical-mono mt-0.5 font-bold text-slate-900">
                    {inspectedCandidate.strength}
                  </dd>
                </div>
              )}
              {inspectedCandidate.dosageForm && (
                <div className="rounded-lg bg-slate-50 p-2">
                  <dt className="text-slate-500">شکل دارویی</dt>
                  <dd className="mt-0.5 font-bold text-slate-900">{inspectedCandidate.dosageForm}</dd>
                </div>
              )}
              {inspectedCandidate.manufacturer && (
                <div className="rounded-lg bg-slate-50 p-2">
                  <dt className="text-slate-500">تولیدکننده</dt>
                  <dd className="mt-0.5 font-bold text-slate-900">{inspectedCandidate.manufacturer}</dd>
                </div>
              )}
              {inspectedCandidate.gtinOnLabel && (
                <div className="rounded-lg bg-slate-50 p-2">
                  <dt className="text-slate-500">GTIN روی برچسب</dt>
                  <dd className="font-clinical-mono mt-0.5 font-bold text-slate-900">
                    {inspectedCandidate.gtinOnLabel}
                  </dd>
                </div>
              )}
            </dl>

            <p className="mt-3 text-[11px] leading-5 text-amber-900">
              تصویر مرجع صرفاً برای مقایسه ظاهری بسته است و اثبات اصالت، مجوز یا سری ساخت محسوب نمی‌شود. سامانه TTAC مرجع نهایی اصالت است.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
