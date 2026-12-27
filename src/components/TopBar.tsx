import { BookMarked, BookOpen, Camera, FileText, Globe, History, Plus, ScanSearch, ShieldAlert } from 'lucide-react';
import type { WorkspaceTab } from '../types/pharmacy';
import { OBSERVED_CATALOG_ADDITIONS } from '../data/observedCatalogAdditions';
import { verifiedPackageCount } from './PackageCatalogueView';
import { useLanguage } from '../i18n/LanguageContext';

const PACKAGE_COUNT = verifiedPackageCount(OBSERVED_CATALOG_ADDITIONS);

interface TopBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onStartNewPrescription: () => void;
  medicationCount: number;
  majorInteractionCount: number;
  historyCount: number;
  formularyCount: number;
}

const NAV_ORDER: WorkspaceTab[] = [
  'scanner',
  'identify',
  'formulary',
  'monograph',
  'interactions',
  'guides',
  'history',
];

export function TopBar({
  activeTab,
  onSelectTab,
  onStartNewPrescription,
  medicationCount,
  majorInteractionCount,
  historyCount,
  formularyCount,
}: TopBarProps) {
  const { locale, setLocale, t, fmtDigits } = useLanguage();

  const getCountHint = (id: WorkspaceTab): string | null => {
    if (id === 'formulary' && formularyCount > 0) {
      return PACKAGE_COUNT > 0
        ? `${fmtDigits(PACKAGE_COUNT)} ${t.packagesUnit}`
        : `${fmtDigits(formularyCount)} ${t.monographsUnit}`;
    }
    if (id === 'monograph' && medicationCount > 0) {
      return fmtDigits(medicationCount);
    }
    if (id === 'interactions' && majorInteractionCount > 0) {
      return fmtDigits(majorInteractionCount);
    }
    if (id === 'history' && historyCount > 0) {
      return fmtDigits(historyCount);
    }
    return null;
  };

  return (
    <>
      <header className="no-print sticky top-0 z-30 h-14 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1380px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
          <a
            href="#scanner"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('scanner');
            }}
            className="shrink-0 whitespace-nowrap text-xl font-extrabold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
          >
            {t.brand}
          </a>

          <nav
            aria-label={t.mainNavAria}
            className="hidden items-center gap-3 md:flex lg:gap-5"
          >
            {NAV_ORDER.map((id) => {
              const item = t.nav[id];
              const isActive = activeTab === id;
              const countHint = getCountHint(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectTab(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative shrink-0 whitespace-nowrap py-4 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 lg:text-sm ${
                    isActive
                      ? 'text-teal-800'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{item.label}</span>
                  {countHint && (
                    <span
                      className={`mx-1 hidden text-xs tabular-nums xl:inline ${
                        id === 'interactions' && majorInteractionCount > 0
                          ? 'font-bold text-red-700'
                          : 'text-slate-400'
                      }`}
                    >
                      ({countHint})
                    </span>
                  )}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-teal-700"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <div
              role="group"
              aria-label={t.languageSwitchAria}
              data-testid="language-switcher"
              className="inline-flex h-9 items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-100 p-0.5"
            >
              <Globe className="mx-1 hidden h-3.5 w-3.5 shrink-0 text-slate-500 sm:inline" aria-hidden="true" />
              <button
                type="button"
                aria-pressed={locale === 'fa'}
                onClick={() => setLocale('fa')}
                className={`h-7 shrink-0 whitespace-nowrap rounded-md px-2 text-xs font-semibold transition-colors ${
                  locale === 'fa'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                FA
              </button>
              <button
                type="button"
                aria-pressed={locale === 'en'}
                onClick={() => setLocale('en')}
                className={`h-7 shrink-0 whitespace-nowrap rounded-md px-2 text-xs font-semibold transition-colors ${
                  locale === 'en'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={onStartNewPrescription}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-teal-800 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t.newRx}</span>
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label={t.mobileNavAria}
        className="no-print fixed inset-x-0 bottom-0 z-40 h-14 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-full grid-cols-7">
          {NAV_ORDER.map((id) => {
            const item = t.nav[id];
            const isActive = activeTab === id;
            const Icon =
              id === 'scanner'
                ? Camera
                : id === 'identify'
                  ? ScanSearch
                  : id === 'formulary'
                    ? BookOpen
                    : id === 'monograph'
                      ? FileText
                      : id === 'interactions'
                        ? ShieldAlert
                        : id === 'guides'
                          ? BookMarked
                          : History;
            const badgeCount =
              id === 'interactions' && majorInteractionCount > 0
                ? fmtDigits(majorInteractionCount)
                : id === 'monograph' && medicationCount > 0
                  ? fmtDigits(medicationCount)
                  : null;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                className={`relative flex min-h-[44px] min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-teal-700' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {badgeCount && (
                    <span
                      className={`absolute -top-1 -left-2 flex h-3.5 min-w-[14px] items-center justify-center rounded-full px-1 text-[9px] font-bold leading-none text-white tabular-nums ${
                        id === 'interactions' ? 'bg-red-700' : 'bg-teal-700'
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )}
                </span>
                <span className="max-w-full truncate whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
