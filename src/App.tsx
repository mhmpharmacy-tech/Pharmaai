import { useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { CameraScannerPanel } from './components/CameraScannerPanel';
import { ClinicalGuidesView } from './components/ClinicalGuidesView';
import { ClinicalMonographView } from './components/ClinicalMonographView';
import {
  ClinicalPrintReport,
  type PrintReportMode,
} from './components/ClinicalPrintReport';
import { DrugIdentificationView } from './components/DrugIdentificationView';
import { HistoryView } from './components/HistoryView';
import { InteractionMatrixView } from './components/InteractionMatrixView';
import { LocalFormularyView } from './components/LocalFormularyView';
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
  ScanMode,
  ScanSession,
  SourceType,
  WorkspaceTab,
} from './types/pharmacy';
import {
  initLocalDrugDb,
} from './utils/localDrugDb';
import { findBestLocalDrugMatch } from './utils/localDrugSearch';
import {
  evaluateLocalInteractions,
  mergeInteractions,
  mergeScannedMedications,
  parseScanHistory,
  serializeScanHistory,
  summarizePrescriptionRisk,
  updateMedicationDosingSchedule,
} from './utils/pharmacyLogic';

import { LanguageProvider, useLanguage } from './i18n/LanguageContext';

const HISTORY_STORAGE_KEY = 'daruyar_scan_history_v1';

function AppShell() {
  const { dir, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('scanner');
  const [scanMode, setScanMode] = useState<ScanMode>('prescription');
  const [printMode, setPrintMode] = useState<PrintReportMode>('full');

  const [medications, setMedications] = useState<MedicationItem[]>([]);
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

  const [history, setHistory] = useState<ScanSession[]>(() => {
    try {
      return parseScanHistory(window.localStorage.getItem(HISTORY_STORAGE_KEY));
    } catch {
      return [];
    }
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
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, serializeScanHistory(history));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [history]);

  // Always combine AI-returned interactions with deterministic local clinical interaction rules
  const interactions = useMemo(() => {
    const localRules = evaluateLocalInteractions(medications);
    return mergeInteractions(aiInteractions, localRules);
  }, [medications, aiInteractions]);

  const riskSummary = useMemo(
    () => summarizePrescriptionRisk(medications, interactions),
    [medications, interactions]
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
    previewUrl?: string | null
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
      clinicalSummary: summary,
    };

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
      previewUrl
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

  const handleAnalyzeImageFile = async (
    imageBase64: string,
    mimeType: string,
    previewUrl: string
  ) => {
    setErrorMessage(null);
    setInfoNotice(null);
    setPreviewImageUrl(previewUrl);
    setIsAnalyzing(true);
    setBatchProgress(null);

    try {
      const response = await fetch('/api/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
            headers: { 'Content-Type': 'application/json' },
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

    const localMatch = findBestLocalDrugMatch(localCatalog, query);

    // Offline-first resolution when browser has no network connection
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (localMatch) {
        handleSelectLocalDrug(localMatch, {
          noticeText: `حالت آفلاین: «${localMatch.persianName}» از دیتابیس محلی IndexedDB بازیابی شد.`,
        });
      } else {
        setErrorMessage(
          `اتصال اینترنت برقرار نیست و داروی «${query}» در بانک محلی آفلاین یافت نشد. می‌توانید فهرست بانک دارویی آفلاین را جستجو کنید.`
        );
      }
      return;
    }

    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze-drugs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          existingDrugNames: medications.map((m) => `${m.genericName} ${m.strength}`),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'خطا در دریافت اطلاعات دارو.');
      }

      applyAnalyzedResult(data as AnalyzeResponsePayload, medications.length > 0);
    } catch (err) {
      if (localMatch) {
        handleSelectLocalDrug(localMatch, {
          noticeText: `عدم دسترسی به سرویس آنلاین؛ اطلاعات «${localMatch.persianName}» از دیتابیس محلی آفلاین بارگذاری شد.`,
        });
      } else {
        setErrorMessage(
          err instanceof Error ? err.message : 'خطا در استعلام اطلاعات دارو از سرور.'
        );
      }
    } finally {
      setIsAnalyzing(false);
    }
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
      sample.previewImageUrl
    );
  };

  const handleRemoveMedication = (id: string) => {
    const remaining = medications.filter((m) => m.id !== id);
    setMedications(remaining);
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
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const latest = prev[0];
      const matchesLatest = latest.medications.some((m) => m.id === id);
      if (!matchesLatest) return prev;
      return [
        {
          ...latest,
          medications: updateMedicationDosingSchedule(latest.medications, id, schedule),
        },
        ...prev.slice(1),
      ];
    });
  };

  const handleStartNewPrescription = () => {
    setMedications([]);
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
      const response = await fetch('/api/check-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          drugNames: medications.map((m) => `${m.genericName} ${m.strength} (${m.persianName})`),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'خطا در تحلیل تداخل‌های دارویی.');
      }
      if (Array.isArray(data.interactions)) {
        setAiInteractions(data.interactions);
      }
      if (typeof data.clinicalSummary === 'string' && data.clinicalSummary.trim()) {
        setClinicalSummary(data.clinicalSummary);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'خطا در ارتباط با سرویس بررسی تداخل‌ها.'
      );
    } finally {
      setIsCheckingInteractions(false);
    }
  };

  const handleReopenSession = (session: ScanSession) => {
    setMedications(session.medications);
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
  };

  const handlePrintReport = (mode: PrintReportMode) => {
    flushSync(() => {
      setPrintMode(mode);
    });
    window.print();
  };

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
      />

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
                infoNotice={infoNotice}
                localCatalog={localCatalog}
                onAnalyzeImageFile={handleAnalyzeImageFile}
                onAnalyzeMultipleImages={handleAnalyzeMultipleImages}
                onAddManualDrug={handleAddManualDrug}
                onSelectLocalDrug={(drug) => handleSelectLocalDrug(drug)}
                onOpenFormulary={() => setActiveTab('formulary')}
                onOpenIdentify={() => setActiveTab('identify')}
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
          <DrugIdentificationView
            activeMedications={medications}
            onAddFormularyDrug={(drug) => handleSelectLocalDrug(drug)}
            onAddMultipleFormularyDrugs={handleAddMultipleLocalDrugs}
            onInspectFormularyDrug={(drug) =>
              handleSelectLocalDrug(drug, { openMonograph: true })
            }
          />
        )}

        {activeTab === 'formulary' && (
          <LocalFormularyView
            catalog={localCatalog}
            storageEngine={storageEngine}
            activeMedications={medications}
            onAddDrugToPrescription={(drug) => handleSelectLocalDrug(drug)}
            onInspectDrugMonograph={(drug) =>
              handleSelectLocalDrug(drug, { openMonograph: true })
            }
          />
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
          />
        )}
      </main>

      <ClinicalPrintReport
        mode={printMode}
        medications={medications}
        selectedMedication={selectedMedication}
        interactions={interactions}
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
