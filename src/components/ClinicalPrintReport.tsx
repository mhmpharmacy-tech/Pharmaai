import { EVIDENCE_REFERENCES, getClinicalEvidenceForDrug } from '../data/clinicalEvidence';
import type {
  DrugInteraction,
  MedicationItem,
  PatientCondition,
  PrescriptionRiskSummary,
} from '../types/pharmacy';
import {
  formatPersianDigits,
  getInteractionsForMedication,
} from '../utils/pharmacyLogic';
import { evaluateDuplicateTherapies, evaluateMultiDrugAlerts } from '../utils/pharmacyLogic';
import { GI_REVIEW_FA, LEGACY_GI, evaluateDrugDiseaseInteractions } from '../utils/drugDiseaseInteractions';

export type PrintReportMode = 'full' | 'monograph';

interface ClinicalPrintReportProps {
  mode: PrintReportMode;
  medications: MedicationItem[];
  selectedMedication: MedicationItem | null;
  interactions: DrugInteraction[];
  patientConditions?: PatientCondition[];
  riskSummary: PrescriptionRiskSummary;
  clinicalSummary: string;
  printedAt?: Date;
}

const SOURCE_LABELS = {
  prescription: 'فیش نسخه',
  box: 'جلد دارو',
  manual: 'ثبت دستی',
} as const;

const SEVERITY_ORDER: Record<DrugInteraction['severity'], number> = {
  major: 0,
  moderate: 1,
  minor: 2,
};

const SEVERITY_LABELS: Record<DrugInteraction['severity'], string> = {
  major: 'شدید (Major) — نیازمند مداخله',
  moderate: 'متوسط (Moderate) — نیازمند پایش',
  minor: 'خفیف (Minor) — اطلاع‌رسانی',
};

export function sortInteractionsBySeverity(
  interactions: DrugInteraction[]
): DrugInteraction[] {
  return [...interactions].sort(
    (a, b) => (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9)
  );
}

function formatPersianTimestamp(date: Date): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return date.toLocaleString('fa-IR');
  }
}

export function ClinicalPrintReport({
  mode,
  medications,
  selectedMedication,
  interactions,
  patientConditions = [],
  riskSummary,
  clinicalSummary,
  printedAt,
}: ClinicalPrintReportProps) {
  const effectiveMode: PrintReportMode =
    mode === 'monograph' && selectedMedication ? 'monograph' : 'full';
  const targetMeds =
    effectiveMode === 'monograph' && selectedMedication
      ? [selectedMedication]
      : medications;

  if (targetMeds.length === 0) return null;

  const sortedInteractions = sortInteractionsBySeverity(
    effectiveMode === 'monograph' && selectedMedication
      ? getInteractionsForMedication(selectedMedication, interactions)
      : interactions
  );
  const diseaseInteractions = evaluateDrugDiseaseInteractions(targetMeds, patientConditions);
  const reportTime = formatPersianTimestamp(printedAt ?? new Date());
  const reportTitle =
    effectiveMode === 'monograph' && selectedMedication
      ? `مونوگراف بالینی دارو: ${selectedMedication.persianName}`
      : 'گزارش بالینی نسخه، تداخل‌ها و دستور مصرف';

  const overlaps = [...evaluateDuplicateTherapies(medications), ...evaluateMultiDrugAlerts(medications)]
    .filter(alert => effectiveMode === 'full' || alert.medicationIds.includes(targetMeds[0].id));
  const findings = [...sortedInteractions, ...diseaseInteractions, ...overlaps];
  const reportMajorCount = findings.filter((i) => i.severity === 'major').length;
  const reportModerateCount = findings.filter((i) => i.severity === 'moderate').length;
  const reportMinorCount = findings.filter((i) => i.severity === 'minor').length;

  return (
    <div
      dir="rtl"
      data-testid="clinical-print-report"
      data-print-mode={effectiveMode}
      className="print-only mx-auto w-full max-w-[210mm] bg-white text-slate-900"
    >
      {/* Official Header */}
      <header className="border-b-2 border-teal-800 pb-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-wide text-teal-800">
              دارویار · گزارش کمک‌تصمیم بالینی داروساز
            </p>
            <h1 className="mt-1 text-lg font-extrabold text-slate-900">
              {reportTitle}
            </h1>
            {effectiveMode === 'monograph' && selectedMedication && (
              <p className="mt-0.5 text-xs text-slate-600">
                <span className="font-latin font-semibold">{selectedMedication.genericName}</span>
                {' · '}
                <span className="font-clinical-mono font-semibold text-teal-800">
                  {selectedMedication.strength}
                </span>
                {' · '}
                <span>{selectedMedication.dosageForm}</span>
                {' · '}
                <span>{selectedMedication.therapeuticClass}</span>
              </p>
            )}
          </div>

          <div className="shrink-0 text-left text-[10px] leading-5 text-slate-600">
            <p className="font-semibold text-slate-800">تاریخ چاپ: {reportTime}</p>
            <p className="tabular-nums">
              {effectiveMode === 'full'
                ? `${formatPersianDigits(medications.length)} قلم دارو`
                : 'نسخه تک‌دارویی'}
              {' · '}
              {`${formatPersianDigits(findings.length)} تداخل ثبت‌شده`}
            </p>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-3 grid grid-cols-4 gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[10px]">
          <div>
            <span className="text-slate-500">تعداد اقلام: </span>
            <strong className="tabular-nums text-slate-900">
              {formatPersianDigits(targetMeds.length)}
            </strong>
          </div>
          <div>
            <span className="text-slate-500">تداخل شدید: </span>
            <strong className={`tabular-nums ${reportMajorCount > 0 ? 'text-red-800' : 'text-slate-900'}`}>
              {formatPersianDigits(reportMajorCount)}
            </strong>
          </div>
          <div>
            <span className="text-slate-500">تداخل متوسط: </span>
            <strong className={`tabular-nums ${reportModerateCount > 0 ? 'text-amber-800' : 'text-slate-900'}`}>
              {formatPersianDigits(reportModerateCount)}
            </strong>
          </div>
          <div>
            <span className="text-slate-500">تداخل خفیف: </span>
            <strong className="tabular-nums text-slate-900">
              {formatPersianDigits(reportMinorCount)}
            </strong>
          </div>
        </div>
      </header>

      {/* Clinical Boundary & Verification Disclaimer */}
      <div className="print-avoid-break mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[10px] leading-5 text-amber-950">
        <strong>یادآوری ایمنی و مسئولیت حرفه‌ای: </strong>
        این برگه ابزار کمک‌تصمیم بالینی است و جایگزین بررسی نهایی نسخه، قضاوت حرفه‌ای داروساز و مراجع رسمی دارویی نمی‌باشد.
        دوزها، موارد منع مصرف و اطلاعات درمانی پیش از تحویل دارو باید مستقلاً با برچسب معتبر و وضعیت بیمار تطبیق داده شوند.
        {effectiveMode === 'full' && riskSummary.overallLevel === 'unverified' && (
          <strong className="mr-1">
            نبود هشدار در غربالگری محدود به معنی تأیید ایمنی نسخه نیست.
          </strong>
        )}
      </div>

      {/* Full Prescription Medications & Dosing Schedule Table */}
      {effectiveMode === 'full' && (
        <section className="mt-4">
          <h2 className="border-b border-slate-300 pb-1 text-sm font-bold text-slate-900">
            ۱. فهرست داروهای نسخه فعال و دستور مصرف
          </h2>
          {clinicalSummary && (
            <p className="mt-1.5 text-[10px] leading-5 text-slate-700">
              <strong>خلاصه بررسی نسخه: </strong>
              {clinicalSummary}
            </p>
          )}
          <table className="mt-2 w-full border-collapse border border-slate-300 text-right text-[10px]">
            <thead className="bg-slate-100 text-slate-800">
              <tr>
                <th className="w-7 border border-slate-300 px-1.5 py-1.5 text-center">#</th>
                <th className="border border-slate-300 px-2 py-1.5">نام دارو (فارسی / ژنریک)</th>
                <th className="w-24 border border-slate-300 px-2 py-1.5">قدرت و شکل</th>
                <th className="w-16 border border-slate-300 px-1.5 py-1.5 text-center">منشأ</th>
                <th className="border border-slate-300 px-2 py-1.5">دستور مصرف / برنامه روزانه داروساز</th>
                <th className="w-28 border border-slate-300 px-2 py-1.5">وضعیت ایمنی</th>
              </tr>
            </thead>
            <tbody>
              {medications.map((med, index) => {
                const medInts = [...getInteractionsForMedication(med, interactions), ...evaluateDrugDiseaseInteractions([med], patientConditions), ...overlaps.filter(alert => alert.medicationIds.includes(med.id))];
                const hasMajor = medInts.some((i) => i.severity === 'major');
                const hasMod = medInts.some((i) => i.severity === 'moderate');
                return (
                  <tr key={med.id} className="align-top">
                    <td className="border border-slate-300 px-1.5 py-1.5 text-center tabular-nums">
                      {formatPersianDigits(index + 1)}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5">
                      <div className="font-bold text-slate-900">{med.persianName}</div>
                      <div className="font-latin text-[9px] text-slate-600">{med.genericName}</div>
                      {med.brandName && (
                        <div className="text-[9px] text-slate-500">برند: {med.brandName}</div>
                      )}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5">
                      <div className="font-clinical-mono font-semibold text-teal-900">
                        {med.strength}
                      </div>
                      <div className="text-[9px] text-slate-600">{med.dosageForm}</div>
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1.5 text-center text-[9px]">
                      {SOURCE_LABELS[med.sourceType]}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5 leading-5">
                      {med.customDosingSchedule ? (
                        <div className="font-bold text-teal-900">
                          برنامه داروساز: {med.customDosingSchedule}
                        </div>
                      ) : null}
                      {med.dosing.prescribedRegimen ? (
                        <div>دستور نسخه: {med.dosing.prescribedRegimen}</div>
                      ) : !med.customDosingSchedule ? (
                        <div className="text-slate-500">ثبت نشده — تأیید دستی داروساز لازم است</div>
                      ) : null}
                      {med.usage.withFood && (
                        <div className="mt-0.5 text-[9px] text-slate-600">
                          تغذیه: {med.usage.withFood}
                        </div>
                      )}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5 text-[9px] leading-4">
                      {med.safety.highAlert && (
                        <div className="font-bold text-red-800">داروی پرخطر (High-Alert)</div>
                      )}
                      {hasMajor && (
                        <div className="font-bold text-red-800">دارای تداخل شدید</div>
                      )}
                      {!hasMajor && hasMod && (
                        <div className="font-semibold text-amber-800">دارای تداخل متوسط</div>
                      )}
                      {!med.safety.highAlert && !hasMajor && !hasMod && (
                        <span className="text-slate-600">نیازمند بازبینی معمول</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      {/* Interactions Section */}
      <section className="mt-4">
        <h2 className="border-b border-slate-300 pb-1 text-sm font-bold text-slate-900">
          {effectiveMode === 'full'
            ? '۲. گزارش جامع تداخل‌های دارویی'
            : 'تداخل‌های این دارو در نسخه فعال'}
        </h2>
        {sortedInteractions.length === 0 ? (
          <div className="print-avoid-break mt-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-[10px] leading-5 text-slate-800">
            در غربالگری محدود فعلی تداخل بین دو دارو گزارش نشد. نتیجهٔ خالی به معنی عدم وجود تداخل یا تأیید ایمنی ترکیب نیست و بازبینی مرجع جامع ضروری است.
          </div>
        ) : (
          <div className="mt-2 space-y-2">
            {sortedInteractions.map((item) => {
              const isMajor = item.severity === 'major';
              const isModerate = item.severity === 'moderate';
              return (
                <article
                  key={item.id}
                  className={`print-avoid-break rounded-lg border px-3 py-2 text-[10px] leading-5 ${
                    isMajor
                      ? 'border-red-300 bg-red-50'
                      : isModerate
                        ? 'border-amber-300 bg-amber-50'
                        : 'border-slate-300 bg-slate-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-1">
                    <strong className="text-[11px] text-slate-900">
                      {item.drugA} + {item.drugB}
                    </strong>
                    <span
                      className={`font-bold ${
                        isMajor
                          ? 'text-red-800'
                          : isModerate
                            ? 'text-amber-900'
                            : 'text-slate-700'
                      }`}
                    >
                      {SEVERITY_LABELS[item.severity]}
                    </span>
                  </div>
                  <div className="mt-1 grid grid-cols-3 gap-3">
                    <div>
                      <strong className="text-slate-700">مکانیسم: </strong>
                      <span>{item.mechanism}</span>
                    </div>
                    <div>
                      <strong className="text-slate-700">اثر بالینی: </strong>
                      <span>{item.clinicalEffect}</span>
                    </div>
                    <div>
                      <strong className="text-slate-900">اقدام داروساز: </strong>
                      <span className="font-medium text-slate-900">{item.management}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {patientConditions.length > 0 && (
        <section className="mt-4" data-testid="print-drug-disease-interactions">
          <h2 className="border-b border-slate-300 pb-1 text-sm font-bold text-slate-900">
            تداخل دارو با بیماری‌های ثبت‌شده
          </h2>
          <p className="mt-1 text-[10px] leading-5 text-slate-600">
            این غربالگری بر اساس بیماری‌های انتخاب‌شده و قواعد محدود محلی است؛ نبود هشدار، ایمنی را ثابت نمی‌کند.
          </p>
          {patientConditions.includes(LEGACY_GI) && <p className="font-bold">{GI_REVIEW_FA}</p>}
          {diseaseInteractions.length === 0 ? (
            <p className="mt-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-[10px]">
              در قواعد محلی هشدار دارو و بیماری منطبق پیدا نشد.
            </p>
          ) : (
            <div className="mt-2 space-y-2">
              {diseaseInteractions.map((alert) => (
                <article key={alert.id} className="print-avoid-break rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[10px] leading-5">
                  <strong>{alert.medication} · {alert.conditionLabelFa} · {alert.severity}</strong>
                  <p>{alert.clinicalEffect}</p>
                  {alert.formulationReviewRequired && (
                    <p className="font-semibold underline decoration-dotted underline-offset-2">
                      شکل یا مسیر مصرف ثبت نشده است؛ پیش از تفسیر هشدار، آن را تأیید کنید.
                    </p>
                  )}
                  <p className="font-medium">اقدام: {alert.management}</p>
                  <p className="text-[9px] text-slate-600">مرجع: {alert.sourceUrl ? (
                    <a className="underline" href={alert.sourceUrl} target="_blank" rel="noopener noreferrer">{alert.sourceRef}</a>
                  ) : alert.sourceRef}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {overlaps.length > 0 && (
        <section className="mt-4">
          <h2 className="border-b border-slate-300 text-sm font-bold">هشدارهای تکرار درمان و ترکیب چند دارو</h2>
          {overlaps.map(alert => (
            <article key={alert.id} className="print-avoid-break mt-2 rounded-lg border p-2 text-[10px] leading-5">
              <strong>{'titleFa' in alert ? alert.titleFa : alert.classLabelFa} · {SEVERITY_LABELS[alert.severity]}</strong>
              <p>{('involvedMedications' in alert ? alert.involvedMedications : alert.medications).join('، ')}</p>
              <p>{'clinicalEffectFa' in alert ? alert.clinicalEffectFa : alert.riskFa}</p>
              <p>{alert.managementFa}</p>
            </article>
          ))}
        </section>
      )}

      {/* Detailed Clinical Monographs */}
      <section className={`mt-5 ${effectiveMode === 'full' ? 'print-page-break' : ''}`}>
        <h2 className="border-b border-slate-300 pb-1 text-sm font-bold text-slate-900">
          {effectiveMode === 'full'
            ? '۳. مونوگراف‌های بالینی و نکات مشاوره داروساز'
            : 'جزئیات کامل مونوگراف بالینی'}
        </h2>

        <div className="mt-3 space-y-4">
          {targetMeds.map((med, idx) => {
            const evidenceNotes = getClinicalEvidenceForDrug(med.genericName);
            return (
              <article
                key={med.id}
                className="print-avoid-break rounded-lg border border-slate-300 bg-white p-3 text-[10px] leading-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-1.5">
                  <div>
                    <h3 className="inline text-xs font-extrabold text-slate-900">
                      {effectiveMode === 'full' ? `${formatPersianDigits(idx + 1)}. ` : ''}
                      {med.persianName}
                    </h3>
                    <span className="font-latin mr-2 text-[10px] font-semibold text-slate-600">
                      {med.genericName}
                    </span>
                    <span className="mr-2 font-clinical-mono text-[10px] font-bold text-teal-900">
                      {med.strength}
                    </span>
                    <span className="mr-2 text-[10px] text-slate-600">
                      {med.dosageForm} · {med.therapeuticClass}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[9px]">
                    {med.safety.highAlert && (
                      <span className="font-bold text-red-800">داروی پرخطر (High-Alert)</span>
                    )}
                    <span className="text-slate-500">
                      {med.verificationStatus === 'unverified-ai'
                        ? 'محتوای AI — در انتظار تأیید'
                        : 'در انتظار تطبیق مستقل داروساز'}
                    </span>
                  </div>
                </div>

                {/* Custom & Prescribed Regimen */}
                {(med.customDosingSchedule || med.dosing.prescribedRegimen) && (
                  <div className="mt-2 rounded border border-teal-200 bg-teal-50/70 px-2.5 py-1.5 text-[10px] text-teal-950">
                    {med.customDosingSchedule && (
                      <p className="font-bold">
                        برنامه مصرف اختصاصی داروساز: {med.customDosingSchedule}
                      </p>
                    )}
                    {med.dosing.prescribedRegimen && (
                      <p>دستور ثبت‌شده در نسخه / جلد: {med.dosing.prescribedRegimen}</p>
                    )}
                  </div>
                )}

                {/* OCR / Packaging Evidence if present */}
                {med.receiptResolution && (
                  <p className="mt-1.5 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[9px] text-slate-700">
                    <strong>شواهد OCR رسید: </strong>
                    {med.receiptEvidence?.visibleLine || 'خط نامشخص'}
                    {' · '}
                    {med.receiptResolution.explicitStrength
                      ? `قدرت مشاهده‌شده: ${med.receiptResolution.explicitStrength}`
                      : 'قدرت روی رسید تأیید نشده'}
                  </p>
                )}

                {/* Dosing Grid */}
                <dl className="mt-2 grid grid-cols-2 gap-2">
                  <div className="rounded border border-slate-200 bg-slate-50/70 p-2">
                    <dt className="font-bold text-slate-600">دوز معمول بزرگسالان</dt>
                    <dd className="mt-0.5 text-slate-900">{med.dosing.adultDose}</dd>
                  </div>
                  <div className="rounded border border-slate-200 bg-slate-50/70 p-2">
                    <dt className="font-bold text-slate-600">دوز کودکان</dt>
                    <dd className="mt-0.5 text-slate-900">{med.dosing.pediatricDose}</dd>
                  </div>
                  <div className="rounded border border-slate-200 bg-slate-50/70 p-2">
                    <dt className="font-bold text-slate-600">حداکثر دوز روزانه</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      {med.dosing.maxDailyDose}
                    </dd>
                  </div>
                  <div className="rounded border border-slate-200 bg-slate-50/70 p-2">
                    <dt className="font-bold text-slate-600">تنظیم کلیوی / کبدی</dt>
                    <dd className="mt-0.5 text-slate-900">
                      {med.dosing.renalHepaticAdjustment}
                    </dd>
                  </div>
                </dl>

                {/* Warnings & Safety */}
                {med.safety.criticalWarnings.length > 0 && (
                  <div className="mt-2 rounded border border-red-200 bg-red-50/70 p-2">
                    <p className="font-bold text-red-900">هشدارهای بحرانی و موارد منع مصرف</p>
                    <ul className="mt-0.5 list-disc pr-4 text-red-950">
                      {med.safety.criticalWarnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div>
                    <p className="font-bold text-slate-700">بارداری و شیردهی</p>
                    <p className="text-slate-800">{med.safety.pregnancyLactation}</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-700">پایش‌های آزمایشگاهی / بالینی</p>
                    <p className="text-slate-800">{med.safety.monitoring.join(' · ')}</p>
                  </div>
                </div>

                {med.safety.commonSideEffects.length > 0 && (
                  <p className="mt-1.5 text-slate-700">
                    <strong className="text-slate-800">عوارض شایع: </strong>
                    {med.safety.commonSideEffects.join(' · ')}
                  </p>
                )}

                {/* Usage & Counseling */}
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-200 pt-2">
                  <div>
                    <strong className="text-slate-800">نسبت به غذا: </strong>
                    <span>{med.usage.withFood}</span>
                  </div>
                  <div>
                    <strong className="text-slate-800">بهترین زمان مصرف: </strong>
                    <span>{med.usage.timing}</span>
                  </div>
                </div>

                {med.usage.patientCounseling.length > 0 && (
                  <div className="mt-1.5">
                    <p className="font-bold text-teal-900">نکات کلیدی مشاوره به بیمار</p>
                    <ul className="mt-0.5 list-disc pr-4 text-slate-800">
                      {med.usage.patientCounseling.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="mt-1.5 text-slate-700">
                  <strong className="text-slate-900">در صورت فراموشی دوز: </strong>
                  {med.usage.missedDose}
                </p>

                {evidenceNotes.length > 0 && (
                  <div className="mt-2 border-t border-amber-200 pt-1.5 text-[9px] text-slate-700">
                    <p className="font-bold text-amber-900">
                      یادداشت‌های مرجع (در انتظار تأیید داروساز — تأیید دوز محسوب نمی‌شود):
                    </p>
                    <ul className="mt-0.5 list-disc pr-4 space-y-0.5">
                      {evidenceNotes.map((note) => (
                        <li key={note.id}>
                          <strong>{note.topic}: </strong>
                          {note.clinicalSummary}{' '}
                          <span className="text-slate-500">
                            (
                            {note.references
                              .map((id) => {
                                const ref = EVIDENCE_REFERENCES[id];
                                return `${ref.book} ویرایش ${ref.edition} (${ref.year})`;
                              })
                              .join('، ')}
                            )
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Pharmacist Sign-Off Footer */}
      <footer className="print-avoid-break mt-6 border-t-2 border-slate-300 pt-3 text-[10px] text-slate-700">
        <div className="flex items-end justify-between gap-8">
          <div className="space-y-1">
            <p className="font-bold text-slate-900">تأیید و امضای داروساز مسئول فنی</p>
            <p className="text-[9px] text-slate-500">
              نام و شماره نظام داروسازی: .....................................................
            </p>
          </div>
          <div className="text-left">
            <p className="text-[9px] text-slate-500">مهر داروخانه و تاریخ تحویل:</p>
            <div className="mt-4 h-px w-48 border-b border-dashed border-slate-400" />
          </div>
        </div>
      </footer>
    </div>
  );
}
