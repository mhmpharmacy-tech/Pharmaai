import { lazy, Suspense, type FormEvent, useEffect, useMemo, useState } from 'react';
import { readLocalImageBarcodes } from './utils/localImageBarcode';
import { flushSync } from 'react-dom';
import { CameraScannerPanel } from './components/CameraScannerPanel';
import { ClinicalGuidesView } from './components/ClinicalGuidesView';
import { ClinicalMonographView } from './components/ClinicalMonographView';
import {
  ClinicalPrintReport,
  type PrintReportMode,
} from './components/ClinicalPrintReport';
import { HistoryView } from './components/HistoryView';
import { evaluateDuplicateTherapies, evaluateMultiDrugAlerts } from './utils/pharmacyLogic';
import { evaluateDrugDiseaseInteractions, restoreConditions, LEGACY_GI, GI_REVIEW_FA } from './utils/drugDiseaseInteractions';
import { InteractionMatrixView } from './components/InteractionMatrixView';
import { PrescriptionBasket } from './components/PrescriptionBasket';
import { TopBar } from './components/TopBar';
import {
  LOCAL_DRUG_FORMULARY,
  type FormularyDrugRecord,
} from './data/localDrugFormulary';
import type { SampleCase } from './data/sampleCases';
import type {
  AnalyzeResponsePayload,
  DrugInteraction,
  MedicationItem,
  PatientCondition,
  ScanMode,
  ScanSession,
  SourceType,
  WorkspaceTab,
} from './types/pharmacy';
import {
  initLocalDrugDb,
} from './utils/localDrugDb';
import {
  updateActiveSession,
  evaluateLocalInteractions,
  mergeInteractions,
  mergeScannedMedications,
  parseScanHistory,
  serializeScanHistory,
  summarizePrescriptionRisk,
  updateMedicationDosingSchedule,
} from './utils/pharmacyLogic';

import { LanguageProvider, useLanguage } from './i18n/LanguageContext';

const LocalFormularyView = lazy(() => import('./components/LocalFormularyView').then(m => ({ default: m.LocalFormularyView })));
const DrugIdentificationView = lazy(() => import('./components/DrugIdentificationView').then(m => ({ default: m.DrugIdentificationView })));
const HISTORY_STORAGE_KEY = 'daruyar_scan_history_v1';
const HISTORY_CONSENT_KEY = 'pharmaai_history_optin_v1';
// Experimental image runtime and legacy upload are separately opt-in. Never silently send a patient image.
const LOCAL_ENGINE_V2 = import.meta.env.VITE_PHARMAAI_ENABLE_LOCAL_ENGINE_V2 === 'true';
const CLOUD_AI_ENABLED = import.meta.env.VITE_PHARMAAI_ENABLE_CLOUD_AI === 'true';



function AppShell() {
  const { dir, t } = useLanguage();
  const [identificationQuery, setIdentificationQuery] = useState('');
  const [identificationBarcode, setIdentificationBarcode] = useState('');
  const [identificationBatch, setIdentificationBatch] = useState('');
  const [identificationNotice, setIdentificationNotice] = useState('');
  const resetIdentificationInput = () => {
    setIdentificationQuery('');
    setIdentificationBarcode('');
    setIdentificationBatch('');
    setIdentificationNotice('');
  };

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('scanner');
  const [accessChecking, setAccessChecking] = useState(true);
  const [accessRequired, setAccessRequired] = useState(true);
  const [accessGranted, setAccessGranted] = useState(false);
  const [accessEntry, setAccessEntry] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [accessError, setAccessError] = useState('');
  const [accessBusy, setAccessBusy] = useState(false);
  const [aiDisclosureAccepted, setAiDisclosureAccepted] = useState(false);
  useEffect(() => {
    let active = true;
    fetch('/api/access-status', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('وضعیت امنیتی سرور قابل بررسی نیست.');
        const data = await response.json();
        if (active) setAccessRequired(data.required !== false);
      })
      .catch(() => { if (active) setAccessError('اتصال به درگاه دسترسی برقرار نیست.'); })
      .finally(() => { if (active) setAccessChecking(false); });
    return () => { active = false; };
  }, []);
  const handleAccessVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAccessError('');
    setAccessBusy(true);
    try {
      const response = await fetch('/api/access/verify', {
        method: 'POST',
        headers: { 'x-pharmaai-access-token': accessEntry },
        cache: 'no-store',
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'اعتبارسنجی رمز دسترسی ناموفق بود.');
      }
      setAccessToken(accessEntry);
      setAccessGranted(true);
      setAccessEntry('');
    } catch (error) {
      setAccessError(error instanceof Error ? error.message : 'خطای اتصال به سرور');
    } finally { setAccessBusy(false); }
  };
  const [scanMode, setScanMode] = useState<ScanMode>('prescription');
  const [printMode, setPrintMode] = useState<PrintReportMode>('full');

  const [medications, setMedications] = useState<MedicationItem[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [patientConditions, setPatientConditions] = useState<PatientCondition[]>([]);
  const [aiInteractions, setAiInteractions] = useState<DrugInteraction[]>([]);
  const [selectedMedicationId, setSelectedMedicationId] = useState<string | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [clinicalSummary, setClinicalSummary] = useState<string>('');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number } | null>(null);
  const [isCheckingInteractions, setIsCheckingInteractions] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  const [localCatalog, setLocalCatalog] = useState<FormularyDrugRecord[]>(LOCAL_DRUG_FORMULARY);
  const [storageEngine, setStorageEngine] = useState<'indexeddb' | 'memory'>('memory');

  // Existing data is not read without explicit browser opt-in.
  const [persistHistory, setPersistHistory] = useState(() => {
    try { return window.localStorage.getItem(HISTORY_CONSENT_KEY) === 'yes'; }
    catch { return false; }
  });
  const [hasStoredHistory, setHasStoredHistory] = useState(() => {
    try { return Boolean(window.localStorage.getItem(HISTORY_STORAGE_KEY)); }
    catch { return false; }
  });
  const [history, setHistory] = useState<ScanSession[]>(() => {
    try {
      if (window.localStorage.getItem(HISTORY_CONSENT_KEY) !== 'yes') return [];
      return parseScanHistory(window.localStorage.getItem(HISTORY_STORAGE_KEY));
    } catch { return []; }
  });

  useEffect(() => {
    let active = true;
    initLocalDrugDb().then((result) => {
      if (!active) return;
      setLocalCatalog(result.catalog);
      setStorageEngine(result.storageEngine);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!persistHistory) return;
    try {
      if (history.length > 0) {
        window.localStorage.setItem(HISTORY_STORAGE_KEY, serializeScanHistory(history));
        setHasStoredHistory(true);
      } else {
        window.localStorage.removeItem(HISTORY_STORAGE_KEY);
        setHasStoredHistory(false);
      }
    } catch { /* Browser storage may be unavailable */ }
  }, [history, persistHistory]);
  const handlePersistHistoryChange = (enabled: boolean) => {
    try {
      if (enabled) {
        window.localStorage.setItem(HISTORY_CONSENT_KEY, 'yes');
        if (history.length > 0) {
          window.localStorage.setItem(HISTORY_STORAGE_KEY, serializeScanHistory(history));
        } else {
          window.localStorage.removeItem(HISTORY_STORAGE_KEY);
        }
        setHasStoredHistory(history.length > 0);
      } else {
        window.localStorage.removeItem(HISTORY_CONSENT_KEY);
        window.localStorage.removeItem(HISTORY_STORAGE_KEY);
        setHasStoredHistory(false);
      }
      setPersistHistory(enabled);
    } catch { setErrorMessage('ذخیره‌سازی مرورگر در این دستگاه قابل استفاده نیست.'); }
  };

  // Always combine AI-returned interactions with deterministic local clinical interaction rules
  const interactions = useMemo(() => {
    const localRules = evaluateLocalInteractions(medications);
    return mergeInteractions(aiInteractions, localRules);
  }, [medications, aiInteractions]);

  const riskSummary = useMemo(
    () => summarizePrescriptionRisk(medications, [
      ...interactions,
      ...evaluateDrugDiseaseInteractions(medications, patientConditions),
      ...evaluateDuplicateTherapies(medications),
      ...evaluateMultiDrugAlerts(medications),
    ]),
    [medications, interactions, patientConditions]
  );

  const selectedMedication = useMemo(
    () => medications.find((m) => m.id === selectedMedicationId) ?? medications[0] ?? null,
    [medications, selectedMedicationId]
  );

  const saveSessionToHistory = (
    meds: MedicationItem[],
    combinedInteractions: DrugInteraction[],
    sourceType: SourceType,
    summary: string,
    previewUrl?: string | null,
    conditions: PatientCondition[] = patientConditions
  ) => {
    if (meds.length === 0) return;
    const title = meds
      .slice(0, 3)
      .map((m) => `${m.persianName} ${m.strength}`)
      .join(' · ');

    const newSession: ScanSession = {
      id: `session-${Date.now()}`,
      title: meds.length > 3 ? `${title} و ...` : title,
      timestamp: new Date().toISOString(),
      sourceType,
      previewImageUrl: previewUrl && !previewUrl.startsWith('data:') ? previewUrl : undefined,
      medications: meds,
      interactions: combinedInteractions,
      patientConditions: conditions,
      clinicalSummary: summary,
    };

    setActiveSessionId(newSession.id);
    setHistory((prev) => [newSession, ...prev].slice(0, 15));
  };

  const applyAnalyzedResult = (
    payload: AnalyzeResponsePayload,
    mergeWithExisting: boolean,
    previewUrl?: string | null
  ) => {
    const incomingMeds = payload.medications ?? [];
    if (incomingMeds.length === 0) {
      setErrorMessage(
        payload.clinicalSummary ||
          'هیچ داروی قابل‌خوانشی در تصویر یا ورودی شناسایی نشد. لطفاً با نور مناسب‌تر و تمرکز واضح‌تر مجدداً تلاش کنید.'
      );
      return;
    }

    const nextMeds = mergeWithExisting
      ? mergeScannedMedications(medications, incomingMeds)
      : incomingMeds;

    const nextAiInteractions = mergeWithExisting
      ? mergeInteractions(payload.interactions ?? [], aiInteractions)
      : payload.interactions ?? [];

    const combined = mergeInteractions(nextAiInteractions, evaluateLocalInteractions(nextMeds));

    setMedications(nextMeds);
    if (!mergeWithExisting) setPatientConditions([]);
    setAiInteractions(nextAiInteractions);
    setClinicalSummary(payload.clinicalSummary || '');
    setSelectedMedicationId(incomingMeds[0].id);
    if (previewUrl !== undefined) {
      setPreviewImageUrl(previewUrl);
    }
    setErrorMessage(null);
    setInfoNotice(null);

    // Never make unverified AI output part of the offline clinical formulary.
    // Pending pharmacist review must be explicit and backed by provenance.

    saveSessionToHistory(
      nextMeds,
      combined,
      payload.detectedSourceType,
      payload.clinicalSummary || '',
      previewUrl,
      mergeWithExisting ? patientConditions : []
    );
  };

  const handleSelectLocalDrug = (
    drug: FormularyDrugRecord,
    options?: { openMonograph?: boolean; noticeText?: string }
  ) => {
    setErrorMessage(null);
    const asMed: MedicationItem = {
      ...drug,
      sourceType: 'manual',
      verificationStatus: 'unverified-legacy',
    };
    const nextMeds = mergeScannedMedications(medications, [asMed]);
    const matchedInNext =
      nextMeds.find(
        (m) =>
          m.genericName.toLowerCase() === drug.genericName.toLowerCase() &&
          m.strength.toLowerCase() === drug.strength.toLowerCase()
      ) ?? asMed;

    const combined = mergeInteractions(aiInteractions, evaluateLocalInteractions(nextMeds));
    setMedications(nextMeds);
    setSelectedMedicationId(matchedInNext.id);
    setInfoNotice(
      options?.noticeText ??
        `اطلاعات «${drug.persianName} (${drug.genericName})» از دیتابیس محلی آفلاین بارگذاری شد.`
    );
    setClinicalSummary(
      `نسخه فعال شامل ${nextMeds.length} قلم دارو است و تداخل‌های دارویی به‌صورت آفلاین بررسی شدند.`
    );

    if (options?.openMonograph) {
      setActiveTab('monograph');
    }

    saveSessionToHistory(
      nextMeds,
      combined,
      'manual',
      `استعلام آفلاین: ${drug.persianName} ${drug.strength}`
    );
  };

  const handleAddMultipleLocalDrugs = (drugs: FormularyDrugRecord[]) => {
    if (drugs.length === 0) return;
    setErrorMessage(null);
    const incoming: MedicationItem[] = drugs.map((drug) => ({
      ...drug,
      sourceType: 'manual',
      verificationStatus: 'unverified-legacy',
    }));
    const nextMeds = mergeScannedMedications(medications, incoming);
    const combined = mergeInteractions(aiInteractions, evaluateLocalInteractions(nextMeds));
    setMedications(nextMeds);
    setSelectedMedicationId(nextMeds[nextMeds.length - 1]?.id ?? incoming[0].id);
    setInfoNotice(
      `${drugs.length} قلم دارو به‌صورت همزمان به نسخه فعال اضافه و تداخل‌های محلی بررسی شدند.`
    );
    setClinicalSummary(
      `نسخه فعال شامل ${nextMeds.length} قلم دارو است و تداخل‌های دارویی به‌صورت آفلاین بررسی شدند.`
    );
    saveSessionToHistory(
      nextMeds,
      combined,
      'manual',
      `شناسایی همزمان: ${drugs.length} قلم دارو`
    );
  };

  // Local decoding yields candidates only. Multiple images/barcodes retain individual rows;
  // no result is automatically added to a prescription and unsupported formats are reported.
  const scanLocalImages = async (files: Array<{ dataUrl: string; mimeType: string }>) => {
    if (files.length === 0) return;
    setErrorMessage(null);
    setInfoNotice(null);
    setIsAnalyzing(true);
    setBatchProgress({ current: 1, total: files.length });
    let failed = 0;
    let skippedCodes = 0;
    const codes = new Set<string>();
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setBatchProgress({ current: i + 1, total: files.length });
        setPreviewImageUrl(file.dataUrl);
        try {
          const values = await readLocalImageBarcodes(file.dataUrl);
          if (!values.length) failed++;
          for (const value of values) {
            // Batch parsing accepts isolated numeric GTIN candidates only; structured
            // codes should be reviewed in the existing dedicated barcode input.
            if (/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(value)) codes.add(value);
            else skippedCodes++;
          }
        } catch { failed++; }
      }
      if (!codes.size) {
        setErrorMessage('بارکد عددی قابل بررسی یافت نشد؛ کد یا مشخصات محصول را در بخش شناسایی دستی بررسی کنید.');
        return;
      }
      resetIdentificationInput();
      const values = Array.from(codes);
      if (values.length === 1) setIdentificationBarcode(values[0]);
      else setIdentificationBatch(values.join('\n'));
      setIdentificationNotice('شناسایی آزمایشی محلی: ' + values.length + ' کد یکتا برای بازبینی؛ هیچ قلمی خودکار افزوده نشد.'
        + (failed ? ' تصاویر بدون نتیجه: ' + failed + '.' : '')
        + (skippedCodes ? ' کد ساختاریافته یا نامعتبر برای ورود دستی: ' + skippedCodes + '.' : ''));
      setActiveTab('identify');
    } finally {
      setBatchProgress(null);
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeImageFile = async (
    imageBase64: string,
    mimeType: string,
    previewUrl: string
  ) => {
    if (LOCAL_ENGINE_V2) {
      const dataUrl = imageBase64.startsWith('data:') ? imageBase64 : 'data:' + mimeType + ';base64,' + imageBase64;
      await scanLocalImages([{dataUrl, mimeType}]);
      return;
    }
    if (!CLOUD_AI_ENABLED) {
      setErrorMessage('ارسال تصویر ابری و موتور آزمایشی محلی غیرفعال است؛ از شناسایی دستی استفاده کنید.');
      return;
    }
    if (!aiDisclosureAccepted) {
      setErrorMessage('پیش از ارسال نسخه یا تصویر به سرویس هوش مصنوعی، اطلاع‌رسانی پردازش ابری را تأیید کنید.');
      return;
    }
    setErrorMessage(null);
    setInfoNotice(null);
    setPreviewImageUrl(previewUrl);
    setIsAnalyzing(true);
    setBatchProgress(null);

    try {
      const response = await fetch('/api/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-pharmaai-access-token': accessToken },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          scanMode,
          existingDrugNames: medications.map((m) => `${m.genericName} ${m.strength}`),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'خطا در تحلیل تصویر نسخه یا جلد دارو.');
      }

      const shouldMerge = scanMode === 'box' && medications.length > 0;
      applyAnalyzedResult(data as AnalyzeResponsePayload, shouldMerge, previewUrl);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'ارتباط با سرور تحلیل تصویر برقرار نشد.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeMultipleImages = async (
    files: Array<{ dataUrl: string; mimeType: string }>
  ) => {
    if (files.length === 0) return;
    if (LOCAL_ENGINE_V2) {
      await scanLocalImages(files);
      return;
    }
    if (!CLOUD_AI_ENABLED) {
      setErrorMessage('ارسال تصاویر ابری و موتور آزمایشی محلی غیرفعال است؛ از شناسایی دستی همزمان استفاده کنید.');
      return;
    }
    if (!aiDisclosureAccepted) {
      setErrorMessage('پیش از ارسال تصاویر به سرویس هوش مصنوعی، اطلاع‌رسانی پردازش ابری را تأیید کنید.');
      return;
    }
    setErrorMessage(null);
    setInfoNotice(null);
    setIsAnalyzing(true);
    setBatchProgress({ current: 1, total: files.length });

    let runningMeds = [...medications];
    let runningAiInteractions = [...aiInteractions];
    let successImages = 0;
    let failedImages = 0;
    let lastPreview = files[0].dataUrl;
    let lastSource: SourceType = scanMode === 'box' ? 'box' : 'prescription';

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        lastPreview = file.dataUrl;
        setPreviewImageUrl(file.dataUrl);
        setBatchProgress({ current: i + 1, total: files.length });

        try {
          const response = await fetch('/api/analyze-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-pharmaai-access-token': accessToken },
            body: JSON.stringify({
              imageBase64: file.dataUrl,
              mimeType: file.mimeType,
              scanMode,
              existingDrugNames: runningMeds.map((m) => `${m.genericName} ${m.strength}`),
            }),
          });
          const data = (await response.json()) as AnalyzeResponsePayload & { error?: string };
          if (!response.ok) {
            failedImages++;
            continue;
          }
          const incomingMeds = data.medications ?? [];
          if (incomingMeds.length === 0) {
            failedImages++;
            continue;
          }
          runningMeds = mergeScannedMedications(runningMeds, incomingMeds);
          runningAiInteractions = mergeInteractions(
            data.interactions ?? [],
            runningAiInteractions
          );
          lastSource = data.detectedSourceType ?? lastSource;
          successImages++;
        } catch {
          failedImages++;
        }
      }

      if (successImages > 0) {
        const combined = mergeInteractions(
          runningAiInteractions,
          evaluateLocalInteractions(runningMeds)
        );
        const summary = `تشخیص همزمان ${successImages} تصویر تکمیل شد (${runningMeds.length} قلم در نسخه فعال).${failedImages > 0 ? ` ${failedImages} تصویر قابل‌خوانش نبود.` : ''}`;
        setMedications(runningMeds);
        setAiInteractions(runningAiInteractions);
        setSelectedMedicationId(runningMeds[0]?.id ?? null);
        setClinicalSummary(summary);
        setInfoNotice(summary);
        saveSessionToHistory(runningMeds, combined, lastSource, summary, lastPreview);
      } else {
        setErrorMessage('هیچ داروی قابل‌خوانشی در تصاویر انتخاب‌شده شناسایی نشد.');
      }
    } finally {
      setBatchProgress(null);
      setIsAnalyzing(false);
    }
  };

  const handleAddManualDrug = async (query: string) => {
    setErrorMessage(null);
    setInfoNotice(null);
    resetIdentificationInput();
    setIdentificationQuery(query.trim());
    setActiveTab('identify');
  };

  const handleLoadSampleCase = (sample: SampleCase, mergeWithActive: boolean) => {
    setErrorMessage(null);
    const nextMeds = mergeWithActive
      ? mergeScannedMedications(medications, sample.medications)
      : sample.medications;

    const nextLocalInteractions = evaluateLocalInteractions(nextMeds);
    const nextAi = mergeWithActive
      ? mergeInteractions(sample.interactions, aiInteractions)
      : sample.interactions;
    const combined = mergeInteractions(nextAi, nextLocalInteractions);

    setMedications(nextMeds);
    if (!mergeWithActive) setPatientConditions([]);
    setAiInteractions(nextAi);
    setPreviewImageUrl(sample.previewImageUrl);
    setClinicalSummary(
      mergeWithActive
        ? `اقلام جدید با نسخه فعال ادغام شدند. تعداد کل ${nextMeds.length} قلم دارو از نظر تداخل‌های دارویی بررسی شد.`
        : sample.clinicalSummary
    );
    setSelectedMedicationId(sample.medications[0]?.id ?? nextMeds[0]?.id ?? null);

    saveSessionToHistory(
      nextMeds,
      combined,
      sample.sourceType,
      sample.clinicalSummary,
      sample.previewImageUrl,
      mergeWithActive ? patientConditions : []
    );
  };

  const handlePatientConditionsChange = (conditions: PatientCondition[]) => {
    setPatientConditions(conditions);
    setHistory(prev => updateActiveSession(prev, activeSessionId, session => ({
      ...session,
      patientConditions: conditions,
    })));
  };

  const handleRemoveMedication = (id: string) => {
    const remaining = medications.filter((m) => m.id !== id);
    setMedications(remaining);
    setActiveSessionId(null);
    if (!remaining.length) setPatientConditions([]);
    if (selectedMedicationId === id) {
      setSelectedMedicationId(remaining[0]?.id ?? null);
    }
    // AI interactions reference the previous prescription snapshot.
    // They must be invalidated whenever any medication is removed.
    setAiInteractions([]);
    setClinicalSummary('فهرست داروها تغییر کرد؛ تحلیل قبلی AI باطل شد. تداخل‌ها باید دوباره بررسی شوند.');
  };

  const handleUpdateDosingSchedule = (id: string, schedule: string) => {
    const updatedMeds = updateMedicationDosingSchedule(medications, id, schedule);
    setMedications(updatedMeds);
    setHistory(prev => updateActiveSession(prev, activeSessionId, session => ({
      ...session,
      medications: updateMedicationDosingSchedule(session.medications, id, schedule),
    })));
  };

  const handleStartNewPrescription = () => {
    resetIdentificationInput();
    setMedications([]);
    setActiveSessionId(null);
    setPatientConditions([]);
    setAiInteractions([]);
    setSelectedMedicationId(null);
    setPreviewImageUrl(null);
    setClinicalSummary('');
    setErrorMessage(null);
    setInfoNotice(null);
    setActiveTab('scanner');
  };

  const handleRecheckInteractionsWithAi = async () => {
    if (medications.length < 2) return;
    setErrorMessage(null);
    setIsCheckingInteractions(true);
    try {
      const known = evaluateLocalInteractions(medications);
      setAiInteractions([]);
      setClinicalSummary('غربالگری قواعد محلی: ' + known.length + ' تداخل ثبت‌شده. نبود نتیجه به معنی نبود تداخل نیست؛ بررسی مرجع جامع ضروری است.');
    } finally {
      setIsCheckingInteractions(false);
    }
  };

  const handleReopenSession = (session: ScanSession) => {
    setActiveSessionId(session.id);
    setMedications(session.medications);
    const restored = restoreConditions(session.patientConditions);
    setPatientConditions(restored);
    setInfoNotice(null);
    setAiInteractions(session.interactions);
    setSelectedMedicationId(session.medications[0]?.id ?? null);
    setPreviewImageUrl(session.previewImageUrl ?? null);
    setClinicalSummary(session.clinicalSummary ?? '');
    setErrorMessage(null);
    setActiveTab('scanner');
  };

  const handleDeleteSession = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
      setHasStoredHistory(false);
    } catch { /* Browser storage may be blocked */ }
  };

  const handlePrintReport = (mode: PrintReportMode) => {
    flushSync(() => {
      setPrintMode(mode);
    });
    window.print();
  };

  if (accessChecking || (accessRequired && !accessGranted)) {
    return (
      <div dir="rtl" className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">دسترسی داروساز به PharmaAI</h1>
          {accessChecking ? (
            <p className="mt-5 text-sm text-slate-600">در حال بررسی وضعیت اتصال امن...</p>
          ) : (
            <form onSubmit={handleAccessVerify} className="mt-5 space-y-4">
              <p className="text-sm text-slate-600">رمز دسترسی تعریف‌شده در تنظیمات سرور را وارد کنید. رمز فقط در حافظه این صفحه نگهداری می‌شود.</p>
              <label className="block text-sm font-semibold text-slate-700" htmlFor="operator-token">رمز دسترسی داروخانه</label>
              <input id="operator-token" type="password" autoComplete="off" required
                value={accessEntry} onChange={(event) => setAccessEntry(event.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-left" dir="ltr" />
              {accessError && <p role="alert" className="text-sm text-red-700">{accessError}</p>}
              <button type="submit" disabled={accessBusy} className="w-full rounded-xl bg-teal-700 px-4 py-3 font-bold text-white disabled:opacity-50">
                {accessBusy ? 'در حال بررسی...' : 'ورود به پنل'}
              </button>
            </form>
          )}
        </section>
      </div>
    );
  }

  return (
    <div dir={dir} className="min-h-screen bg-slate-50 pb-20 text-slate-900 print:bg-white print:pb-0 md:pb-10">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onStartNewPrescription={handleStartNewPrescription}
        medicationCount={medications.length}
        majorInteractionCount={riskSummary.majorCount}
        historyCount={history.length}
        formularyCount={localCatalog.length}
        packageCount={Number(import.meta.env.VITE_PACKAGE_COUNT)}
      />

      {accessRequired && (
        <div className="no-print mx-auto max-w-[1380px] px-4 pt-3" dir="rtl">
          <button type="button" disabled={isAnalyzing || isCheckingInteractions} onClick={() => {
            setAccessGranted(false);
            setAccessToken('');
            setAiDisclosureAccepted(false);
            handleStartNewPrescription();
          }} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
            قفل‌کردن پنل
          </button>
        </div>
      )}
      <section dir="rtl" className="no-print mx-auto max-w-[1380px] px-4 pt-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-slate-800">
          <label className="flex items-center gap-2 font-semibold">
            <input type="checkbox" checked={aiDisclosureAccepted} disabled={!CLOUD_AI_ENABLED || isAnalyzing || isCheckingInteractions}
              onChange={(event) => setAiDisclosureAccepted(event.target.checked)}
              className="h-4 w-4 accent-teal-700" />
            اطلاع‌رسانی پردازش ابری را خوانده‌ام
          </label>
          <p className="mt-1 text-xs leading-6">
            {!CLOUD_AI_ENABLED && 'ارسال ابری در این نسخه غیرفعال است. '}
            {LOCAL_ENGINE_V2 ? 'بارکدخوان آزمایشی محلی فعال است و داده را به سرویس ابری نمی‌فرستد. ' : 'بارکدخوان آزمایشی محلی غیرفعال است؛ شناسایی دستی در دسترس است. '}
            هنگام استفاده از تحلیل هوش مصنوعی، تصویر نسخه یا نام داروها به سرویس Gemini ارسال می‌شود.
            پیش از اسکن، نام، شماره تماس و سایر مشخصات هویتی بیمار را حذف کنید.
            این گزینه فقط برای نشست جاری است و تأیید رضایت بیمار یا مجوز حقوقی محسوب نمی‌شود.
          </p>
        </div>
      </section>
      <main className="no-print mx-auto max-w-[1380px] px-4 pt-6 sm:px-6 lg:px-8">
        {activeTab === 'scanner' && (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              {medications.length > 0 && (
                <PrescriptionBasket
                  medications={medications}
                  interactions={interactions}
                  riskSummary={riskSummary}
                  selectedMedicationId={selectedMedication?.id ?? null}
                  clinicalSummary={clinicalSummary}
                  onSelectMedication={setSelectedMedicationId}
                  onRemoveMedication={handleRemoveMedication}
                  onUpdateDosingSchedule={handleUpdateDosingSchedule}
                  onOpenInteractionsTab={() => setActiveTab('interactions')}
                  onPrintFullReport={() => handlePrintReport('full')}
                />
              )}

              <CameraScannerPanel
                scanMode={scanMode}
                onScanModeChange={setScanMode}
                isAnalyzing={isAnalyzing}
                batchProgress={batchProgress}
                previewImageUrl={previewImageUrl}
                errorMessage={errorMessage}
                infoNotice={patientConditions.includes(LEGACY_GI) ? GI_REVIEW_FA : infoNotice}
                localCatalog={localCatalog}
                onAnalyzeImageFile={handleAnalyzeImageFile}
                onAnalyzeMultipleImages={handleAnalyzeMultipleImages}
                onAddManualDrug={handleAddManualDrug}
                onSelectLocalDrug={(drug) => handleSelectLocalDrug(drug)}
                onOpenFormulary={() => setActiveTab('formulary')}
                onOpenIdentify={() => { resetIdentificationInput(); setActiveTab('identify'); }}
                onLoadSampleCase={handleLoadSampleCase}
                hasActiveMedications={medications.length > 0}
              />

              {medications.length === 0 && (
                <PrescriptionBasket
                  medications={medications}
                  interactions={interactions}
                  riskSummary={riskSummary}
                  selectedMedicationId={selectedMedication?.id ?? null}
                  clinicalSummary={clinicalSummary}
                  onSelectMedication={setSelectedMedicationId}
                  onRemoveMedication={handleRemoveMedication}
                  onUpdateDosingSchedule={handleUpdateDosingSchedule}
                  onOpenInteractionsTab={() => setActiveTab('interactions')}
                  onPrintFullReport={() => handlePrintReport('full')}
                />
              )}
            </div>

            <div className="lg:col-span-7">
              <ClinicalMonographView
                medication={selectedMedication}
                allInteractions={interactions}
                onUpdateDosingSchedule={handleUpdateDosingSchedule}
                onOpenInteractionsTab={() => setActiveTab('interactions')}
                onPrintMonograph={() => handlePrintReport('monograph')}
                onPrintFullReport={() => handlePrintReport('full')}
              />
            </div>
          </div>
        )}

        {activeTab === 'identify' && (
          <Suspense fallback={<p role="status">{dir === 'rtl' ? 'در حال بارگذاری…' : 'Loading…'}</p>}>
            <DrugIdentificationView
              initialQuery={identificationQuery}
              initialBarcode={identificationBarcode}
              initialBatch={identificationBatch}
              initialNotice={identificationNotice}
              localOcrEnabled={LOCAL_ENGINE_V2}
              accessToken={accessToken}
              activeMedications={medications}
              onAddFormularyDrug={(drug) => handleSelectLocalDrug(drug)}
              onAddMultipleFormularyDrugs={handleAddMultipleLocalDrugs}
              onInspectFormularyDrug={(drug) =>
                handleSelectLocalDrug(drug, { openMonograph: true })
              }
            />
          </Suspense>
        )}

        {activeTab === 'formulary' && (
          <Suspense fallback={<p role="status">{dir === 'rtl' ? 'در حال بارگذاری…' : 'Loading…'}</p>}>
            <LocalFormularyView
              catalog={localCatalog}
              storageEngine={storageEngine}
              activeMedications={medications}
              onAddDrugToPrescription={(drug) => handleSelectLocalDrug(drug)}
              onInspectDrugMonograph={(drug) =>
                handleSelectLocalDrug(drug, { openMonograph: true })
              }
            />
          </Suspense>
        )}

        {activeTab === 'monograph' && (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <PrescriptionBasket
                medications={medications}
                interactions={interactions}
                riskSummary={riskSummary}
                selectedMedicationId={selectedMedication?.id ?? null}
                clinicalSummary={clinicalSummary}
                onSelectMedication={setSelectedMedicationId}
                onRemoveMedication={handleRemoveMedication}
                onUpdateDosingSchedule={handleUpdateDosingSchedule}
                onOpenInteractionsTab={() => setActiveTab('interactions')}
                onPrintFullReport={() => handlePrintReport('full')}
              />
            </div>
            <div className="lg:col-span-8">
              <ClinicalMonographView
                medication={selectedMedication}
                allInteractions={interactions}
                onUpdateDosingSchedule={handleUpdateDosingSchedule}
                onOpenInteractionsTab={() => setActiveTab('interactions')}
                onPrintMonograph={() => handlePrintReport('monograph')}
                onPrintFullReport={() => handlePrintReport('full')}
              />
            </div>
          </div>
        )}

        {activeTab === 'interactions' && (
          <div className="space-y-6">
            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {errorMessage}
              </div>
            )}
            <InteractionMatrixView
              medications={medications}
              interactions={interactions}
              conditions={patientConditions}
              onConditionsChange={handlePatientConditionsChange}
              isChecking={isCheckingInteractions}
              onRecheckWithAi={handleRecheckInteractionsWithAi}
              onPrintFullReport={() => handlePrintReport('full')}
            />
          </div>
        )}

        {activeTab === 'guides' && <ClinicalGuidesView />}

        {activeTab === 'history' && (
          <HistoryView
            sessions={history}
            onReopenSession={handleReopenSession}
            onDeleteSession={handleDeleteSession}
            onClearHistory={handleClearHistory}
            persistHistory={persistHistory}
            hasStoredHistory={hasStoredHistory}
            onPersistHistoryChange={handlePersistHistoryChange}
          />
        )}
      </main>

      <ClinicalPrintReport
        mode={printMode}
        medications={medications}
        selectedMedication={selectedMedication}
        interactions={interactions}
        patientConditions={patientConditions}
        riskSummary={riskSummary}
        clinicalSummary={clinicalSummary}
      />

      <footer className="no-print mx-auto mt-10 max-w-[1380px] border-t border-slate-200/70 px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-8">
        <p>{t.footer}</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}
