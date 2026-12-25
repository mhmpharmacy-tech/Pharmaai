import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeftRight,
  Baby,
  CheckCircle2,
  Eye,
  Info,
  RotateCcw,
  Search,
  ShieldAlert,
  Wind,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  GLUCOCORTICOID_CLASS_LABELS,
  GLUCOCORTICOID_MINERALOCORTICOID_NOTES,
  GLUCOCORTICOID_PREPARATIONS,
  GLUCOCORTICOID_SOURCE_META,
  convertGlucocorticoidDose,
} from '../data/clinicalReferences/glucocorticoidEquivalence';
import {
  INHALER_CATEGORY_LABELS,
  INHALER_DEVICE_FILTERS,
  IRAN_INHALERS_SOURCE_META,
  searchIranInhalers,
  type InhalerCategory,
} from '../data/clinicalReferences/iranInhalers';
import {
  ARTIFICIAL_TEAR_POLYMERS,
  EYE_DROP_STEPS_23,
  EYE_OINTMENT_STEPS_11,
  LIPID_TEAR_BRANDS,
  OPHTHALMIC_FORMULATION_SPECS,
  OPHTHALMIC_ORDER_RULES,
  OPHTHALMIC_PEDIATRIC_TIPS,
  OPHTHALMIC_PRESERVATIVES,
  OPHTHALMIC_SAFETY_ALERTS,
  OPHTHALMIC_SHELF_LIFE,
  OPHTHALMIC_SOURCE_META,
} from '../data/clinicalReferences/ophthalmicGuide';
import {
  AGE_BAND_SYRUP_TABLE,
  AMOX_COAMOX_TABLE,
  MEDFACTS_ADMINISTRATION_TIPS,
  OSELTAMIVIR_TABLE,
  PEDIATRIC_5TH_SOURCE_META,
  PEDIATRIC_QUICK_FORMULAS,
} from '../data/clinicalReferences/pediatricQuickTable';
import { useLanguage } from '../i18n/LanguageContext';
import { LOCAL_INTERACTION_RULES, type InteractionActionLevel } from '../utils/interactionRules';
import { getActionLevelLabelFa, normalizeDrugName } from '../utils/pharmacyLogic';

export type ClinicalGuideTab =
  | 'glucocorticoids'
  | 'ophthalmic'
  | 'inhalers'
  | 'pediatric'
  | 'medfacts';

const GUIDE_TABS: Array<{ id: ClinicalGuideTab; labelFa: string; labelEn: string }> = [
  { id: 'glucocorticoids', labelFa: 'مبدل کورتون', labelEn: 'Steroid Converter' },
  { id: 'ophthalmic', labelFa: 'داروهای چشمی', labelEn: 'Ophthalmic Guide' },
  { id: 'inhalers', labelFa: 'اسپری‌های ایران', labelEn: 'Iran Inhalers' },
  { id: 'pediatric', labelFa: 'اطفال (ویرایش ۵)', labelEn: 'Pediatric (5th Ed.)' },
  { id: 'medfacts', labelFa: 'تداخل‌ها (MedFacts 2004)', labelEn: 'MedFacts 2004' },
];

const DEVICE_LABELS: Record<string, string> = {
  all: 'همه دستگاه‌ها',
  MDI: 'MDI',
  DPI: 'DPI',
  Nebu: 'نبولایزر',
  Nasal: 'اسپری بینی',
  Ophthalmic: 'قطره چشمی',
};

function getActionBadgeStyle(level?: InteractionActionLevel): string {
  switch (level) {
    case 'contraindicated':
      return 'border-red-700 bg-red-700 text-white';
    case 'avoid':
      return 'border-red-300 bg-red-100 text-red-900';
    case 'adjust':
      return 'border-amber-300 bg-amber-100 text-amber-900';
    case 'monitor':
      return 'border-teal-300 bg-teal-50 text-teal-900';
    default:
      return 'border-slate-300 bg-white text-slate-700';
  }
}

export function ClinicalGuidesView({
  initialTab = 'glucocorticoids',
}: {
  initialTab?: ClinicalGuideTab;
}) {
  const { locale, fmtDigits } = useLanguage();
  const [activeGuide, setActiveGuide] = useState<ClinicalGuideTab>(initialTab);

  // 1. Glucocorticoid converter state
  const [fromSteroid, setFromSteroid] = useState('hydrocortisone');
  const [toSteroid, setToSteroid] = useState('prednisolone');
  const [doseInput, setDoseInput] = useState('20');

  // 2. Ophthalmic guide state
  const [tearQuery, setTearQuery] = useState('');
  const [dropChecked, setDropChecked] = useState<boolean[]>(() =>
    Array(EYE_DROP_STEPS_23.length).fill(false)
  );
  const [ointmentChecked, setOintmentChecked] = useState<boolean[]>(() =>
    Array(EYE_OINTMENT_STEPS_11.length).fill(false)
  );

  // 3. Iran inhalers state
  const [inhalerQuery, setInhalerQuery] = useState('');
  const [inhalerCategory, setInhalerCategory] = useState<InhalerCategory | 'all'>('all');
  const [inhalerDevice, setInhalerDevice] = useState<string>('all');

  // 4. Pediatric quick reference state
  const [pedQuery, setPedQuery] = useState('');
  const [pedGroupFilter, setPedGroupFilter] = useState<'all' | 'antibiotic' | 'general'>('all');

  // 5. MedFacts 2004 state
  const [medfactsQuery, setMedfactsQuery] = useState('');

  const conversion = useMemo(
    () => convertGlucocorticoidDose(fromSteroid, toSteroid, doseInput),
    [fromSteroid, toSteroid, doseInput]
  );

  const filteredPolymers = useMemo(() => {
    const q = normalizeDrugName(tearQuery);
    if (!q) return ARTIFICIAL_TEAR_POLYMERS;
    return ARTIFICIAL_TEAR_POLYMERS.filter((item) =>
      normalizeDrugName(`${item.nameFa} ${item.nameEn} ${item.notesFa}`).includes(q)
    );
  }, [tearQuery]);

  const filteredInhalers = useMemo(
    () => searchIranInhalers(inhalerQuery, inhalerCategory, inhalerDevice),
    [inhalerQuery, inhalerCategory, inhalerDevice]
  );

  const filteredPedFormulas = useMemo(() => {
    const q = normalizeDrugName(pedQuery);
    return PEDIATRIC_QUICK_FORMULAS.filter((row) => {
      if (pedGroupFilter !== 'all' && row.group !== pedGroupFilter) return false;
      if (!q) return true;
      return normalizeDrugName(
        `${row.drugFa} ${row.strengthFa} ${row.formulaFa} ${row.exampleFa} ${row.safetyNoteFa ?? ''}`
      ).includes(q);
    });
  }, [pedQuery, pedGroupFilter]);

  const medfactsRules = useMemo(() => {
    const base = LOCAL_INTERACTION_RULES.filter((r) => r.sourceRef === 'MedFacts 2004');
    const q = normalizeDrugName(medfactsQuery);
    if (!q) return base;
    return base.filter((rule) =>
      normalizeDrugName(
        `${rule.groupA.join(' ')} ${rule.groupB.join(' ')} ${rule.mechanism} ${rule.clinicalEffect} ${rule.management}`
      ).includes(q)
    );
  }, [medfactsQuery]);

  const totalMedfactsCount = useMemo(
    () => LOCAL_INTERACTION_RULES.filter((r) => r.sourceRef === 'MedFacts 2004').length,
    []
  );

  const dropCompletedCount = dropChecked.filter(Boolean).length;
  const ointmentCompletedCount = ointmentChecked.filter(Boolean).length;

  const toggleDropStep = (index: number) => {
    setDropChecked((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  const toggleOintmentStep = (index: number) => {
    setOintmentChecked((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  const handleSwapSteroids = () => {
    setFromSteroid(toSteroid);
    setToSteroid(fromSteroid);
  };

  return (
    <section
      aria-label={locale === 'en' ? 'Clinical reference guides' : 'راهنماهای بالینی داروسازی'}
      className="space-y-5"
    >
      {/* Header & Sub-tabs */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              {locale === 'en'
                ? 'Clinical Pharmacy Reference Guides'
                : 'راهنماهای مرجع و ابزارهای کمک‌تصمیم بالینی'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {locale === 'en'
                ? 'Deterministic offline tools from verified pharmacy reference documents. Independent of AI; always verify with current product labeling.'
                : 'مجموعه ابزارهای محاسباتی و راهنماهای آفلاین استخراج‌شده از ۵ منبع مرجع داروسازی؛ مستقل از هوش مصنوعی و صرفاً جهت کمک‌تصمیم داروساز.'}
            </p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900">
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {locale === 'en' ? 'Offline deterministic · 5 sources' : 'محاسبه قطعی آفلاین · ۵ منبع'}
            </span>
          </span>
        </div>

        <div
          role="tablist"
          aria-label={locale === 'en' ? 'Reference guide sections' : 'بخش‌های راهنماهای بالینی'}
          className="mt-4 flex flex-wrap gap-1.5 pb-1"
        >
          {GUIDE_TABS.map((tab) => {
            const isActive = activeGuide === tab.id;
            const Icon =
              tab.id === 'glucocorticoids'
                ? ArrowLeftRight
                : tab.id === 'ophthalmic'
                  ? Eye
                  : tab.id === 'inhalers'
                    ? Wind
                    : tab.id === 'pediatric'
                      ? Baby
                      : ShieldAlert;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveGuide(tab.id)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:text-sm ${
                  isActive
                    ? 'border-teal-700 bg-teal-700 text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{locale === 'en' ? tab.labelEn : tab.labelFa}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================= 1. GLUCOCORTICOIDS ========================= */}
      {activeGuide === 'glucocorticoids' && (
        <div className="space-y-5" role="tabpanel" aria-label="مبدل کورتون">
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-6 text-amber-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="flex items-center gap-1.5 text-sm font-bold text-amber-900">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span dir="ltr" className="inline-block">
                  {GLUCOCORTICOID_SOURCE_META.sourceName} (©{GLUCOCORTICOID_SOURCE_META.year})
                </span>
              </strong>
              <span className="rounded-md border border-amber-300 bg-white px-2 py-0.5 text-[11px] font-bold text-amber-900">
                PO / IV ONLY
              </span>
            </div>
            <p className="mt-1.5">
              {locale === 'en'
                ? GLUCOCORTICOID_SOURCE_META.caveatEn
                : GLUCOCORTICOID_SOURCE_META.caveatFa}
            </p>
          </div>

          {/* Interactive converter */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <h2 className="text-base font-extrabold text-slate-900">
              {locale === 'en'
                ? 'Systemic Glucocorticoid Dose Equivalence Converter'
                : 'مبدل دوز معادل ضدالتهابی کورتیکواستروئیدهای سیستمیک'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {locale === 'en'
                ? 'Convert oral/IV anti-inflammatory equivalent doses between systemic glucocorticoids.'
                : 'تبدیل قطعی دوزهای معادل ضدالتهابی (خوراکی یا وریدی) بر مبنای هیدروکورتیزون ۲۰ میلی‌گرم.'}
            </p>

            <div className="mt-5 grid grid-cols-1 items-end gap-3 md:grid-cols-12">
              <div className="md:col-span-4">
                <label htmlFor="steroid-from" className="mb-1.5 block text-xs font-bold text-slate-700">
                  {locale === 'en' ? 'From preparation' : 'داروی مبدا'}
                </label>
                <select
                  id="steroid-from"
                  value={fromSteroid}
                  onChange={(e) => setFromSteroid(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                >
                  {GLUCOCORTICOID_PREPARATIONS.map((prep) => (
                    <option key={prep.id} value={prep.id}>
                      {locale === 'en'
                        ? prep.nameEn
                        : `${prep.nameFa.replace(/\s*\([^)]*\)/g, '')} — ${prep.nameEn.replace(/\s*\([^)]*\)/g, '')}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="steroid-dose" className="mb-1.5 block text-xs font-bold text-slate-700">
                  {locale === 'en' ? 'Dose (mg)' : 'دوز (mg)'}
                </label>
                <input
                  id="steroid-dose"
                  type="text"
                  inputMode="decimal"
                  value={doseInput}
                  onChange={(e) => setDoseInput(e.target.value)}
                  placeholder="20"
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>

              <div className="flex justify-center md:col-span-2">
                <button
                  type="button"
                  onClick={handleSwapSteroids}
                  aria-label="جابه‌جایی داروی مبدا و مقصد"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 md:w-auto"
                >
                  <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                  <span className="md:hidden">جابه‌جایی</span>
                </button>
              </div>

              <div className="md:col-span-4">
                <label htmlFor="steroid-to" className="mb-1.5 block text-xs font-bold text-slate-700">
                  {locale === 'en' ? 'To preparation' : 'داروی مقصد'}
                </label>
                <select
                  id="steroid-to"
                  value={toSteroid}
                  onChange={(e) => setToSteroid(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                >
                  {GLUCOCORTICOID_PREPARATIONS.map((prep) => (
                    <option key={prep.id} value={prep.id}>
                      {locale === 'en'
                        ? prep.nameEn
                        : `${prep.nameFa.replace(/\s*\([^)]*\)/g, '')} — ${prep.nameEn.replace(/\s*\([^)]*\)/g, '')}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Result display */}
            <div
              data-testid="steroid-conversion-result"
              aria-live="polite"
              className={`mt-5 rounded-xl border p-4 sm:p-5 ${
                conversion.status === 'converted'
                  ? 'border-teal-200 bg-teal-50/70 text-teal-950'
                  : conversion.status === 'review-required'
                    ? 'border-amber-300 bg-amber-50 text-amber-950'
                    : 'border-red-200 bg-red-50 text-red-900'
              }`}
            >
              {conversion.status === 'converted' && conversion.from && conversion.to ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <p className="text-sm font-semibold text-teal-900">
                      <span dir="ltr" className="inline-block font-bold tabular-nums">
                        {fmtDigits(conversion.inputDoseMg ?? 0)} mg
                      </span>{' '}
                      {locale === 'en' ? conversion.from.nameEn : conversion.from.nameFa}
                      <span className="mx-2 text-teal-600">≈</span>
                      <span dir="ltr" className="inline-block text-2xl font-extrabold text-teal-950 tabular-nums">
                        {fmtDigits(conversion.equivalentDoseMg ?? 0)} mg
                      </span>{' '}
                      {locale === 'en' ? conversion.to.nameEn : conversion.to.nameFa}
                    </p>
                    <span className="rounded-md border border-teal-200 bg-white px-2.5 py-1 text-xs font-semibold text-teal-900 tabular-nums">
                      معادل هیدروکورتیزون:{' '}
                      <span dir="ltr" className="inline-block">
                        {fmtDigits(conversion.hydrocortisoneEquivalentMg ?? 0)} mg
                      </span>
                    </span>
                  </div>
                  <p className="text-xs text-teal-900/90">
                    نسبت تبدیل: {fmtDigits(conversion.ratio ?? 0)} ·{' '}
                    {locale === 'en' ? conversion.messageEn : conversion.messageFa}
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-2.5 text-sm font-medium">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p>{locale === 'en' ? conversion.messageEn : conversion.messageFa}</p>
                </div>
              )}
            </div>
          </div>

          {/* Full 9-row reference table */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <h3 className="text-base font-bold text-slate-900">
              {locale === 'en'
                ? 'Full Reference Table (9 Systemic Preparations)'
                : 'جدول کامل مقایسه ۹ فرآورده کورتیکواستروئید سیستمیک'}
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-right text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                    <th className="px-3 py-2.5 font-bold">فرآورده</th>
                    <th className="px-3 py-2.5 font-bold">رده اثر</th>
                    <th className="px-3 py-2.5 font-bold">دوز معادل (mg)</th>
                    <th className="px-3 py-2.5 font-bold">قدرت ضدالتهابی نسبی</th>
                    <th className="px-3 py-2.5 font-bold">مدت اثر (ساعت)</th>
                    <th className="px-3 py-2.5 font-bold">نکته مینرالوکورتیکوئیدی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {GLUCOCORTICOID_PREPARATIONS.map((prep) => (
                    <tr
                      key={prep.id}
                      className={prep.drugClass === 'mineralocorticoid' ? 'bg-amber-50/40' : 'hover:bg-slate-50/70'}
                    >
                      <td className="px-3 py-2.5 font-semibold text-slate-900">
                        <div>{prep.nameFa}</div>
                        <div className="text-[11px] font-normal text-slate-500">{prep.nameEn}</div>
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">
                        {GLUCOCORTICOID_CLASS_LABELS[prep.drugClass].fa}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-slate-900 tabular-nums">
                        {prep.equivalentDoseMg !== null ? (
                          <span dir="ltr" className="inline-block">
                            {fmtDigits(prep.equivalentDoseMg)} mg
                          </span>
                        ) : (
                          <span>
                            جایگزینی:{' '}
                            <span dir="ltr" className="inline-block">
                              {prep.replacementDoseNoteFa}
                            </span>
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-800 tabular-nums">
                        {prep.antiInflammatoryActivity}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700 tabular-nums">
                        {prep.durationHours}
                      </td>
                      <td className="max-w-[260px] px-3 py-2.5 text-xs leading-5 text-slate-600">
                        {prep.mineralocorticoidNoteFa}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs leading-6 text-slate-700">
              <strong className="block text-slate-900">نکات اثر مینرالوکورتیکوئیدی:</strong>
              <ul className="mt-1.5 list-disc space-y-1 pr-5">
                {GLUCOCORTICOID_MINERALOCORTICOID_NOTES.map((note, idx) => (
                  <li key={idx}>{locale === 'en' ? note.en : note.fa}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ========================= 2. OPHTHALMIC GUIDE ========================= */}
      {activeGuide === 'ophthalmic' && (
        <div className="space-y-5" role="tabpanel" aria-label="راهنمای داروهای چشمی">
          {/* Source Banner */}
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-xs leading-6 text-teal-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-sm font-bold text-teal-900">
                {OPHTHALMIC_SOURCE_META.titleFa}
              </strong>
              <span className="rounded-md border border-teal-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-teal-900">
                ویراست {OPHTHALMIC_SOURCE_META.revision} · {OPHTHALMIC_SOURCE_META.dateFa}
              </span>
            </div>
            <p className="mt-1 text-teal-900/90">
              نگارنده: {OPHTHALMIC_SOURCE_META.authorFa} — {OPHTHALMIC_SOURCE_META.disclaimerFa}
            </p>
          </div>

          {/* Safety Alerts */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {OPHTHALMIC_SAFETY_ALERTS.map((alert) => {
              const isCritical = alert.severity === 'critical';
              const isWarning = alert.severity === 'warning';
              return (
                <article
                  key={alert.id}
                  className={`rounded-xl border p-4 text-xs leading-6 ${
                    isCritical
                      ? 'border-red-300 bg-red-50/80 text-red-950'
                      : isWarning
                        ? 'border-amber-200 bg-amber-50/70 text-amber-950'
                        : 'border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <h2 className="flex items-center gap-1.5 text-sm font-extrabold">
                    {isCritical ? (
                      <AlertOctagon className="h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                    ) : isWarning ? (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                    ) : (
                      <Info className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    )}
                    <span>{alert.titleFa}</span>
                  </h2>
                  <p className="mt-1.5">{alert.summaryFa}</p>
                  <p className="mt-1.5 font-semibold text-slate-900">{alert.actionFa}</p>
                </article>
              );
            })}
          </div>

          {/* Interactive 23-step eye drop & 11-step eye ointment checklists */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    چک‌لیست ۲۳ مرحله‌ای قطره چشمی
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 tabular-nums" data-testid="drop-checklist-progress">
                    پیشرفت آموزش بیمار: {fmtDigits(dropCompletedCount)} از {fmtDigits(EYE_DROP_STEPS_23.length)} مرحله
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDropChecked(Array(EYE_DROP_STEPS_23.length).fill(false))}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>بازنشانی</span>
                </button>
              </div>
              <ol className="mt-3 max-h-[560px] space-y-1.5 overflow-y-auto pl-1">
                {EYE_DROP_STEPS_23.map((step, idx) => (
                  <li key={idx}>
                    <label
                      className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-xs leading-5 transition-colors ${
                        dropChecked[idx]
                          ? 'border-teal-200 bg-teal-50/70 text-teal-950'
                          : 'border-slate-100 bg-slate-50/50 text-slate-800 hover:bg-slate-100/70'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={dropChecked[idx]}
                        onChange={() => toggleDropStep(idx)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded accent-teal-700"
                      />
                      <span>
                        <strong className="ml-1 tabular-nums">{fmtDigits(idx + 1)}.</strong>
                        <span className={dropChecked[idx] ? 'line-through opacity-80' : ''}>{step}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      چک‌لیست ۱۱ مرحله‌ای پماد چشمی
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 tabular-nums" data-testid="ointment-checklist-progress">
                      پیشرفت آموزش بیمار: {fmtDigits(ointmentCompletedCount)} از {fmtDigits(EYE_OINTMENT_STEPS_11.length)} مرحله
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOintmentChecked(Array(EYE_OINTMENT_STEPS_11.length).fill(false))}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>بازنشانی</span>
                  </button>
                </div>
                <ol className="mt-3 space-y-1.5">
                  {EYE_OINTMENT_STEPS_11.map((step, idx) => (
                    <li key={idx}>
                      <label
                        className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-xs leading-5 transition-colors ${
                          ointmentChecked[idx]
                            ? 'border-teal-200 bg-teal-50/70 text-teal-950'
                            : 'border-slate-100 bg-slate-50/50 text-slate-800 hover:bg-slate-100/70'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={ointmentChecked[idx]}
                          onChange={() => toggleOintmentStep(idx)}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded accent-teal-700"
                        />
                        <span>
                          <strong className="ml-1 tabular-nums">{fmtDigits(idx + 1)}.</strong>
                          <span className={ointmentChecked[idx] ? 'line-through opacity-80' : ''}>{step}</span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* Order Rules & Pediatric Tips */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
              <h3 className="text-sm font-extrabold text-slate-900">ترتیب و فاصله مصرف فرآورده‌های چشمی</h3>
              <ul className="mt-3 space-y-2 text-xs leading-6 text-slate-700">
                {OPHTHALMIC_ORDER_RULES.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
              <h3 className="text-sm font-extrabold text-slate-900">توصیه‌های ویژه مصرف در کودکان و نوزادان</h3>
              <ul className="mt-3 space-y-2 text-xs leading-6 text-slate-700">
                {OPHTHALMIC_PEDIATRIC_TIPS.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Baby className="mt-1 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Shelf life & Preservatives */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
              <h3 className="text-sm font-extrabold text-slate-900">مدت ماندگاری پس از باز شدن (Eur. Ph.)</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[420px] border-collapse text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                      <th className="px-2.5 py-2 font-bold">بسته‌بندی</th>
                      <th className="px-2.5 py-2 font-bold">حداکثر مدت</th>
                      <th className="px-2.5 py-2 font-bold">نکته</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {OPHTHALMIC_SHELF_LIFE.map((row) => (
                      <tr key={row.id}>
                        <td className="px-2.5 py-2 font-semibold text-slate-900">
                          <div>{row.packagingFa}</div>
                          <div className="text-[11px] font-normal text-slate-500">{row.preservativeStatusFa}</div>
                        </td>
                        <td className="px-2.5 py-2 font-bold text-teal-900">{row.maxOpenDurationFa}</td>
                        <td className="px-2.5 py-2 leading-5 text-slate-600">{row.notesFa}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h4 className="mt-5 text-xs font-extrabold text-slate-900">مشخصات فرمولاسیون استاندارد</h4>
              <dl className="mt-2 divide-y divide-slate-100 text-xs">
                {OPHTHALMIC_FORMULATION_SPECS.map((spec) => (
                  <div key={spec.labelFa} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between">
                    <dt className="font-semibold text-slate-600">{spec.labelFa}</dt>
                    <dd className="font-medium text-slate-900">{spec.valueFa}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
              <h3 className="text-sm font-extrabold text-slate-900">محافظ‌های میکروبی چشمی و اثر بر فیلم اشکی</h3>
              <div className="mt-3 space-y-2.5">
                {OPHTHALMIC_PRESERVATIVES.map((pres) => (
                  <div key={pres.nameFa} className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs leading-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong className="font-bold text-slate-900">{pres.nameFa}</strong>
                      <span className="text-[11px] font-medium text-slate-500">{pres.typeFa}</span>
                    </div>
                    <p className="mt-1 text-slate-700">{pres.notesFa}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Searchable Table 3 Artificial Tear Polymers */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  جدول ۳: پلیمرها و مواد تشکیل‌دهنده اشک‌های مصنوعی ({fmtDigits(ARTIFICIAL_TEAR_POLYMERS.length)} ماده)
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  برندهای پایه لیپیدی/امولسیونی: {LIPID_TEAR_BRANDS.join(' · ')}
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  value={tearQuery}
                  onChange={(e) => setTearQuery(e.target.value)}
                  placeholder="جستجوی پلیمر (مثلاً هیالورونیک)"
                  aria-label="جستجو در جدول پلیمرهای اشک مصنوعی"
                  className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-9 pl-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                    <th className="px-3 py-2 font-bold">ماده (فارسی / انگلیسی)</th>
                    <th className="px-3 py-2 font-bold">مقدار / غلظت</th>
                    <th className="px-3 py-2 font-bold">توضیحات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPolymers.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/60">
                      <td className="px-3 py-2 font-semibold text-slate-900">
                        <div>{item.nameFa}</div>
                        <div className="text-[11px] font-normal text-slate-500">{item.nameEn}</div>
                      </td>
                      <td className="px-3 py-2 font-medium text-teal-900 tabular-nums">{item.concentration}</td>
                      <td className="px-3 py-2 text-slate-700">{item.notesFa}</td>
                    </tr>
                  ))}
                  {filteredPolymers.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-3 py-6 text-center text-slate-500">
                        موردی مطابق جستجو یافت نشد.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================= 3. IRAN INHALERS ========================= */}
      {activeGuide === 'inhalers' && (
        <div className="space-y-5" role="tabpanel" aria-label="راهنمای اسپری‌های ایران">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-6 text-slate-700">
            <strong className="text-slate-900">{IRAN_INHALERS_SOURCE_META.titleFa}: </strong>
            {IRAN_INHALERS_SOURCE_META.noteFa}
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  value={inhalerQuery}
                  onChange={(e) => setInhalerQuery(e.target.value)}
                  placeholder="جستجوی برند یا ژنریک (مثلاً Symbicort، سرتاید، Avamys)"
                  aria-label="جستجو در راهنمای اسپری‌های استنشاقی و بینی ایران"
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                نمایش {fmtDigits(filteredInhalers.length)} قلم
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="فیلتر دسته درمانی اسپری">
              <button
                type="button"
                aria-pressed={inhalerCategory === 'all'}
                onClick={() => setInhalerCategory('all')}
                className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  inhalerCategory === 'all'
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                همه دسته‌ها
              </button>
              {(Object.keys(INHALER_CATEGORY_LABELS) as InhalerCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={inhalerCategory === cat}
                  onClick={() => setInhalerCategory(cat)}
                  className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                    inhalerCategory === cat
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {INHALER_CATEGORY_LABELS[cat].fa}
                </button>
              ))}
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="فیلتر نوع دستگاه استنشاقی">
              {INHALER_DEVICE_FILTERS.map((dev) => (
                <button
                  key={dev}
                  type="button"
                  aria-pressed={inhalerDevice === dev}
                  onClick={() => setInhalerDevice(dev)}
                  className={`min-h-[30px] rounded-md border px-2.5 text-[11px] font-semibold transition-colors ${
                    inhalerDevice === dev
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {DEVICE_LABELS[dev] ?? dev}
                </button>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2" data-testid="inhaler-results">
              {filteredInhalers.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">{entry.genericFa}</h3>
                      <p className="text-xs text-slate-500">{entry.genericEn}</p>
                    </div>
                    <span className="rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-900">
                      {INHALER_CATEGORY_LABELS[entry.category].fa}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {entry.devices.map((d) => (
                      <span
                        key={d}
                        className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white"
                      >
                        {d}
                      </span>
                    ))}
                    {entry.routesFa.map((r) => (
                      <span
                        key={r}
                        className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-700"
                      >
                        {r}
                      </span>
                    ))}
                  </div>

                  <ul className="mt-3 space-y-1 text-xs leading-5 text-slate-800">
                    {entry.brandsAndStrengths.map((brand, idx) => (
                      <li
                        key={idx}
                        dir={/^[\x00-\x7F]/.test(brand) ? 'ltr' : 'rtl'}
                        className={`rounded border border-slate-100 bg-white px-2.5 py-1 ${
                          /^[\x00-\x7F]/.test(brand) ? 'text-left' : 'text-right'
                        }`}
                      >
                        {brand}
                      </li>
                    ))}
                  </ul>

                  {entry.notesFa && (
                    <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-5 text-teal-900">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{entry.notesFa}</span>
                    </p>
                  )}
                </article>
              ))}
              {filteredInhalers.length === 0 && (
                <p className="col-span-full rounded-xl border border-dashed border-slate-200 bg-slate-50 py-8 text-center text-sm text-slate-500">
                  اسپری مطابق جستجو یا فیلتر انتخابی یافت نشد.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================= 4. PEDIATRIC 5TH ED ========================= */}
      {activeGuide === 'pediatric' && (
        <div className="space-y-5" role="tabpanel" aria-label="مرجع سریع اطفال ویرایش ۵">
          <div className="rounded-xl border border-red-200 bg-red-50/80 p-4 text-xs leading-6 text-red-950">
            <strong className="flex items-center gap-1.5 text-sm font-extrabold text-red-900">
              <AlertOctagon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>هشدارهای ایمنی روز اطفال (مکمل جدول مرجع سریع)</span>
            </strong>
            <p className="mt-1">
              {PEDIATRIC_5TH_SOURCE_META.authorFa} — {PEDIATRIC_5TH_SOURCE_META.edition}.{' '}
              {PEDIATRIC_5TH_SOURCE_META.disclaimerFa}
            </p>
            <p className="mt-1 font-semibold">
              شربت‌های ضدسرفه و سرماخوردگی بدون نسخه (دکسترومتورفان، دیفن‌هیدرامین، پسودوافدرین، اکسپکتورانت، برم‌هگزین، گایافنزین) در کودکان زیر ۶ سال محدودیت/ممنوعیت ایمنی دارند؛ دکسترومتورفان در محاسبه‌گر دوزینگ اپلیکیشن همچنان ممنوع است.
            </p>
          </div>

          {/* Amoxicillin / Co-amoxiclav multiplier table */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <h2 className="text-base font-extrabold text-slate-900">
              جدول ضریب سریع آموکسی‌سیلین و کوآموکسی‌کلاو (شامل 643)
            </h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                    <th className="px-3 py-2 font-bold">غلظت (mg/5mL)</th>
                    <th className="px-3 py-2 font-bold">دوز معمول (40–45 mg/kg/d)</th>
                    <th className="px-3 py-2 font-bold">مثال دوز معمول</th>
                    <th className="px-3 py-2 font-bold">دوز بالا (80–90 mg/kg/d)</th>
                    <th className="px-3 py-2 font-bold">مثال دوز بالا</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {AMOX_COAMOX_TABLE.map((row) => (
                    <tr key={row.formulationFa} className="hover:bg-slate-50/60">
                      <td className="px-3 py-2.5 font-bold text-slate-900">{row.formulationFa}</td>
                      <td className="px-3 py-2.5 font-semibold text-teal-900">{row.standardFactorFa}</td>
                      <td className="px-3 py-2.5 text-slate-700">{row.standardExampleFa}</td>
                      <td className="px-3 py-2.5 font-semibold text-amber-900">{row.highFactorFa}</td>
                      <td className="px-3 py-2.5 text-slate-700">{row.highExampleFa}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Searchable 28 quick formulas */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-extrabold text-slate-900">
                  فرمول‌های سریع آنتی‌بیوتیک و اطفال عمومی
                </h3>
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
                  {(
                    [
                      ['all', 'همه'],
                      ['antibiotic', 'آنتی‌بیوتیک/ضدانگل'],
                      ['general', 'عمومی'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={pedGroupFilter === val}
                      onClick={() => setPedGroupFilter(val)}
                      className={`min-h-[30px] rounded-md px-2.5 font-semibold transition-colors ${
                        pedGroupFilter === val ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  value={pedQuery}
                  onChange={(e) => setPedQuery(e.target.value)}
                  placeholder="جستجوی دارو (مثلاً آزیترومایسین)"
                  aria-label="جستجو در فرمول‌های سریع اطفال"
                  className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-9 pl-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                    <th className="px-3 py-2 font-bold">دارو</th>
                    <th className="px-3 py-2 font-bold">غلظت</th>
                    <th className="px-3 py-2 font-bold">فرمول سریع</th>
                    <th className="px-3 py-2 font-bold">مثال / نکته ایمنی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPedFormulas.map((row, idx) => (
                    <tr
                      key={`${row.drugFa}-${idx}`}
                      className={row.safetyNoteFa ? 'bg-amber-50/40' : 'hover:bg-slate-50/60'}
                    >
                      <td className="px-3 py-2 font-bold text-slate-900">{row.drugFa}</td>
                      <td className="px-3 py-2 text-slate-700">{row.strengthFa}</td>
                      <td className="px-3 py-2 font-semibold text-teal-900">{row.formulaFa}</td>
                      <td className="px-3 py-2 text-slate-700">
                        <div>{row.exampleFa}</div>
                        {row.safetyNoteFa && (
                          <div className="mt-1 flex items-start gap-1 text-[11px] font-semibold text-amber-900">
                            <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{row.safetyNoteFa}</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Age-band Syrup Table */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <h3 className="text-base font-extrabold text-slate-900">
              جدول شربت‌های بر اساس رده سنی (ویرایش ۵)
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              ردیف‌های دارای برچسب کهربایی در کودکان زیر ۶ سال نیازمند احتیاط/ممنوعیت OTC بر اساس دستورالعمل‌های ایمنی جدید هستند.
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-right text-[11px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                    <th className="px-2 py-2 font-bold">دارو (mg/5mL)</th>
                    <th className="px-2 py-2 font-bold">۰–۶ ماه</th>
                    <th className="px-2 py-2 font-bold">۶–۱۲ ماه</th>
                    <th className="px-2 py-2 font-bold">۱–۲ سال</th>
                    <th className="px-2 py-2 font-bold">۲–۳ سال</th>
                    <th className="px-2 py-2 font-bold">۳–۴ سال</th>
                    <th className="px-2 py-2 font-bold">۴–۵ سال</th>
                    <th className="px-2 py-2 font-bold">۵–۶ سال</th>
                    <th className="px-2 py-2 font-bold">۶–۱۲ سال</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {AGE_BAND_SYRUP_TABLE.map((row) => (
                    <tr
                      key={row.drugFa}
                      className={row.otcCautionUnder6 ? 'bg-amber-50/50' : 'hover:bg-slate-50/60'}
                    >
                      <td className="px-2 py-2 font-bold text-slate-900">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span>{row.drugFa}</span>
                          {row.otcCautionUnder6 && (
                            <span className="rounded border border-amber-300 bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                              احتیاط &lt;۶ سال
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] font-normal text-slate-500">{row.strengthFa}</div>
                      </td>
                      <td className="px-2 py-2 text-slate-700">{row.age0to6m ?? '—'}</td>
                      <td className="px-2 py-2 text-slate-700">{row.age6to12m ?? '—'}</td>
                      <td className="px-2 py-2 text-slate-700">{row.age1to2y ?? '—'}</td>
                      <td className="px-2 py-2 text-slate-700">{row.age2to3y ?? '—'}</td>
                      <td className="px-2 py-2 text-slate-700">{row.age3to4y ?? '—'}</td>
                      <td className="px-2 py-2 text-slate-700">{row.age4to5y ?? '—'}</td>
                      <td className="px-2 py-2 text-slate-700">{row.age5to6y ?? '—'}</td>
                      <td className="px-2 py-2 text-slate-700">{row.age6to12y ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Oseltamivir Table */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <h3 className="text-base font-extrabold text-slate-900">
              اسلتامیویر اطفال (سوسپانسیون 30 mg/5mL)
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {OSELTAMIVIR_TABLE.map((row) => (
                <div key={row.groupFa} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs">
                  <div className="font-bold text-slate-900">{row.groupFa}</div>
                  <div className="mt-1 font-semibold text-teal-900">{row.regimenFa}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================= 5. MEDFACTS 2004 ========================= */}
      {activeGuide === 'medfacts' && (
        <div className="space-y-5" role="tabpanel" aria-label="تداخل‌های MedFacts 2004">
          <div className="rounded-xl border border-amber-300 bg-amber-50/85 p-4 text-xs leading-6 text-amber-950">
            <strong className="flex items-center gap-1.5 text-sm font-extrabold text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>مرجع تاریخی — MedFacts Pocket Guide of Drug Interactions, 2nd Ed. (2004)</span>
            </strong>
            <p className="mt-1">
              این بخش شامل {fmtDigits(totalMedfactsCount)} قاعده فارماکوکینتیک اضافه‌شده از نسخه سال ۲۰۰۴ است که مستقیماً به موتور آفلاین تداخل‌های دارویار نیز متصل شده‌اند. به دلیل قدمت منبع (۲۰۰۴)، برخی داروهای جدیدتر یا اصلاحات مدرن (مانند محدودیت‌های eGFR برای متفورمین/کنتراست و دوزبندی‌های روز) باید با مرجع بالینی به‌روز (UpToDate/Lexicomp) تطبیق داده شوند.
            </p>
          </div>

          {/* Administration / food / grapefruit / ethanol tips */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <h2 className="text-base font-extrabold text-slate-900">
              نکات کلیدی غذا، آب گریپ‌فروت و اتانول (MedFacts 2004)
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              {MEDFACTS_ADMINISTRATION_TIPS.map((item) => (
                <div key={item.drugFa} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs leading-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="font-bold text-slate-900">{item.drugFa}</strong>
                    <span className="text-[10px] font-medium text-slate-500">{item.source}</span>
                  </div>
                  <p className="mt-1 text-slate-700">{item.tipFa}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Live searchable rules synced from LOCAL_INTERACTION_RULES */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  قواعد فارماکوکینتیک فعال MedFacts 2004 در موتور آفلاین
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  نمایش {fmtDigits(medfactsRules.length)} از {fmtDigits(totalMedfactsCount)} قاعده
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  value={medfactsQuery}
                  onChange={(e) => setMedfactsQuery(e.target.value)}
                  placeholder="جستجوی دارو (مثلاً diltiazem، متفورمین)"
                  aria-label="جستجو در قواعد تداخل MedFacts 2004"
                  className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-9 pl-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
            </div>

            <div className="mt-4 space-y-3" data-testid="medfacts-rules-list">
              {medfactsRules.map((rule) => {
                const isMajor = rule.severity === 'major';
                const labelA =
                  rule.groupA.filter((t) => /[\u0600-\u06ff]/.test(t)).slice(0, 4).join('، ') ||
                  rule.groupA.slice(0, 3).join(', ');
                const labelB =
                  rule.groupB.filter((t) => /[\u0600-\u06ff]/.test(t)).slice(0, 4).join('، ') ||
                  rule.groupB.slice(0, 3).join(', ');
                return (
                  <article
                    key={rule.id}
                    className={`rounded-xl border p-4 text-xs leading-6 ${
                      isMajor ? 'border-red-200 bg-red-50/45' : 'border-amber-200 bg-amber-50/45'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/5 pb-2">
                      <h4 className="text-sm font-bold text-slate-900">
                        {labelA} <span className="mx-1 text-slate-400">+</span> {labelB}
                      </h4>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          {rule.sourceRef}
                        </span>
                        {rule.actionLevel && (
                          <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${getActionBadgeStyle(rule.actionLevel)}`}>
                            {getActionLevelLabelFa(rule.actionLevel)}
                          </span>
                        )}
                      </div>
                    </div>
                    <dl className="mt-2.5 grid grid-cols-1 gap-2.5 md:grid-cols-3">
                      <div>
                        <dt className="font-semibold text-slate-500">مکانیسم</dt>
                        <dd className="text-slate-800">{rule.mechanism}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-500">اثر بالینی</dt>
                        <dd className="text-slate-800">{rule.clinicalEffect}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-500">مدیریت داروساز</dt>
                        <dd className="font-medium text-slate-900">{rule.management}</dd>
                      </div>
                    </dl>
                  </article>
                );
              })}
              {medfactsRules.length === 0 && (
                <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 py-8 text-center text-sm text-slate-500">
                  قاعده‌ای مطابق جستجو در فهرست MedFacts 2004 یافت نشد.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
