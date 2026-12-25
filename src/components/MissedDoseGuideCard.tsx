import { useEffect, useMemo, useState } from 'react';
import { AlertOctagon, AlertTriangle, Clock, Info } from 'lucide-react';
import type { MedicationItem } from '../types/pharmacy';
import {
  buildMissedDoseGuide,
  DOSING_FREQUENCY_OPTIONS,
  evaluateMissedDoseScenario,
  type DosingFrequencyKey,
  type MissedDoseScenario,
} from '../utils/missedDoseGuide';

interface MissedDoseGuideCardProps {
  medication: MedicationItem;
  activeSchedule?: string;
}

const SCENARIO_OPTIONS: readonly { key: MissedDoseScenario; labelFa: string }[] = [
  { key: 'early', labelFa: 'فاصله کافی تا نوبت بعد' },
  { key: 'near_next', labelFa: 'نزدیک به نوبت بعدی' },
  { key: 'multiple_missed', labelFa: 'فراموشی چند نوبت' },
];

export function MissedDoseGuideCard({ medication, activeSchedule }: MissedDoseGuideCardProps) {
  const guide = useMemo(
    () => buildMissedDoseGuide(medication, activeSchedule),
    [medication, activeSchedule]
  );

  const [frequency, setFrequency] = useState<DosingFrequencyKey>(guide.detectedFrequency);
  const [scenario, setScenario] = useState<MissedDoseScenario>('early');

  useEffect(() => {
    setFrequency(guide.detectedFrequency);
    setScenario('early');
  }, [medication.id, guide.detectedFrequency]);

  const verdict = useMemo(
    () => evaluateMissedDoseScenario(guide, frequency, scenario),
    [guide, frequency, scenario]
  );

  const isHighAlert = guide.riskTier === 'high_alert';
  const isStrict = guide.riskTier === 'strict_interval';

  return (
    <div
      data-testid="missed-dose-guide"
      className="mt-4 rounded-xl border border-slate-200/90 bg-white p-4 print:break-inside-avoid"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-teal-700" aria-hidden="true" />
          <h4 className="text-sm font-bold text-slate-900">
            راهنمای بالینی مدیریت دوز فراموش‌شده
          </h4>
        </div>

        <span
          className={`inline-flex items-center gap-1 text-xs font-bold ${
            isHighAlert
              ? 'text-red-800'
              : isStrict
                ? 'text-amber-800'
                : 'text-slate-600'
          }`}
        >
          {isHighAlert ? (
            <AlertOctagon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : isStrict ? (
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{guide.riskLabelFa}</span>
        </span>
      </div>

      {/* Interactive planning controls (hidden in print) */}
      <div className="no-print mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div>
          <p className="text-[11px] font-semibold text-slate-600">
            الگوی فاصله مصرف (خودکار از برنامه ثبت‌شده):
          </p>
          <div
            role="group"
            aria-label="الگوی فاصله مصرف دارو"
            className="mt-1.5 flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1"
          >
            {DOSING_FREQUENCY_OPTIONS.map((opt) => {
              const active = frequency === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFrequency(opt.key)}
                  className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.labelFa}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold text-slate-600">
            وضعیت یادآوری بیمار:
          </p>
          <div
            role="group"
            aria-label="وضعیت زمان یادآوری دوز فراموش‌شده"
            className="mt-1.5 flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1"
          >
            {SCENARIO_OPTIONS.map((opt) => {
              const active = scenario === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setScenario(opt.key)}
                  className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.labelFa}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active scenario verdict */}
      <div
        role="note"
        className={`mt-3 rounded-lg border px-3.5 py-2.5 text-xs leading-6 ${
          verdict.tone === 'urgent'
            ? 'border-red-200 bg-red-50/70 text-red-950'
            : verdict.tone === 'skip'
              ? 'border-amber-200 bg-amber-50/70 text-amber-950'
              : verdict.tone === 'action'
                ? 'border-teal-200 bg-teal-50/60 text-teal-950'
                : 'border-slate-200 bg-slate-50 text-slate-800'
        }`}
      >
        <p className="font-bold">{verdict.headline}</p>
        <p className="mt-0.5">{verdict.detail}</p>
      </div>

      {/* Structured 3-column guidance summary */}
      <dl className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3">
          <dt className="text-[11px] font-bold text-teal-900">چه زمانی مصرف شود؟</dt>
          <dd className="mt-1 text-xs leading-6 text-slate-800">{guide.takeNowRule}</dd>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3">
          <dt className="text-[11px] font-bold text-amber-900">چه زمانی حذف شود؟</dt>
          <dd className="mt-1 text-xs leading-6 text-slate-800">{guide.skipRule}</dd>
        </div>
        <div className="rounded-lg border border-red-200/80 bg-red-50/40 p-3">
          <dt className="text-[11px] font-bold text-red-900">هشدار ایمنی قطعی</dt>
          <dd className="mt-1 text-xs leading-6 text-red-950">{guide.neverDoubleRule}</dd>
        </div>
      </dl>

      <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5 text-xs leading-6 text-slate-700">
        <p>
          <strong className="text-slate-900">زمان تماس با پزشک یا داروساز: </strong>
          {guide.escalationRule}
        </p>
        {guide.specialNote && (
          <p className="font-medium text-amber-950">
            <strong>نکته ویژه: </strong>
            {guide.specialNote}
          </p>
        )}
        <p className="text-[11px] text-slate-500">
          {guide.isCurated
            ? 'بر پایه راهنمای اختصاصی این دارو در فرمولا — نیازمند تطبیق نهایی داروساز با بروشور و وضعیت بالینی بیمار.'
            : 'بر پایه الگوی استاندارد فاصله مصرف — پیش از ارائه توصیه اختصاصی، بروشور رسمی دارو بررسی شود.'}
        </p>
      </div>
    </div>
  );
}
