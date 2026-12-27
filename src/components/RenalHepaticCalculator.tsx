import { useMemo, useState } from 'react';
import { Activity, AlertOctagon, AlertTriangle, Info, RotateCcw } from 'lucide-react';
import type { MedicationItem } from '../types/pharmacy';
import {
  calculateCrCl,
  CHILD_PUGH_OPTIONS,
  getOrganAdjustmentGuidance,
  type AdjustmentStatus,
  type BiologicalSex,
  type ChildPughClass,
} from '../utils/renalHepaticDosing';
import { formatDoseNumber } from '../utils/pediatricDosing';
import { useLanguage } from '../i18n/LanguageContext';

interface RenalHepaticCalculatorProps {
  medication: MedicationItem;
}

function statusToneClasses(status: AdjustmentStatus): string {
  switch (status) {
    case 'avoid':
      return 'border-red-200 bg-red-50/70 text-red-950';
    case 'adjust':
      return 'border-amber-200 bg-amber-50/70 text-amber-950';
    case 'caution':
      return 'border-amber-200/70 bg-amber-50/40 text-slate-900';
    case 'standard':
      return 'border-teal-200 bg-teal-50/60 text-teal-950';
    default:
      return 'border-slate-200 bg-slate-50/80 text-slate-800';
  }
}

function StatusIcon({ status }: { status: AdjustmentStatus }) {
  if (status === 'avoid') return <AlertOctagon className="h-3.5 w-3.5 shrink-0 text-red-800" aria-hidden="true" />;
  if (status === 'adjust' || status === 'caution') {
    return <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-800" aria-hidden="true" />;
  }
  return <Info className="h-3.5 w-3.5 shrink-0 text-teal-800" aria-hidden="true" />;
}

export function RenalHepaticCalculator({ medication }: RenalHepaticCalculatorProps) {
  const { locale, t } = useLanguage();
  const [ageInput, setAgeInput] = useState('');
  const [weightInput, setWeightInput] = useState('');
  const [scrInput, setScrInput] = useState('');
  const [heightInput, setHeightInput] = useState('');
  const [sex, setSex] = useState<BiologicalSex>('male');
  const [childPugh, setChildPugh] = useState<ChildPughClass>('none');

  const crclResult = useMemo(
    () => calculateCrCl({ ageInput, weightInput, scrInput, heightInput, sex }),
    [ageInput, weightInput, scrInput, heightInput, sex]
  );

  const guidance = useMemo(
    () =>
      getOrganAdjustmentGuidance(
        medication,
        crclResult.status === 'ok' ? (crclResult.crcl ?? null) : null,
        childPugh
      ),
    [medication, crclResult, childPugh]
  );

  const handleReset = () => {
    setAgeInput('');
    setWeightInput('');
    setScrInput('');
    setHeightInput('');
    setSex('male');
    setChildPugh('none');
  };

  return (
    <section
      aria-labelledby="heading-renal-hepatic-calculator"
      data-testid="renal-hepatic-calculator"
      className="no-print mt-5 rounded-xl border border-slate-200/90 bg-slate-50/60 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-teal-700/20 bg-teal-50 text-teal-800">
            <Activity className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h4
              id="heading-renal-hepatic-calculator"
              className="text-sm font-bold text-slate-900"
            >
              {t.renal.title}
            </h4>
            <p className="mt-0.5 text-xs leading-5 text-slate-500">
              {t.renal.subtitle}
            </p>
          </div>
        </div>

        {(ageInput || weightInput || scrInput || heightInput || childPugh !== 'none') && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.renal.reset}</span>
          </button>
        )}
      </div>

      {/* Input grid */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="crcl-sex" className="block text-[11px] font-semibold text-slate-600">
            {t.renal.sex}
          </label>
          <div
            id="crcl-sex"
            role="group"
            aria-label={t.renal.sex}
            className="mt-1 flex min-h-[40px] items-center gap-1 rounded-lg bg-slate-200/70 p-1"
          >
            {(
              [
                { key: 'male', label: t.renal.male },
                { key: 'female', label: t.renal.female },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                aria-pressed={sex === opt.key}
                onClick={() => setSex(opt.key)}
                className={`h-8 flex-1 whitespace-nowrap rounded-md text-xs font-medium transition-colors ${
                  sex === opt.key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="crcl-age" className="block text-[11px] font-semibold text-slate-600">
            {t.renal.age}
          </label>
          <input
            id="crcl-age"
            type="text"
            inputMode="decimal"
            dir="ltr"
            value={ageInput}
            onChange={(e) => setAgeInput(e.target.value)}
            placeholder="65"
            className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
          />
        </div>

        <div>
          <label htmlFor="crcl-weight" className="block text-[11px] font-semibold text-slate-600">
            {t.renal.weight}
          </label>
          <input
            id="crcl-weight"
            type="text"
            inputMode="decimal"
            dir="ltr"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            placeholder="72"
            className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
          />
        </div>

        <div>
          <label htmlFor="crcl-scr" className="block text-[11px] font-semibold text-slate-600">
            {t.renal.scr}
          </label>
          <input
            id="crcl-scr"
            type="text"
            inputMode="decimal"
            dir="ltr"
            value={scrInput}
            onChange={(e) => setScrInput(e.target.value)}
            placeholder="1.4"
            className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
          />
        </div>

        <div>
          <label htmlFor="crcl-height" className="block text-[11px] font-semibold text-slate-600">
            {t.renal.height}
          </label>
          <input
            id="crcl-height"
            type="text"
            inputMode="decimal"
            dir="ltr"
            value={heightInput}
            onChange={(e) => setHeightInput(e.target.value)}
            placeholder="170"
            className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
          />
        </div>
      </div>

      {/* CrCl error or result */}
      {crclResult.status === 'invalid' && (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-medium text-red-900"
        >
          {crclResult.error}
        </p>
      )}

      {crclResult.status === 'ok' && crclResult.crcl !== undefined && crclResult.stage && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold text-slate-500">{t.renal.crclLabel}</p>
              <p className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-2xl font-extrabold text-teal-900">
                  {formatDoseNumber(crclResult.crcl)}
                </span>
                <span className="text-xs font-semibold text-slate-500">mL/min</span>
              </p>
            </div>
            <div className="text-start sm:text-end">
              <p className="text-xs font-bold text-slate-900">{t.renal.stages[crclResult.stage]}</p>
              <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                {t.renal.weightBasisLabel}{' '}
                {locale === 'en' ? crclResult.weightBasis : crclResult.weightBasisLabelFa} ({formatDoseNumber(crclResult.weightUsedKg ?? 0)} kg)
                {crclResult.weightBasis !== 'actual' && crclResult.actualCrCl !== undefined
                  ? ` · ${t.renal.actualCrClPrefix} ${formatDoseNumber(crclResult.actualCrCl)} mL/min`
                  : ''}
              </p>
            </div>
          </div>

          {crclResult.warnings.length > 0 && (
            <ul className="mt-3 space-y-1 border-t border-slate-100 pt-2.5 text-[11px] leading-5 text-amber-950">
              {crclResult.warnings.map((w, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Renal & Hepatic Guidance side-by-side */}
      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className={`rounded-xl border p-3.5 ${statusToneClasses(guidance.renal.status)}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate-900">{t.renal.renalHeading}</p>
            <span className="inline-flex items-center gap-1 text-xs font-bold">
              <StatusIcon status={guidance.renal.status} />
              <span>{t.renal.statuses[guidance.renal.status]}</span>
            </span>
          </div>
          <p className="mt-2 text-xs leading-6">{guidance.renal.guidance}</p>
        </div>

        <div className={`rounded-xl border p-3.5 ${statusToneClasses(guidance.hepatic.status)}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate-900">{t.renal.hepaticHeading}</p>
            <span className="inline-flex items-center gap-1 text-xs font-bold">
              <StatusIcon status={guidance.hepatic.status} />
              <span>{t.renal.statuses[guidance.hepatic.status]}</span>
            </span>
          </div>
          <div
            role="group"
            aria-label={t.renal.hepaticHeading}
            className="mt-2 flex flex-wrap gap-1 rounded-lg bg-white/80 p-1"
          >
            {CHILD_PUGH_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                aria-pressed={childPugh === opt.key}
                onClick={() => setChildPugh(opt.key)}
                className={`min-h-[30px] shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  childPugh === opt.key
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {t.renal.childPugh[opt.key]}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-6">{guidance.hepatic.guidance}</p>
        </div>
      </div>

      <p className="mt-3 border-t border-slate-200/70 pt-2.5 text-[11px] leading-5 text-slate-600">
        <strong className="text-slate-800">{t.renal.monographRefLabel} </strong>
        {guidance.monographNote}
      </p>
    </section>
  );
}
