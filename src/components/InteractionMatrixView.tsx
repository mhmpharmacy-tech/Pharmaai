import {
  AlertOctagon,
  AlertTriangle,
  BookOpen,
  Info,
  Loader2,
  Printer,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  DrugInteraction,
  MedicationItem,
  PatientCondition,
  SeverityFilter,
} from '../types/pharmacy';
import type { InteractionActionLevel } from '../utils/interactionRules';
import {
  evaluateDuplicateTherapies,
  evaluateMultiDrugAlerts,
  filterInteractionsByActionLevel,
  filterInteractionsBySeverity,
  getActionLevelLabelFa,
  getInteractionRuleActionCounts,
  getInteractionRuleCitationCoverage,
  getInteractionRuleCount,
  getInteractionScreeningCoverage,
  searchInteractionRules,
  sortInteractionsByActionUrgency,
} from '../utils/pharmacyLogic';
import { useLanguage } from '../i18n/LanguageContext';
import { GI_REVIEW_FA, LEGACY_GI, AGE_OPTIONS, DIET_OPTIONS, togglePatientCondition, evaluateDrugDiseaseInteractions, PATIENT_CONDITION_OPTIONS } from '../utils/drugDiseaseInteractions';

interface InteractionMatrixViewProps {
  medications: MedicationItem[];
  interactions: DrugInteraction[];
  conditions?: PatientCondition[];
  onConditionsChange?: (conditions: PatientCondition[]) => void;
  isChecking: boolean;
  onRecheckWithAi: () => Promise<void>;
  onPrintFullReport?: () => void;
}

const FILTER_OPTIONS: { value: SeverityFilter; label: string }[] = [
  { value: 'all', label: 'همه تداخل‌ها' },
  { value: 'major', label: 'شدید (Major)' },
  { value: 'moderate', label: 'متوسط (Moderate)' },
  { value: 'minor', label: 'خفیف (Minor)' },
];

const ACTION_FILTER_OPTIONS: { value: InteractionActionLevel | 'all'; label: string }[] = [
  { value: 'all', label: 'همه اقدام‌ها' },
  { value: 'contraindicated', label: 'منع مصرف' },
  { value: 'avoid', label: 'پرهیز هم‌زمان' },
  { value: 'adjust', label: 'تعدیل دوز / فاصله' },
  { value: 'monitor', label: 'نیازمند پایش' },
  { value: 'info', label: 'اطلاع‌رسانی' },
];

function getActionBadgeClass(level?: InteractionActionLevel): string {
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
      return 'border-slate-300/80 bg-white text-slate-800';
  }
}

export function InteractionMatrixView({
  medications,
  interactions,
  conditions = [],
  onConditionsChange,
  isChecking,
  onRecheckWithAi,
  onPrintFullReport,
}: InteractionMatrixViewProps) {
  const { locale, fmtDigits } = useLanguage();
  const [viewMode, setViewMode] = useState<'prescription' | 'library'>('prescription');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');
  const [actionFilter, setActionFilter] = useState<InteractionActionLevel | 'all'>('all');
  const [sortMode, setSortMode] = useState<'severity' | 'action'>('severity');
  const [ruleQuery, setRuleQuery] = useState('');

  const filteredByCriteria = filterInteractionsByActionLevel(
    filterInteractionsBySeverity(interactions, severityFilter), actionFilter
  );
  const filtered = sortMode === 'action'
    ? sortInteractionsByActionUrgency(filteredByCriteria)
    : filteredByCriteria;
  const duplicateAlerts = useMemo(() => evaluateDuplicateTherapies(medications), [medications]);
  const multiDrugAlerts = useMemo(() => evaluateMultiDrugAlerts(medications), [medications]);
  const hasDiet = DIET_OPTIONS.some(option => conditions.includes(option.value));
  const diseaseAlerts = useMemo(() => evaluateDrugDiseaseInteractions(medications, conditions), [medications, conditions]);
  const totalRuleCount = getInteractionRuleCount();
  const coverage = useMemo(() => getInteractionScreeningCoverage(medications), [medications]);
  const actionCounts = useMemo(() => getInteractionRuleActionCounts(), []);
  const citationCoverage = useMemo(() => getInteractionRuleCitationCoverage(), []);
  const libraryRules = useMemo(
    () => searchInteractionRules(ruleQuery, severityFilter, actionFilter),
    [ruleQuery, severityFilter, actionFilter]
  );
  const findings = [...interactions, ...diseaseAlerts, ...duplicateAlerts, ...multiDrugAlerts];
  const majorCount = findings.filter((i) => i.severity === 'major').length;
  const moderateCount = findings.filter((i) => i.severity === 'moderate').length;
  const minorCount = findings.filter((i) => i.severity === 'minor').length;
  const totalOverlapAlerts = duplicateAlerts.length + multiDrugAlerts.length;
  const medicationPairCount = (medications.length * (medications.length - 1)) / 2;

  return (
    <section
      aria-label={locale === 'en' ? 'Drug interaction matrix' : 'ماتریس بررسی تداخل‌های دارویی'}
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7"
    >
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            {locale === 'en' ? 'Drug Interactions & Overlap Review' : 'بررسی جامع تداخل‌های دارویی نسخه'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 tabular-nums">
            {medications.length > 0
              ? locale === 'en'
                ? `${fmtDigits(medications.length)} active drugs · ${fmtDigits(majorCount)} major · ${fmtDigits(moderateCount)} moderate · ${fmtDigits(totalOverlapAlerts)} overlap/syndrome · ${fmtDigits(totalRuleCount)} offline rules`
                : `${fmtDigits(medications.length)} قلم دارو در نسخه فعال · ${fmtDigits(majorCount)} شدید · ${fmtDigits(moderateCount)} متوسط · ${fmtDigits(minorCount)} خفیف${totalOverlapAlerts > 0 ? ` · ${fmtDigits(totalOverlapAlerts)} هشدار تکرار/سه‌گانه` : ''} · بانک آفلاین: ${fmtDigits(totalRuleCount)} قاعده`
              : locale === 'en'
                ? `Offline engine with ${fmtDigits(totalRuleCount)} deterministic rules — add at least 2 drugs or browse the rule library.`
                : `بانک آفلاین شامل ${fmtDigits(totalRuleCount)} قاعده بالینی تداخل دارویی — حداقل ۲ دارو اضافه کنید یا بانک قواعد را مرور کنید.`}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={medications.length === 0}
            onClick={() => (onPrintFullReport ? onPrintFullReport() : window.print())}
            aria-label="چاپ گزارش کامل تداخل‌ها و دستور مصرف"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-teal-700/30 bg-teal-50/70 px-4 py-2 text-sm font-semibold text-teal-900 transition-colors hover:bg-teal-100 disabled:opacity-50"
          >
            <Printer className="h-4 w-4 text-teal-800" aria-hidden="true" />
            <span>چاپ گزارش تداخل‌ها</span>
          </button>

          <button
            type="button"
            disabled={medications.length < 2 || isChecking}
            onClick={onRecheckWithAi}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-50"
          >
            {isChecking ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            )}
            <span>غربالگری مجدد تداخل‌ها با قواعد محلی</span>
          </button>
        </div>
      </div>

      {medications.length > 0 && (
        <div
          data-testid="interaction-diagnostic-counts"
          className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 tabular-nums"
          aria-label={locale === 'en' ? 'Screening diagnostic counts' : 'شمارش تشخیصی غربالگری'}
        >
          <span>
            {locale === 'en'
              ? `${fmtDigits(medicationPairCount)} possible medication pairs`
              : `${fmtDigits(medicationPairCount)} زوج بالقوهٔ دارویی`}
          </span>
          <span>
            {locale === 'en'
              ? `${fmtDigits(interactions.length)} pairwise findings`
              : `${fmtDigits(interactions.length)} هشدار زوجی`}
          </span>
          <span>
            {locale === 'en'
              ? `${fmtDigits(duplicateAlerts.length)} duplicate-therapy findings`
              : `${fmtDigits(duplicateAlerts.length)} هشدار تکرار درمان`}
          </span>
          <span>
            {locale === 'en'
              ? `${fmtDigits(multiDrugAlerts.length)} multi-drug findings`
              : `${fmtDigits(multiDrugAlerts.length)} هشدار چنددارویی`}
          </span>
          <span>
            {hasDiet ? `${fmtDigits(diseaseAlerts.length)} ${locale === 'en' ? 'condition and dietary findings' : 'هشدار وضعیت بیمار، غذا و مکمل'}` : locale === 'en'
              ? `${fmtDigits(diseaseAlerts.length)} drug-disease findings`
              : `${fmtDigits(diseaseAlerts.length)} هشدار دارو و بیماری`}
          </span>
        </div>
      )}

      <fieldset className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <legend className="px-1 text-sm font-bold text-slate-800">
          {locale === 'en' ? 'Patient conditions for screening' : 'بیماری‌های بیمار برای غربالگری'}
        </legend>
        <p className="mb-2 text-xs leading-5 text-slate-600">
          {locale === 'en'
            ? 'Select conditions reported by the patient or clinician. This is a screening aid, not a diagnosis.'
            : 'فقط بیماری‌هایی را انتخاب کنید که بیمار یا درمانگر گزارش کرده است؛ این بخش تشخیص بیماری نیست.'}
        </p>
        <div className="flex flex-wrap gap-2">
          {conditions.includes(LEGACY_GI) && (
            <div role="alert" className="w-full rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm">
              <p>{locale === 'en' ? 'Older record combines ulcer and GI bleeding. Confirm current conditions below. Active bleeding needs immediate medical attention.' : GI_REVIEW_FA}</p>
              <button type="button" className="mt-2 font-bold underline"
                onClick={() => onConditionsChange?.(conditions.filter(value => value !== LEGACY_GI))}>
                {locale === 'en' ? 'Reviewed — remove old entry' : 'بررسی کردم، گزینهٔ قدیمی حذف شود'}
              </button>
            </div>
          )}
          {[PATIENT_CONDITION_OPTIONS, AGE_OPTIONS, DIET_OPTIONS].map(options => (
            <div className="contents" key={options[0].value}>
              {options === AGE_OPTIONS && (
                <h3 className="mt-2 w-full text-sm font-bold">{locale === 'en' ? 'Age · selected pediatric and older adult warnings' : 'گروه سنی · هشدارهای منتخب کودکان و سالمندان'}</h3>
              )}
              {options === DIET_OPTIONS && (
                <h3 className="mt-2 w-full text-sm font-bold">{locale === 'en' ? 'Reported foods and supplements' : 'غذا و مکمل مصرفی'}</h3>
              )}
              {options.map((option) => {
                const selected = conditions.includes(option.value);
                if (!selected && (option.value === 'under-two' || option.value === 'two-to-eleven')) return null;
                return (
                  <label key={option.value} className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium ${selected ? 'border-teal-700 bg-teal-50 text-teal-900' : 'border-slate-200 bg-white text-slate-700'}`}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => onConditionsChange?.(
                        togglePatientCondition(conditions, option.value)
                      )}
                      className="accent-teal-700"
                    />
                    {locale === 'en' ? option.labelEn : option.labelFa}
                  </label>
                );
              })}
            </div>
          ))}
        </div>
        {conditions.length > 0 && (diseaseAlerts.length > 0 ? (
          <div className="mt-3 space-y-2" data-testid="drug-disease-alerts">
            {diseaseAlerts.map((alert) => (
              <article key={alert.id} className={`rounded-lg border p-3 text-xs leading-5 ${alert.severity === 'major' ? 'border-red-300 bg-red-50 text-red-950' : 'border-amber-300 bg-amber-50 text-amber-950'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong>{alert.medication} · {locale === 'en' ? alert.conditionLabelEn : alert.conditionLabelFa}</strong>
                  <span className="rounded-full border border-current px-2 py-0.5 font-semibold">
                    {locale === 'en' ? `${alert.severity} · ${alert.actionLevel}` : `${alert.severity === 'major' ? 'شدید' : alert.severity === 'moderate' ? 'متوسط' : 'خفیف'} · ${alert.actionLevel}`}
                  </span>
                </div>
                <p className="mt-1">{alert.clinicalEffect}</p>
                {alert.formulationReviewRequired && (
                  <p className="mt-1 font-semibold underline decoration-dotted underline-offset-2">
                    {locale === 'en'
                      ? 'Dosage form or route is not documented; confirm it before interpreting this systemic-drug warning.'
                      : 'شکل یا مسیر مصرف ثبت نشده است؛ پیش از تفسیر هشدار داروی سیستمیک، آن را تأیید کنید.'}
                  </p>
                )}
                <p className="mt-1 font-medium">{alert.management}</p>
                <p className="mt-1 text-[10px] opacity-75">{locale === 'en' ? 'Evidence reference' : 'شناسه مرجع'}: {alert.sourceUrl ? (
                    <a className="underline" href={alert.sourceUrl} target="_blank" rel="noopener noreferrer">{alert.sourceRef}</a>
                  ) : alert.sourceRef}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-lg border border-slate-200 bg-white p-3 text-xs leading-5 text-slate-600">
            {locale === 'en'
              ? 'No matching screening rule was found in the limited local set. This does not establish safety.'
              : 'در قواعد محدود محلی هشدار منطبق پیدا نشد؛ این نتیجه ایمنی را تأیید نمی‌کند.'}
          </p>
        ))}
      </fieldset>

      {medications.length > 0 && (
        <div role="note" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-6 text-amber-950">
          {locale === 'en'
            ? 'Screening uses a limited local ruleset. Every result requires pharmacist review; a missing alert does not establish safety.'
            : 'غربالگری بر پایه قواعد محدود محلی است. همه نتایج نیازمند بازبینی داروساز هستند؛ نبود هشدار به معنی تأیید ایمنی نیست.'}
          <p className="mt-1">
            {locale === 'en'
              ? `Local rule names match ${fmtDigits(coverage.matchedMedicationCount)} of ${fmtDigits(medications.length)} medication entries. This does not show complete pair coverage.`
              : `نام ${fmtDigits(coverage.matchedMedicationCount)} از ${fmtDigits(medications.length)} قلم دارو با دست‌کم یک قاعده محلی تطبیق دارد؛ این به معنی پوشش کامل همه زوج‌ها نیست.`}
          </p>
          {coverage.unmatchedHighAlertMedications.length > 0 && (
            <p className="mt-1 font-bold text-red-900">
              {locale === 'en'
                ? `${fmtDigits(coverage.unmatchedHighAlertMedications.length)} high-alert medication(s) have no matching local interaction rule.`
                : `${fmtDigits(coverage.unmatchedHighAlertMedications.length)} قلم داروی پرخطر در نسخه، قاعده تداخل محلیِ منطبق ندارد.`}
            </p>
          )}
          {coverage.unmatchedMedications.length > 0 && (
            <p className="mt-1 font-semibold">
              {locale === 'en' ? 'No local rule found for: ' : 'داروهای فاقد قاعده در بانک محلی: '}
              {coverage.unmatchedMedications.map((med) => med.persianName || med.genericName || med.brandName || (locale === 'en' ? 'Unnamed drug' : 'داروی بدون نام')).join('، ')}
            </p>
          )}
        </div>
      )}

      {/* Mode Switch & Filter Bar */}
      <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="inline-flex rounded-lg bg-slate-100 p-1" role="tablist" aria-label="حالت نمایش تداخل‌ها">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'prescription'}
            onClick={() => setViewMode('prescription')}
            className={`min-h-[36px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === 'prescription' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {locale === 'en' ? 'Active Rx' : 'تداخل‌های نسخه فعال'} ({fmtDigits(findings.length)})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'library'}
            onClick={() => setViewMode('library')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === 'library' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{locale === 'en' ? 'Offline Rules' : 'بانک قواعد آفلاین'} ({fmtDigits(totalRuleCount)})</span>
          </button>
        </div>

        {viewMode === 'library' && (
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={ruleQuery}
              onChange={(e) => setRuleQuery(e.target.value)}
              placeholder="جستجوی دارو یا مکانیسم (مثلاً وارفارین، QT)"
              aria-label="جستجو در بانک قواعد تداخل دارویی"
              className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-9 pl-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="فیلتر شدت تداخل دارویی"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = severityFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => setSeverityFilter(opt.value)}
                className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-500 tabular-nums">
          {viewMode === 'prescription'
            ? locale === 'en'
              ? `Showing ${fmtDigits(filtered.length)} of ${fmtDigits(interactions.length)} pairwise`
              : `نمایش ${fmtDigits(filtered.length)} مورد از ${fmtDigits(interactions.length)} تداخل`
            : locale === 'en'
              ? `Showing ${fmtDigits(libraryRules.length)} of ${fmtDigits(totalRuleCount)} rules`
              : `نمایش ${fmtDigits(libraryRules.length)} قاعده از ${fmtDigits(totalRuleCount)}`}
        </span>
      </div>

      {viewMode === 'prescription' && (
        <div className="no-print mt-3 flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="فیلتر سطح اقدام تداخل‌های نسخه فعال"
            className="flex flex-wrap items-center gap-1.5"
          >
            {ACTION_FILTER_OPTIONS.map((opt) => {
              const active = actionFilter === opt.value;
              const severityFiltered = filterInteractionsBySeverity(interactions, severityFilter);
              const count = opt.value === 'all'
                ? severityFiltered.length
                : filterInteractionsByActionLevel(severityFiltered, opt.value).length;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActionFilter(opt.value)}
                  className={`min-h-[32px] whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors tabular-nums ${
                    active
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt.label} ({fmtDigits(count)})
                </button>
              );
            })}
          </div>
          <div role="group" aria-label="مرتب‌سازی هشدارهای تداخل" className="flex items-center gap-1.5 text-[11px]">
            <span className="text-slate-500">مرتب‌سازی:</span>
            <button
              type="button"
              aria-pressed={sortMode === 'severity'}
              onClick={() => setSortMode('severity')}
              className={`min-h-[32px] rounded-lg border px-2.5 py-1 font-semibold ${sortMode === 'severity' ? 'border-slate-700 bg-slate-700 text-white' : 'border-slate-200 bg-white text-slate-700'}`}
            >
              شدت تداخل
            </button>
            <button
              type="button"
              aria-pressed={sortMode === 'action'}
              onClick={() => setSortMode('action')}
              className={`min-h-[32px] rounded-lg border px-2.5 py-1 font-semibold ${sortMode === 'action' ? 'border-slate-700 bg-slate-700 text-white' : 'border-slate-200 bg-white text-slate-700'}`}
            >
              فوریت اقدام
            </button>
          </div>
        </div>
      )}

      {viewMode === 'library' && (
        <div
          role="group"
          aria-label="فیلتر سطح اقدام بالینی"
          className="no-print mt-3 flex flex-wrap items-center gap-1.5"
        >
          {ACTION_FILTER_OPTIONS.map((opt) => {
            const active = actionFilter === opt.value;
            const count = opt.value === 'all' ? totalRuleCount : actionCounts[opt.value];
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => setActionFilter(opt.value)}
                className={`min-h-[32px] whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors tabular-nums ${
                  active
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {opt.label} ({fmtDigits(count)})
              </button>
            );
          })}
        </div>
      )}

      {viewMode === 'library' && (
        <p role="note" className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-6 text-slate-700">
          {locale === 'en'
            ? `${fmtDigits(citationCoverage.rulesWithSourceRef)} of ${fmtDigits(citationCoverage.totalRules)} rules have a recorded source citation. Recorded citations may be historical and should be checked against current references.`
            : `برای ${fmtDigits(citationCoverage.totalRules)} قاعده، ${fmtDigits(citationCoverage.rulesWithSourceRef)} ارجاع منبع ثبت شده است. ارجاع‌های موجود ممکن است تاریخی باشند و باید با منابع روز بررسی شوند.`}
        </p>
      )}

      {/* Results */}
      {viewMode === 'library' ? (
        <div className="mt-6 space-y-3" data-testid="interaction-library-list">
          {libraryRules.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-8 text-center text-sm text-slate-600">
              قاعده‌ای مطابق جستجوی شما در بانک آفلاین یافت نشد.
            </p>
          ) : (
            libraryRules.map((rule) => {
              const isMajor = rule.severity === 'major';
              const isModerate = rule.severity === 'moderate';
              const labelA = rule.groupA.filter((t) => /[\u0600-\u06ff]/.test(t)).slice(0, 5).join('، ') || rule.groupA.slice(0, 4).join(', ');
              const labelB = rule.groupB.filter((t) => /[\u0600-\u06ff]/.test(t)).slice(0, 5).join('، ') || rule.groupB.slice(0, 4).join(', ');
              return (
                <article
                  key={rule.id}
                  className={`rounded-xl border p-4 ${
                    isMajor ? 'border-red-200 bg-red-50/50' : isModerate ? 'border-amber-200 bg-amber-50/50' : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/5 pb-2.5">
                    <h2 className="text-sm font-bold text-slate-900">
                      {labelA} <span className="mx-1 text-slate-400">+</span> {labelB}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2">
                      {rule.sourceRef && (
                        <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          {locale === 'en'
                            ? `Source: ${rule.sourceRef} (verify current ref)`
                            : `مرجع: ${rule.sourceRef} (تاریخی — تطبیق با مرجع روز)`}
                        </span>
                      )}
                      {!rule.sourceRef && (
                        <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                          {locale === 'en' ? 'No source citation recorded' : 'ارجاع منبع ثبت نشده'}
                        </span>
                      )}
                      {rule.actionLevel && (
                        <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${getActionBadgeClass(rule.actionLevel)}`}>
                          {getActionLevelLabelFa(rule.actionLevel)}
                        </span>
                      )}
                      <span className={`text-xs font-bold ${isMajor ? 'text-red-800' : isModerate ? 'text-amber-800' : 'text-slate-700'}`}>
                        {isMajor ? 'شدید (Major)' : isModerate ? 'متوسط (Moderate)' : 'خفیف (Minor)'}
                      </span>
                    </div>
                  </div>
                  <dl className="mt-3 grid grid-cols-1 gap-3 text-xs leading-6 md:grid-cols-3">
                    <div>
                      <dt className="font-semibold text-slate-500">مکانیسم</dt>
                      <dd className="mt-0.5 text-slate-800">{rule.mechanism}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-500">اثر بالینی</dt>
                      <dd className="mt-0.5 text-slate-800">{rule.clinicalEffect}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-500">مدیریت داروساز</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">{rule.management}</dd>
                    </div>
                  </dl>
                </article>
              );
            })
          )}
        </div>
      ) : medications.length < 2 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            برای بررسی تداخل حداقل ۲ قلم دارو نیاز است
          </p>
          <p className="mt-1 text-xs leading-6 text-slate-500">
            به بخش «اسکنر سریع» بروید و فیش نسخه را اسکن کنید یا داروی دوم را به نسخه فعال اضافه نمایید.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {(multiDrugAlerts.length > 0 || duplicateAlerts.length > 0) && (
            <div className="space-y-3" data-testid="overlap-syndrome-alerts">
              <h2 className="text-sm font-extrabold text-red-900">
                {locale === 'en'
                  ? 'Duplicate Therapy & Multi-Drug Syndrome Alerts'
                  : 'هشدارهای تکرار درمانی و تداخل‌های چنددارویی'}
              </h2>
              {multiDrugAlerts.map((alert) => (
                <article
                  key={alert.id}
                  className="rounded-xl border border-red-300 bg-red-50/80 p-4 text-xs leading-6 text-red-950"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-red-900">
                      <AlertOctagon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{locale === 'en' ? alert.titleEn : alert.titleFa}</span>
                    </h3>
                    <span className="rounded-md border border-red-700 bg-red-700 px-2 py-0.5 text-[11px] font-bold text-white">
                      {locale === 'en' ? 'Multi-drug' : 'هشدار چنددارویی'}
                    </span>
                  </div>
                  <p className="mt-1.5 font-semibold text-red-900">
                    {alert.involvedMedications.join(' + ')}
                  </p>
                  <p className="mt-1 text-red-950">{alert.clinicalEffectFa}</p>
                  <p className="mt-1 font-medium text-slate-900">{alert.managementFa}</p>
                </article>
              ))}
              {duplicateAlerts.map((dup) => (
                <article
                  key={dup.id}
                  className={`rounded-xl border p-4 text-xs leading-6 ${
                    dup.severity === 'major'
                      ? 'border-red-200 bg-red-50/65 text-red-950'
                      : 'border-amber-200 bg-amber-50/65 text-amber-950'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-1.5 text-sm font-bold">
                      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{locale === 'en' ? dup.classLabelEn : dup.classLabelFa}</span>
                    </h3>
                    <span className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-bold text-slate-800">
                      {locale === 'en' ? 'Duplicate Class' : 'تکرار هم‌خانواده'}
                    </span>
                  </div>
                  <p className="mt-1.5 font-semibold">{dup.medications.join(' · ')}</p>
                  <p className="mt-1">{dup.riskFa}</p>
                  <p className="mt-1 font-medium text-slate-900">{dup.managementFa}</p>
                </article>
              ))}
            </div>
          )}

          {filtered.length === 0 && (totalOverlapAlerts === 0 || severityFilter !== 'all') ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
              <AlertTriangle className="h-9 w-9 text-slate-600" aria-hidden="true" />
              <p className="mt-3 text-sm font-bold text-slate-900">
                {severityFilter === 'all' && actionFilter === 'all'
                  ? 'در غربالگری محدود، تداخل بین دو دارو گزارش نشد. ایمنی نسخه تأیید نشده است.'
                  : 'تداخل زوجی مطابق فیلترهای انتخابی پیدا نشد'}
              </p>
              <p className="mt-1 text-xs text-slate-700">
                نتیجهٔ خالی به معنی عدم وجود تداخل نیست؛ بازبینی بالینی داروساز و مرجع جامع ضروری است. تحلیل هوش مصنوعی نیز جایگزین آن نیست.
              </p>
            </div>
          ) : null}
          {filtered.length > 0 && (
          <div className="space-y-4" data-testid="interaction-list">
          {filtered.map((item) => {
            const isMajor = item.severity === 'major';
            const isModerate = item.severity === 'moderate';

            return (
              <article
                key={item.id}
                className={`rounded-xl border p-5 ${
                  isMajor
                    ? 'border-red-200 bg-red-50/60'
                    : isModerate
                      ? 'border-amber-200 bg-amber-50/60'
                      : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/5 pb-3">
                  <h2 className="text-base font-bold text-slate-900">
                    {item.drugA}
                    <span className="mx-2 text-slate-400">+</span>
                    {item.drugB}
                  </h2>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.sourceRef && (
                      <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {locale === 'en'
                          ? `Source: ${item.sourceRef} (verify current ref)`
                          : `مرجع: ${item.sourceRef} (تاریخی — تطبیق با مرجع روز)`}
                      </span>
                    )}
                    {item.actionLevel && (
                      <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${getActionBadgeClass(item.actionLevel)}`}>
                        {getActionLevelLabelFa(item.actionLevel)}
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                        isMajor
                          ? 'text-red-800'
                          : isModerate
                            ? 'text-amber-800'
                            : 'text-slate-700'
                      }`}
                    >
                      {isMajor ? (
                        <AlertOctagon className="h-4 w-4" aria-hidden="true" />
                      ) : isModerate ? (
                        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Info className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {isMajor
                          ? 'تداخل شدید — نیازمند مداخله'
                          : isModerate
                            ? 'تداخل متوسط — نیازمند پایش'
                            : 'تداخل خفیف — اطلاع‌رسانی'}
                      </span>
                    </span>
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">مکانیسم تداخل</dt>
                    <dd className="mt-1 text-sm leading-6 text-slate-800">{item.mechanism}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">اثر بالینی محتمل</dt>
                    <dd className="mt-1 text-sm leading-6 text-slate-800">{item.clinicalEffect}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">راهکار و اقدام داروساز</dt>
                    <dd className="mt-1 text-sm font-medium leading-6 text-slate-900">
                      {item.management}
                    </dd>
                  </div>
                </dl>
                {(item.sources?.length || item.source) && (
                  <div className="mt-3 flex flex-wrap gap-2" aria-label="منبع تحلیل تداخل">
                    {(item.sources ?? [item.source!]).map((source) => (
                      <span key={source} className="rounded-full border border-slate-200 bg-white/70 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                        {source === 'clinical-rule' ? 'ارزیابی قواعد محلی' : 'ارزیابی هوش مصنوعی'}
                      </span>
                    ))}
                  </div>
                )}
                {item.ruleEvidence && item.ruleEvidence.length > 0 && (
                  <details className="mt-4 rounded-lg border border-slate-200 bg-white/75 px-3 py-2.5">
                    <summary className="cursor-pointer text-xs font-semibold text-slate-700">
                      شواهد قواعد محلی ({fmtDigits(item.ruleEvidence.length)})
                    </summary>
                    <ol className="mt-3 space-y-3 border-r-2 border-teal-100 pr-3">
                      {item.ruleEvidence.map((evidence) => (
                        <li key={evidence.ruleId ?? evidence.id} className="space-y-1 text-xs leading-6">
                          <p className="font-semibold text-slate-800">
                            {evidence.ruleId ?? evidence.id}
                            {evidence.sourceRef
                              ? <span className="mr-2 font-normal text-slate-500">· مرجع: {evidence.sourceRef}</span>
                              : <span className="mr-2 font-medium text-amber-800">· ارجاع منبع ثبت نشده</span>}
                          </p>
                          <p className="text-slate-700">{evidence.mechanism}</p>
                          <p className="text-slate-700">{evidence.clinicalEffect}</p>
                          <p className="text-slate-800">{evidence.management}</p>
                        </li>
                      ))}
                    </ol>
                  </details>
                )}
              </article>
            );
          })}
          </div>
          )}
        </div>
      )}
    </section>
  );
}
