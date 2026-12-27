import { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Baby,
  Calculator,
  Check,
  Copy,
  Info,
  RotateCcw,
} from 'lucide-react';
import type { MedicationItem } from '../types/pharmacy';
import {
  buildPediatricSummaryText,
  calculatePediatricDose,
  findPediatricDrugRule,
  formatDoseNumber,
  type AgeUnit,
} from '../utils/pediatricDosing';

interface PediatricDosingCalculatorProps {
  medication: MedicationItem;
}

function formatRange(min: number, max: number): string {
  return min === max
    ? formatDoseNumber(min)
    : `${formatDoseNumber(min)} تا ${formatDoseNumber(max)}`;
}

export function PediatricDosingCalculator({
  medication,
}: PediatricDosingCalculatorProps) {
  const rule = useMemo(
    () => findPediatricDrugRule(medication.genericName),
    [medication.genericName]
  );

  const [weightInput, setWeightInput] = useState('');
  const [ageInput, setAgeInput] = useState('');
  const [ageUnit, setAgeUnit] = useState<AgeUnit>('years');
  const [indicationId, setIndicationId] = useState<string>('');
  const [formulationId, setFormulationId] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (rule?.status === 'supported') {
      setIndicationId(rule.indications[0]?.id ?? '');
      setFormulationId(rule.formulations[0]?.id ?? '');
    } else {
      setIndicationId('');
      setFormulationId('');
    }
    setCopied(false);
  }, [medication.id, rule]);

  const hasAnyPatientInput =
    weightInput.trim().length > 0 || ageInput.trim().length > 0;

  const calculation = useMemo(
    () =>
      calculatePediatricDose({
        genericName: medication.genericName,
        weightInput,
        ageInput,
        ageUnit,
        indicationId,
        formulationId,
      }),
    [medication.genericName, weightInput, ageInput, ageUnit, indicationId, formulationId]
  );

  const handleCopySummary = async () => {
    const text = buildPediatricSummaryText(calculation);
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleReset = () => {
    setWeightInput('');
    setAgeInput('');
    setAgeUnit('years');
    setCopied(false);
  };

  return (
    <section
      aria-labelledby="heading-pediatric-calculator"
      data-testid="pediatric-dosing-calculator"
      className="no-print mt-5 rounded-xl border border-slate-200/90 bg-slate-50/60 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-teal-700/20 bg-teal-50 text-teal-800">
            <Baby className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h4
              id="heading-pediatric-calculator"
              className="text-sm font-bold text-slate-900"
            >
              محاسبه‌گر تخصصی دوز اطفال (بر اساس وزن و سن)
            </h4>
            <p className="mt-0.5 text-xs leading-5 text-slate-500">
              محاسبه قطعی بر پایه فرمول‌های استاندارد و بدون اتکا به هوش مصنوعی؛ تأیید نهایی داروساز الزامی است.
            </p>
          </div>
        </div>

        {rule?.status === 'supported' && hasAnyPatientInput && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>پاک کردن ورودی‌ها</span>
          </button>
        )}
      </div>

      {/* Contraindicated Pediatric Drug */}
      {rule?.status === 'contraindicated' && (
        <div
          role="alert"
          data-testid="pediatric-contraindicated"
          className="mt-4 rounded-xl border border-red-200 bg-red-50/90 p-4 text-xs leading-6 text-red-950"
        >
          <div className="flex items-start gap-2">
            <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <div>
              <p className="font-bold text-red-900">{rule.headlineFa}</p>
              <p className="mt-1">{rule.reasonFa}</p>
              <p className="mt-1.5 text-red-900/90">
                <strong>استثنا / جایگزین: </strong>
                {rule.exceptionsFa}
              </p>
              <p className="mt-2 border-t border-red-200/70 pt-1.5 text-[11px] text-red-800">
                مرجع: {rule.referenceLabelFa}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Drug without a curated pediatric rule (REQUIRE_REVIEW) */}
      {!rule && (
        <div
          role="note"
          data-testid="pediatric-require-review"
          className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs leading-6 text-amber-950"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-bold">
                فرمول وزنی اطفال برای «{medication.persianName}» ثبت نشده است (REQUIRE_REVIEW)
              </p>
              <p className="mt-1">
                برای جلوگیری از خطای دوزینگ، این ابزار دوزی برای داروهای بدون قاعده استاندارد محاسبه نمی‌کند. لطفاً به مرجع رسمی (مانند Lexicomp، Harriet Lane یا BNFc) و نظر پزشک متخصص مراجعه نمایید.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Supported Drug Interactive Calculator */}
      {rule?.status === 'supported' && (
        <div className="mt-4 space-y-4">
          {rule.componentNoteFa && (
            <div className="flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50/70 px-3 py-2 text-xs font-medium text-teal-950">
              <Info className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
              <span>{rule.componentNoteFa}</span>
            </div>
          )}

          {/* Patient Inputs */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`ped-weight-${medication.id}`}
                className="block text-xs font-bold text-slate-700"
              >
                وزن کودک (کیلوگرم)
              </label>
              <input
                id={`ped-weight-${medication.id}`}
                type="text"
                inputMode="decimal"
                value={weightInput}
                onChange={(e) => {
                  setWeightInput(e.target.value);
                  setCopied(false);
                }}
                placeholder="مثلاً: ۱۲.۵"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

            <div>
              <label
                htmlFor={`ped-age-${medication.id}`}
                className="block text-xs font-bold text-slate-700"
              >
                سن کودک
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id={`ped-age-${medication.id}`}
                  type="text"
                  inputMode="decimal"
                  value={ageInput}
                  onChange={(e) => {
                    setAgeInput(e.target.value);
                    setCopied(false);
                  }}
                  placeholder={ageUnit === 'years' ? 'مثلاً: ۳' : 'مثلاً: ۸'}
                  className="min-h-[42px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
                <div
                  role="group"
                  aria-label="واحد سن کودک"
                  className="inline-flex shrink-0 rounded-lg border border-slate-300 bg-slate-100 p-0.5"
                >
                  <button
                    type="button"
                    aria-pressed={ageUnit === 'months'}
                    onClick={() => setAgeUnit('months')}
                    className={`min-h-[36px] rounded-md px-2.5 text-xs font-semibold transition-colors ${
                      ageUnit === 'months'
                        ? 'bg-white text-teal-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    ماه
                  </button>
                  <button
                    type="button"
                    aria-pressed={ageUnit === 'years'}
                    onClick={() => setAgeUnit('years')}
                    className={`min-h-[36px] rounded-md px-2.5 text-xs font-semibold transition-colors ${
                      ageUnit === 'years'
                        ? 'bg-white text-teal-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    سال
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Indication & Formulation Selectors */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {rule.indications.length > 1 && (
              <div>
                <label
                  htmlFor={`ped-indication-${medication.id}`}
                  className="block text-xs font-bold text-slate-700"
                >
                  اندیکاسیون درمانی
                </label>
                <select
                  id={`ped-indication-${medication.id}`}
                  value={indicationId}
                  onChange={(e) => {
                    setIndicationId(e.target.value);
                    setCopied(false);
                  }}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                >
                  {rule.indications.map((ind) => (
                    <option key={ind.id} value={ind.id}>
                      {ind.labelFa}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className={rule.indications.length > 1 ? '' : 'sm:col-span-2'}>
              <label
                htmlFor={`ped-formulation-${medication.id}`}
                className="block text-xs font-bold text-slate-700"
              >
                فرآورده و غلظت موجود جهت تبدیل حجم (سی‌سی)
              </label>
              <select
                id={`ped-formulation-${medication.id}`}
                value={formulationId}
                onChange={(e) => {
                  setFormulationId(e.target.value);
                  setCopied(false);
                }}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              >
                {rule.formulations.map((form) => (
                  <option key={form.id} value={form.id}>
                    {form.labelFa}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Empty state guidance */}
          {!hasAnyPatientInput && (
            <div className="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white/80 px-3.5 py-3 text-xs text-slate-600">
              <Calculator className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span>
                وزن (کیلوگرم) و سن کودک را وارد کنید تا محدوده دوز میلی‌گرم و حجم معادل (سی‌سی) محاسبه شود.
              </span>
            </div>
          )}

          {/* Validation errors after user starts typing */}
          {hasAnyPatientInput && calculation.status === 'invalid-input' && (
            <div
              role="alert"
              className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950"
            >
              <ul className="list-disc space-y-1 pr-4">
                {calculation.inputErrorsFa.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Age-gated / Neonatal REQUIRE_REVIEW */}
          {hasAnyPatientInput && calculation.status === 'require-review' && (
            <div
              role="alert"
              data-testid="pediatric-age-gate"
              className="rounded-xl border border-red-200 bg-red-50/80 p-4 text-xs leading-6 text-red-950"
            >
              <div className="flex items-start gap-2">
                <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                <div className="space-y-1.5">
                  <p className="font-bold text-red-900">{calculation.headlineFa}</p>
                  <ul className="list-disc space-y-1 pr-4">
                    {calculation.warningsFa.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Calculated Output */}
          {calculation.status === 'calculated' &&
            calculation.singleDose &&
            calculation.dailyDose && (
              <div
                data-testid="pediatric-result"
                className="rounded-xl border border-teal-200 bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-xs font-bold text-teal-900">
                      {calculation.headlineFa}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {calculation.selectedIndication?.labelFa}
                      {calculation.ageBand ? ` · رده سنی: ${calculation.ageBand.labelFa} (${calculation.ageBand.rangeFa})` : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                    )}
                    <span>{copied ? 'خلاصه کپی شد' : 'کپی خلاصه محاسبه'}</span>
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-teal-200/80 bg-teal-50/60 p-3">
                    <p className="text-[11px] font-semibold text-teal-800">
                      دوز پیشنهادی در هر نوبت
                    </p>
                    <p className="mt-1 text-base font-extrabold text-teal-950 tabular-nums">
                      {formatRange(calculation.singleDose.minMg, calculation.singleDose.maxMg)}{' '}
                      <span className="text-xs font-semibold">میلی‌گرم</span>
                    </p>
                    {calculation.singleDose.minVolumeOrUnits !== undefined &&
                      calculation.singleDose.maxVolumeOrUnits !== undefined &&
                      calculation.singleDose.unitLabelFa && (
                        <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                          معادل{' '}
                          {formatRange(
                            calculation.singleDose.minVolumeOrUnits,
                            calculation.singleDose.maxVolumeOrUnits
                          )}{' '}
                          {calculation.singleDose.unitLabelFa}
                        </p>
                      )}
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3">
                    <p className="text-[11px] font-semibold text-slate-600">
                      محدوده / سقف دوز روزانه
                    </p>
                    <p className="mt-1 text-base font-extrabold text-slate-900 tabular-nums">
                      {formatRange(calculation.dailyDose.minMg, calculation.dailyDose.maxMg)}{' '}
                      <span className="text-xs font-semibold">میلی‌گرم/روز</span>
                    </p>
                    {calculation.intervalLabelFa && (
                      <p className="mt-1 text-xs font-medium text-slate-700">
                        {calculation.intervalLabelFa}
                      </p>
                    )}
                  </div>
                </div>

                {(calculation.singleDose.cappedBySingleMax ||
                  calculation.dailyDose.cappedByDailyMax) && (
                  <p className="mt-2.5 text-xs font-semibold text-amber-800">
                    سقف حداکثر دوز مجاز / بزرگسال اعمال شده است.
                  </p>
                )}

                {calculation.warningsFa.length > 0 && (
                  <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs leading-6 text-amber-950">
                    <p className="font-bold">هشدارها و کنترل‌های ایمنی</p>
                    <ul className="mt-1 list-disc space-y-1 pr-4">
                      {calculation.warningsFa.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {calculation.notesFa.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1 pr-4 text-xs leading-6 text-slate-700">
                    {calculation.notesFa.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                )}

                <p className="mt-3 border-t border-slate-100 pt-2 text-[11px] leading-5 text-slate-500">
                  مبنای محاسبه: {calculation.referenceLabelFa}. این عدد جایگزین بررسی نسخه، وزن دقیق بیمار، عملکرد کلیه/کبد و قضاوت حرفه‌ای داروساز نیست.
                </p>
              </div>
            )}
        </div>
      )}
    </section>
  );
}
