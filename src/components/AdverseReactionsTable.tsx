import { useMemo, useState } from 'react';
import { AlertOctagon, ArrowUpDown, Info } from 'lucide-react';
import type { MedicationItem } from '../types/pharmacy';
import {
  CIOMS_BAND_LABELS_FA,
  getAdrSummary,
  getAdverseDrugReactions,
  type AdrSeverity,
  type AdverseDrugReaction,
} from '../data/formulary/adverseReactions';
import { formatPersianDigits } from '../utils/pharmacyLogic';

interface AdverseReactionsTableProps {
  medication: MedicationItem;
}

type AdrFilter = 'all' | AdrSeverity;
type AdrSort = 'severity' | 'incidence';

function barWidthPercent(item: AdverseDrugReaction): number {
  if (item.incidenceSortValue <= 0) return 0;
  // Logarithmic-friendly scale so rare (<0.1%) vs very common (>10%) both remain readable without distorting truth.
  if (item.incidenceSortValue >= 25) return 100;
  if (item.incidenceSortValue >= 10) return Math.min(95, 58 + (item.incidenceSortValue - 10) * 2.2);
  if (item.incidenceSortValue >= 1) return 30 + item.incidenceSortValue * 2.8;
  if (item.incidenceSortValue >= 0.1) return 14 + item.incidenceSortValue * 14;
  return 6;
}

export function AdverseReactionsTable({ medication }: AdverseReactionsTableProps) {
  const [filter, setFilter] = useState<AdrFilter>('all');
  const [sortBy, setSortBy] = useState<AdrSort>('severity');

  const profile = useMemo(() => getAdverseDrugReactions(medication), [medication]);
  const summary = useMemo(() => getAdrSummary(profile), [profile]);

  const rows = useMemo(() => {
    const filtered =
      filter === 'all' ? profile.items : profile.items.filter((item) => item.severity === filter);
    return [...filtered].sort((a, b) => {
      if (sortBy === 'incidence') {
        const diff = b.incidenceSortValue - a.incidenceSortValue;
        if (diff !== 0) return diff;
      }
      if (a.severity !== b.severity) {
        return a.severity === 'serious' ? -1 : 1;
      }
      return b.incidenceSortValue - a.incidenceSortValue;
    });
  }, [profile.items, filter, sortBy]);

  return (
    <div className="mt-5" data-testid="adr-breakdown-section">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200/80 pb-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900">
            جدول تفکیکی عوارض جانبی رایج و خطرناک (ADR)
          </h4>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 tabular-nums">
            <span>مجموع: {formatPersianDigits(summary.total)} مورد</span>
            <span aria-hidden="true">·</span>
            <span>رایج: {formatPersianDigits(summary.commonCount)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-red-800">
              خطرناک / جدی: {formatPersianDigits(summary.seriousCount)}
            </span>
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="فیلتر نوع عارضه جانبی"
            className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {(
              [
                { id: 'all', label: 'همه' },
                { id: 'common', label: 'رایج' },
                { id: 'serious', label: 'خطرناک' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {profile.hasCuratedIncidence && (
            <button
              type="button"
              onClick={() => setSortBy((prev) => (prev === 'severity' ? 'incidence' : 'severity'))}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>{sortBy === 'incidence' ? 'ترتیب: درصد بروز' : 'ترتیب: شدت عارضه'}</span>
            </button>
          )}
        </div>
      </div>

      <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-5 text-slate-600">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        <span>{profile.referenceNote}</span>
      </p>

      {rows.length === 0 ? (
        <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-4 text-xs text-slate-600">
          در این فیلتر موردی برای {medication.persianName} ثبت نشده است.
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200/90 bg-white">
          <table className="w-full min-w-[680px] border-collapse text-right text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold text-slate-600">
                <th scope="col" className="px-3.5 py-2.5 font-bold">
                  عارضه جانبی
                </th>
                <th scope="col" className="px-3 py-2.5 font-bold whitespace-nowrap">
                  دستگاه درگیر
                </th>
                <th scope="col" className="px-3 py-2.5 font-bold whitespace-nowrap">
                  سطح خطر
                </th>
                <th scope="col" className="px-3 py-2.5 font-bold whitespace-nowrap">
                  درصد / فراوانی بروز (CIOMS)
                </th>
                <th scope="col" className="px-3.5 py-2.5 font-bold">
                  اقدام بالینی
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((item) => {
                const isSerious = item.severity === 'serious';
                const widthPct = barWidthPercent(item);
                return (
                  <tr
                    key={item.id}
                    className={isSerious ? 'bg-red-50/35 hover:bg-red-50/55' : 'bg-white hover:bg-slate-50/60'}
                  >
                    <td className="px-3.5 py-3 align-top font-semibold leading-5 text-slate-900">
                      {item.reaction}
                    </td>
                    <td className="px-3 py-3 align-top whitespace-nowrap text-slate-600">
                      {item.system}
                    </td>
                    <td className="px-3 py-3 align-top whitespace-nowrap">
                      {isSerious ? (
                        <span className="inline-flex items-center gap-1 font-bold text-red-800">
                          <AlertOctagon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>خطرناک / جدی</span>
                        </span>
                      ) : (
                        <span className="font-semibold text-slate-700">رایج</span>
                      )}
                    </td>
                    <td className="px-3 py-3 align-top whitespace-nowrap tabular-nums">
                      <div className="min-w-[138px]">
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            className={`font-bold ${
                              item.frequencyBand === 'unknown'
                                ? 'text-slate-500'
                                : isSerious
                                  ? 'text-red-900'
                                  : 'text-teal-900'
                            }`}
                          >
                            {item.incidenceLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] text-slate-500">
                          {CIOMS_BAND_LABELS_FA[item.frequencyBand]}
                        </p>
                        {widthPct > 0 && (
                          <svg
                            className="mt-1.5 block h-1.5 w-full"
                            viewBox="0 0 100 6"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                          >
                            <rect x="0" y="0" width="100" height="6" rx="3" className="fill-slate-100" />
                            <rect
                              x="0"
                              y="0"
                              width={widthPct}
                              height="6"
                              rx="3"
                              className={isSerious ? 'fill-red-600' : 'fill-teal-600'}
                            />
                          </svg>
                        )}
                      </div>
                    </td>
                    <td className="px-3.5 py-3 align-top leading-5 text-slate-700">
                      {item.clinicalAction}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
