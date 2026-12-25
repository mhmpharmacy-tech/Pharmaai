import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { WorkspaceTab } from '../types/pharmacy';
import type { CiomsFrequencyBand } from '../data/formulary/adverseReactions';
import type { DosingFrequencyKey, MissedDoseRiskTier, MissedDoseScenario } from '../utils/missedDoseGuide';
import type { AdjustmentStatus, ChildPughClass, RenalStage } from '../utils/renalHepaticDosing';
import { formatPersianDigits } from '../utils/pharmacyLogic';

export type UiLocale = 'fa' | 'en';

export const UI_LOCALE_STORAGE_KEY = 'daruyar_ui_locale_v1';

export function resolveInitialLocale(): UiLocale {
  if (typeof window === 'undefined') return 'fa';
  try {
    const saved = window.localStorage.getItem(UI_LOCALE_STORAGE_KEY);
    return saved === 'en' ? 'en' : 'fa';
  } catch {
    return 'fa';
  }
}

export function applyDocumentLocale(locale: UiLocale): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === 'fa' ? 'rtl' : 'ltr';
}

export function formatLocaleDigits(value: string | number, locale: UiLocale): string {
  const str = String(value);
  return locale === 'fa' ? formatPersianDigits(str) : str;
}

export interface UiDictionary {
  brand: string;
  footer: string;
  newRx: string;
  packagesUnit: string;
  monographsUnit: string;
  mainNavAria: string;
  mobileNavAria: string;
  languageSwitchAria: string;
  nav: Record<WorkspaceTab, { label: string; shortLabel: string }>;
  monograph: {
    emptyTitle: string;
    emptyBody: string;
    ariaPrefix: string;
    brandLabel: string;
    highAlertLabel: string;
    printMonograph: string;
    printFullReport: string;
    unverifiedNoteTitle: string;
    bilingualNotice: string;
    tabs: {
      all: string;
      dosing: string;
      interactions: string;
      safety: string;
      usage: string;
    };
    dosingHeading: string;
    prescribedRegimen: string;
    scheduleLabel: string;
    schedulePlaceholder: string;
    scheduleSave: string;
    scheduleSaved: string;
    adultDose: string;
    pediatricDose: string;
    maxDailyDose: string;
    renalHepatic: string;
    evidenceHeading: string;
    evidencePending: string;
    interactionsHeading: string;
    viewFullMatrix: string;
    noInteractions: string;
    safetyHeading: string;
    criticalWarnings: string;
    pregnancyLactation: string;
    monitoring: string;
    usageHeading: string;
    withFood: string;
    timing: string;
    variations: string;
    counseling: string;
    missedDoseLabel: string;
  };
  adr: {
    title: string;
    total: string;
    common: string;
    serious: string;
    filterAll: string;
    filterCommon: string;
    filterSerious: string;
    sortIncidence: string;
    sortSeverity: string;
    colReaction: string;
    colSystem: string;
    colSeverity: string;
    colIncidence: string;
    colAction: string;
    badgeSerious: string;
    badgeCommon: string;
    emptyFilter: string;
    curatedNote: string;
    unknownNote: string;
    cioms: Record<CiomsFrequencyBand, string>;
  };
  missedDose: {
    title: string;
    frequencyLabel: string;
    scenarioLabel: string;
    takeNowTitle: string;
    skipTitle: string;
    neverDoubleTitle: string;
    escalationLabel: string;
    specialNoteLabel: string;
    curatedFooter: string;
    genericFooter: string;
    frequencies: Record<DosingFrequencyKey, string>;
    scenarios: Record<MissedDoseScenario, string>;
    risks: Record<MissedDoseRiskTier, string>;
  };
  renal: {
    title: string;
    subtitle: string;
    reset: string;
    sex: string;
    male: string;
    female: string;
    age: string;
    weight: string;
    scr: string;
    height: string;
    crclLabel: string;
    weightBasisLabel: string;
    actualCrClPrefix: string;
    renalHeading: string;
    hepaticHeading: string;
    monographRefLabel: string;
    childPugh: Record<ChildPughClass, string>;
    stages: Record<RenalStage, string>;
    statuses: Record<AdjustmentStatus, string>;
  };
}

export const UI_COPY: Readonly<Record<UiLocale, UiDictionary>> = {
  fa: {
    brand: 'دارویار',
    footer:
      'دارویار ابزار کمک‌تصمیم بالینی برای داروسازان است و جایگزین قضاوت حرفه‌ای داروساز، بررسی نهایی نسخه و رفرنس‌های رسمی دارویی نمی‌باشد.',
    newRx: 'نسخه جدید',
    packagesUnit: 'بسته',
    monographsUnit: 'مونوگراف',
    mainNavAria: 'ناوبری اصلی',
    mobileNavAria: 'ناوبری پایین موبایل',
    languageSwitchAria: 'تغییر زبان رابط کاربری',
    nav: {
      scanner: { label: 'اسکنر سریع', shortLabel: 'اسکنر' },
      identify: { label: 'موتور شناسایی', shortLabel: 'شناسا' },
      formulary: { label: 'بانک دارویی', shortLabel: 'دارو' },
      monograph: { label: 'مونوگراف دارو', shortLabel: 'جزئیات' },
      interactions: { label: 'تداخل‌ها', shortLabel: 'تداخل' },
      guides: { label: 'راهنماهای بالینی', shortLabel: 'راهنما' },
      history: { label: 'تاریخچه', shortLabel: 'سابقه' },
    },
    monograph: {
      emptyTitle: 'مونوگراف بالینی و راهنمای داروساز',
      emptyBody:
        'پس از اسکن نسخه یا جلد دارو، یکی از اقلام دارویی را انتخاب کنید تا دوزینگ بزرگسالان و کودکان، تداخل‌های دارویی، هشدارهای ایمنی و تنوع اشکال مصرفی آن نمایش داده شود.',
      ariaPrefix: 'جزئیات بالینی',
      brandLabel: 'برند رایج:',
      highAlertLabel: 'داروی پرخطر (High-Alert)',
      printMonograph: 'چاپ مونوگراف',
      printFullReport: 'چاپ نسخه و تداخل‌ها',
      unverifiedNoteTitle:
        'اطلاعات درمانی و دوزهای این رکورد هنوز به‌طور مستقل توسط داروساز تأیید نشده‌اند.',
      bilingualNotice: '',
      tabs: {
        all: 'نمای کامل',
        dosing: 'دوزینگ',
        interactions: 'تداخل‌ها',
        safety: 'ایمنی و هشدارها',
        usage: 'تنوع و نحوه مصرف',
      },
      dosingHeading: 'دوزینگ و رژیم درمانی',
      prescribedRegimen: 'دستور ثبت‌شده در نسخه / جلد:',
      scheduleLabel: 'برنامه مصرف روزانه اختصاصی داروساز',
      schedulePlaceholder: 'مثلاً: هر ۸ ساعت ۱ عدد یا روزی ۲ بار همراه غذا',
      scheduleSave: 'ثبت برنامه مصرف',
      scheduleSaved: 'در سبد نسخه ذخیره شد',
      adultDose: 'دوز معمول بزرگسالان',
      pediatricDose: 'دوز کودکان',
      maxDailyDose: 'حداکثر دوز مجاز روزانه',
      renalHepatic: 'تنظیم دوز کلیوی و کبدی',
      evidenceHeading: 'نکات مرجع و بررسی علمی',
      evidencePending: 'در انتظار تأیید داروساز',
      interactionsHeading: 'تداخل‌های این دارو در نسخه فعال',
      viewFullMatrix: 'مشاهده کل ماتریس تداخل‌ها',
      noInteractions:
        'در بررسی محدود فعلی، تداخلی با سایر اقلام نسخه فعال گزارش نشد. نبود گزارش به معنی ایمن بودن ترکیب نیست؛ بازبینی داروساز الزامی است.',
      safetyHeading: 'نکات ایمنی و هشدارهای مهم',
      criticalWarnings: 'هشدارهای بحرانی و موارد منع مصرف',
      pregnancyLactation: 'بارداری و شیردهی',
      monitoring: 'پایش‌های آزمایشگاهی و بالینی',
      usageHeading: 'تنوع مصرف، اشکال دارویی و مشاوره بیمار',
      withFood: 'نسبت به وعده غذایی',
      timing: 'بهترین زمان مصرف',
      variations: 'تنوع مصرف و اشکال دارویی جایگزین',
      counseling: 'نکات کلیدی مشاوره به بیمار هنگام تحویل دارو',
      missedDoseLabel: 'در صورت فراموشی دوز:',
    },
    adr: {
      title: 'جدول تفکیکی عوارض جانبی رایج و خطرناک (ADR)',
      total: 'مجموع',
      common: 'رایج',
      serious: 'خطرناک / جدی',
      filterAll: 'همه',
      filterCommon: 'رایج',
      filterSerious: 'خطرناک',
      sortIncidence: 'ترتیب: درصد بروز',
      sortSeverity: 'ترتیب: شدت عارضه',
      colReaction: 'عارضه جانبی',
      colSystem: 'دستگاه درگیر',
      colSeverity: 'سطح خطر',
      colIncidence: 'درصد / فراوانی بروز (CIOMS)',
      colAction: 'اقدام بالینی',
      badgeSerious: 'خطرناک / جدی',
      badgeCommon: 'رایج',
      emptyFilter: 'در این فیلتر موردی ثبت نشده است.',
      curatedNote:
        'محدوده درصد بروز بر اساس دسته‌بندی استاندارد CIOMS و منابع مرجع دارویی (نیازمند تأیید نهایی داروساز با برچسب روز دارو).',
      unknownNote:
        'دسته‌بندی کیفی از اطلاعات مونوگراف فعلی استخراج شده است؛ درصد دقیق بروز این دارو هنوز ثبت نشده و باید با بروشور رسمی (FDA/SmPC/TTAC) تطبیق داده شود.',
      cioms: {
        very_common: 'بسیار رایج (≥۱۰٪)',
        common: 'رایج (۱٪ تا ۱۰٪)',
        uncommon: 'غیررایج (۰.۱٪ تا ۱٪)',
        rare: 'نادر (۰.۰۱٪ تا ۰.۱٪)',
        very_rare: 'بسیار نادر (<۰.۰۱٪)',
        unknown: 'نامشخص (نیازمند تطبیق)',
      },
    },
    missedDose: {
      title: 'راهنمای بالینی مدیریت دوز فراموش‌شده',
      frequencyLabel: 'الگوی فاصله مصرف (خودکار از برنامه ثبت‌شده):',
      scenarioLabel: 'وضعیت یادآوری بیمار:',
      takeNowTitle: 'چه زمانی مصرف شود؟',
      skipTitle: 'چه زمانی حذف شود؟',
      neverDoubleTitle: 'هشدار ایمنی قطعی',
      escalationLabel: 'زمان تماس با پزشک یا داروساز:',
      specialNoteLabel: 'نکته ویژه:',
      curatedFooter:
        'بر پایه راهنمای اختصاصی این دارو در فرمولا — نیازمند تطبیق نهایی داروساز با بروشور و وضعیت بالینی بیمار.',
      genericFooter:
        'بر پایه الگوی استاندارد فاصله مصرف — پیش از ارائه توصیه اختصاصی، بروشور رسمی دارو بررسی شود.',
      frequencies: {
        once_daily: 'یک‌بار در روز',
        twice_daily: 'هر ۱۲ ساعت',
        three_times_daily: 'هر ۸ ساعت',
        four_times_daily: 'هر ۶ ساعت',
        weekly: 'هفتگی',
        prn: 'بر حسب نیاز',
      },
      scenarios: {
        early: 'فاصله کافی تا نوبت بعد',
        near_next: 'نزدیک به نوبت بعدی',
        multiple_missed: 'فراموشی چند نوبت',
      },
      risks: {
        high_alert: 'پرخطر — دقت ویژه داروساز',
        strict_interval: 'زمان‌بندی حساس',
        as_needed: 'مصرف بر حسب نیاز (PRN)',
        standard: 'رژیم معمول',
      },
    },
    renal: {
      title: 'محاسبه‌گر کلیرنس کراتینین (CrCl) و تعدیل دوز کلیوی / کبدی',
      subtitle:
        'محاسبه قطعی Cockcroft-Gault (بزرگسالان ≥۱۸ سال) همراه با ارزیابی کلاس Child-Pugh؛ تأیید نهایی داروساز الزامی است.',
      reset: 'پاک کردن',
      sex: 'جنس',
      male: 'مرد',
      female: 'زن',
      age: 'سن (سال)',
      weight: 'وزن واقعی (kg)',
      scr: 'کراتینین سرم (mg/dL)',
      height: 'قد (cm — اختیاری)',
      crclLabel: 'کلیرنس کراتینین برآوردی (CrCl)',
      weightBasisLabel: 'مبنای وزن:',
      actualCrClPrefix: 'بر مبنای وزن واقعی:',
      renalHeading: 'راهنمای تعدیل دوز کلیوی',
      hepaticHeading: 'راهنمای نارسایی کبدی (Child-Pugh)',
      monographRefLabel: 'متن مرجع مونوگراف:',
      childPugh: {
        none: 'طبیعی',
        A: 'کلاس A (خفیف)',
        B: 'کلاس B (متوسط)',
        C: 'کلاس C (شدید)',
      },
      stages: {
        normal: 'عملکرد کلیوی طبیعی (≥۹۰ mL/min)',
        mild: 'کاهش خفیف (۶۰ تا ۸۹ mL/min)',
        moderate: 'نارسایی متوسط (۳۰ تا ۵۹ mL/min)',
        severe: 'نارسایی شدید (۱۵ تا ۲۹ mL/min)',
        esrd: 'نارسایی پایانی کلیه / دیالیز (<۱۵ mL/min)',
      },
      statuses: {
        standard: 'دوز معمول',
        adjust: 'نیازمند تعدیل دوز',
        caution: 'احتیاط و پایش',
        avoid: 'پرهیز / منع مصرف',
        review: 'نیازمند بررسی مرجع',
      },
    },
  },
  en: {
    brand: 'Daruyar',
    footer:
      'Daruyar is a clinical decision-support aid for pharmacists and does not replace professional pharmacist judgment, final prescription review, or official drug references.',
    newRx: 'New Rx',
    packagesUnit: 'packs',
    monographsUnit: 'monographs',
    mainNavAria: 'Main navigation',
    mobileNavAria: 'Mobile bottom navigation',
    languageSwitchAria: 'Switch interface language',
    nav: {
      scanner: { label: 'Scanner', shortLabel: 'Scan' },
      identify: { label: 'Drug ID', shortLabel: 'ID' },
      formulary: { label: 'Formulary', shortLabel: 'Drugs' },
      monograph: { label: 'Monograph', shortLabel: 'Info' },
      interactions: { label: 'Interactions', shortLabel: 'DDI' },
      guides: { label: 'Clinical Guides', shortLabel: 'Guides' },
      history: { label: 'History', shortLabel: 'Hist' },
    },
    monograph: {
      emptyTitle: 'Clinical Monograph & Pharmacist Guide',
      emptyBody:
        'Scan a prescription or medication box, then select an item to review adult/pediatric dosing, drug interactions, safety warnings, ADR incidence, and counseling guidance.',
      ariaPrefix: 'Clinical monograph for',
      brandLabel: 'Common brand:',
      highAlertLabel: 'High-Alert Medication',
      printMonograph: 'Print Monograph',
      printFullReport: 'Print Full Report',
      unverifiedNoteTitle:
        'Therapeutic content and dosing in this record have not yet been independently verified by a pharmacist.',
      bilingualNotice:
        'Clinical monograph body text is preserved verbatim in Persian to prevent unverified translation errors. Generic names, strengths, CIOMS frequency bands, and calculator outputs are displayed in English for medical-tourism review.',
      tabs: {
        all: 'Full View',
        dosing: 'Dosing',
        interactions: 'Interactions',
        safety: 'Safety & ADRs',
        usage: 'Usage & Counseling',
      },
      dosingHeading: 'Dosing & Regimen',
      prescribedRegimen: 'Recorded prescription / label instruction:',
      scheduleLabel: 'Pharmacist Custom Daily Schedule',
      schedulePlaceholder: 'e.g. 1 tablet every 8 hours with food',
      scheduleSave: 'Save Schedule',
      scheduleSaved: 'Saved to active prescription',
      adultDose: 'Usual Adult Dose',
      pediatricDose: 'Pediatric Dose',
      maxDailyDose: 'Maximum Daily Dose',
      renalHepatic: 'Renal & Hepatic Adjustment',
      evidenceHeading: 'Reference Notes & Evidence Queue',
      evidencePending: 'Pending pharmacist review',
      interactionsHeading: 'Active Prescription Interactions',
      viewFullMatrix: 'View full interaction matrix',
      noInteractions:
        'No interactions were detected against other active items in this limited screen. Absence of alerts does not confirm safety; pharmacist review is required.',
      safetyHeading: 'Safety & Key Warnings',
      criticalWarnings: 'Critical Warnings & Contraindications',
      pregnancyLactation: 'Pregnancy & Lactation',
      monitoring: 'Lab & Clinical Monitoring',
      usageHeading: 'Usage Variations & Patient Counseling',
      withFood: 'Food Relationship',
      timing: 'Optimal Timing',
      variations: 'Dosage Forms & Variations',
      counseling: 'Key Patient Counseling Points',
      missedDoseLabel: 'If a dose is missed:',
    },
    adr: {
      title: 'Common & Serious Adverse Drug Reactions (ADR)',
      total: 'Total',
      common: 'Common',
      serious: 'Serious',
      filterAll: 'All',
      filterCommon: 'Common',
      filterSerious: 'Serious',
      sortIncidence: 'Sort: Incidence %',
      sortSeverity: 'Sort: Severity',
      colReaction: 'Adverse Reaction',
      colSystem: 'Organ System',
      colSeverity: 'Severity',
      colIncidence: 'Incidence / Frequency (CIOMS)',
      colAction: 'Clinical Action',
      badgeSerious: 'Serious',
      badgeCommon: 'Common',
      emptyFilter: 'No reactions match the selected filter.',
      curatedNote:
        'Incidence ranges follow standard CIOMS pharmacovigilance bands from drug reference labels (independent pharmacist verification required).',
      unknownNote:
        'Qualitative classification extracted from the current monograph; exact percentage incidence is not yet curated and must be checked against the official FDA/SmPC/TTAC label.',
      cioms: {
        very_common: 'Very common (≥10%)',
        common: 'Common (1%–10%)',
        uncommon: 'Uncommon (0.1%–1%)',
        rare: 'Rare (0.01%–0.1%)',
        very_rare: 'Very rare (<0.01%)',
        unknown: 'Unknown (verify label)',
      },
    },
    missedDose: {
      title: 'Clinical Missed-Dose Management Guide',
      frequencyLabel: 'Dosing interval (auto-detected from schedule):',
      scenarioLabel: 'Patient recall timing:',
      takeNowTitle: 'When to take now',
      skipTitle: 'When to skip',
      neverDoubleTitle: 'Strict Safety Rule',
      escalationLabel: 'When to contact physician / pharmacist:',
      specialNoteLabel: 'Special note:',
      curatedFooter:
        'Drug-specific protocol from formulary — confirm against current product label and patient context.',
      genericFooter:
        'Standard half-interval rule — check the official label before patient-specific counseling.',
      frequencies: {
        once_daily: 'Once daily',
        twice_daily: 'Every 12 h',
        three_times_daily: 'Every 8 h',
        four_times_daily: 'Every 6 h',
        weekly: 'Weekly',
        prn: 'As needed (PRN)',
      },
      scenarios: {
        early: 'Enough time left',
        near_next: 'Close to next dose',
        multiple_missed: 'Multiple missed doses',
      },
      risks: {
        high_alert: 'High-Alert — Pharmacist Care',
        strict_interval: 'Time-Sensitive Interval',
        as_needed: 'As Needed (PRN)',
        standard: 'Standard Regimen',
      },
    },
    renal: {
      title: 'Creatinine Clearance (CrCl) & Organ Dose Adjustment',
      subtitle:
        'Deterministic Cockcroft-Gault calculation (adults ≥18 yrs) with Child-Pugh selection; pharmacist verification required.',
      reset: 'Reset',
      sex: 'Sex',
      male: 'Male',
      female: 'Female',
      age: 'Age (yrs)',
      weight: 'Actual weight (kg)',
      scr: 'Serum Cr (mg/dL)',
      height: 'Height (cm — opt.)',
      crclLabel: 'Estimated Creatinine Clearance (CrCl)',
      weightBasisLabel: 'Weight basis:',
      actualCrClPrefix: 'Actual BW estimate:',
      renalHeading: 'Renal Dose Guidance',
      hepaticHeading: 'Hepatic Impairment (Child-Pugh)',
      monographRefLabel: 'Monograph reference note:',
      childPugh: {
        none: 'Normal',
        A: 'Class A (Mild)',
        B: 'Class B (Mod.)',
        C: 'Class C (Severe)',
      },
      stages: {
        normal: 'Normal kidney function (≥90 mL/min)',
        mild: 'Mild decrease (60–89 mL/min)',
        moderate: 'Moderate impairment (30–59 mL/min)',
        severe: 'Severe impairment (15–29 mL/min)',
        esrd: 'Kidney failure / dialysis (<15 mL/min)',
      },
      statuses: {
        standard: 'Standard dose',
        adjust: 'Dose adjustment',
        caution: 'Caution / monitor',
        avoid: 'Avoid / contraindicated',
        review: 'Verify official label',
      },
    },
  },
};

interface LanguageContextValue {
  locale: UiLocale;
  dir: 'rtl' | 'ltr';
  setLocale: (next: UiLocale) => void;
  toggleLocale: () => void;
  t: UiDictionary;
  fmtDigits: (value: string | number) => string;
}

const DEFAULT_VALUE: LanguageContextValue = {
  locale: 'fa',
  dir: 'rtl',
  setLocale: () => {},
  toggleLocale: () => {},
  t: UI_COPY.fa,
  fmtDigits: (value) => formatLocaleDigits(value, 'fa'),
};

const LanguageContext = createContext<LanguageContextValue>(DEFAULT_VALUE);

export function LanguageProvider({
  children,
  initialLocale,
}: {
  children: ReactNode;
  initialLocale?: UiLocale;
}) {
  const [locale, setLocaleState] = useState<UiLocale>(
    () => initialLocale ?? resolveInitialLocale()
  );

  useEffect(() => {
    applyDocumentLocale(locale);
    try {
      window.localStorage.setItem(UI_LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage quota errors
    }
  }, [locale]);

  const setLocale = useCallback((next: UiLocale) => {
    setLocaleState(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'fa' ? 'en' : 'fa'));
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      dir: locale === 'fa' ? 'rtl' : 'ltr',
      setLocale,
      toggleLocale,
      t: UI_COPY[locale],
      fmtDigits: (v) => formatLocaleDigits(v, locale),
    }),
    [locale, setLocale, toggleLocale]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
