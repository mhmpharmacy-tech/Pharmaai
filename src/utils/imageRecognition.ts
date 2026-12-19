import type { AnalyzeResponsePayload, MedicationItem, ScanMode } from '../types/pharmacy';
import { matchIranianPackage, type ObservedPackageText } from './iranPackageMatching';
import { phraseOnSameLine, reconcileReceiptDrugText, strengthOnSameLine, type ReceiptTextEvidence } from './receiptDrugNames';

const MAX_ITEMS = 40;
type ImageSource = 'prescription' | 'box';

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : {};
}

function read(value: unknown, limit: number): string {
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

function quality(value: unknown): 'clear' | 'partial' | 'unreadable' {
  return value === 'clear' || value === 'unreadable' ? value : 'partial';
}

function receipt(value: unknown): ReceiptTextEvidence {
  const v = object(value);
  return {
    visibleLine: read(v.visibleLine, 350),
    visibleDrugName: read(v.visibleDrugName, 140),
    visibleStrength: read(v.visibleStrength, 60),
    visibleDosageForm: read(v.visibleDosageForm, 50),
    visibleRegimen: read(v.visibleRegimen, 100),
    readability: quality(v.readability),
  };
}

function packageText(value: unknown): ObservedPackageText {
  const v = object(value);
  const visibleText = Array.isArray(v.visibleText)
    ? v.visibleText.slice(0, 16).map((text) => read(text, 160)).filter(Boolean)
    : [];
  function visible(field: string, isStrength = false): string {
    const candidate = read(v[field], 120);
    const verify = isStrength ? strengthOnSameLine : phraseOnSameLine;
    return candidate && visibleText.some((line) => verify(line, candidate)) ? candidate : '';
  }
  return {
    brand: visible('brand'),
    generic: visible('generic'),
    manufacturer: visible('manufacturer'),
    strength: visible('strength', true),
    dosageForm: visible('dosageForm'),
    irc: visible('irc'),
    gtin: visible('gtin'),
    visibleText,
    visualQuality: quality(v.visualQuality),
  };
}

function scanItem(id: string, sourceType: ImageSource): MedicationItem {
  return {
    id, sourceType, verificationStatus: 'unverified-ai',
    persianName: '', genericName: '', strength: '', dosageForm: '', therapeuticClass: '',
    dosing: { adultDose: '', pediatricDose: '', maxDailyDose: '', renalHepaticAdjustment: '' },
    safety: { criticalWarnings: [], pregnancyLactation: '', commonSideEffects: [], monitoring: [] },
    usage: { withFood: '', timing: '', dosageFormsAndVariations: [], patientCounseling: [], missedDose: '' },
  };
}

/** Strictly project per-item OCR evidence; ignore all model-proposed clinical fields and IDs. */
export function reconcileImageRecognition(raw: unknown, mode: ScanMode, batchId: string): AnalyzeResponsePayload {
  const payload = object(raw);
  if (!Array.isArray(payload.observations)) throw new Error('INVALID_IMAGE_RECOGNITION_RESPONSE');
  const observations = payload.observations;
  const medications: MedicationItem[] = [];
  let candidates = 0;
  let unsupported = 0;
  for (const [index, rawObservation] of observations.slice(0, MAX_ITEMS).entries()) {
    const observation = object(rawObservation);
    const kind = observation.kind;
    if ((kind !== 'prescription' && kind !== 'box') || (mode !== 'auto' && mode !== kind)) {
      unsupported++;
      continue;
    }
    const med = scanItem(`${batchId}-${index + 1}`, kind);
    if (kind === 'prescription') {
      const evidence = receipt(observation.receiptEvidence);
      const resolution = reconcileReceiptDrugText(evidence);
      med.persianName = resolution.observedName || 'نام دارو روی نسخه خوانا نیست';
      med.genericName = resolution.genericName ?? '';
      med.strength = resolution.explicitStrength ?? '';
      med.dosageForm = resolution.visibleDosageForm ?? '';
      med.receiptEvidence = evidence;
      med.receiptResolution = resolution;
      if (resolution.status === 'name-candidate') candidates++;
    } else {
      const evidence = packageText(observation.packagingEvidence);
      const resolution = matchIranianPackage(evidence);
      med.persianName = evidence.brand || evidence.generic || 'نام دارو روی بسته خوانا نیست';
      med.dosageForm = evidence.dosageForm ?? '';
      med.packagingEvidence = evidence;
      med.packagingResolution = resolution;
      if (resolution.status === 'catalog-candidate') {
        med.genericName = resolution.genericName ?? '';
        med.strength = evidence.strength ?? '';
        med.brandName = evidence.brand;
        candidates++;
      }
    }
    medications.push(med);
  }
  const detectedSourceType = mode === 'auto'
    ? medications.length > 0 && medications.every((m) => m.sourceType === 'box') ? 'box' : 'prescription'
    : mode;
  const review = medications.length - candidates;
  let clinicalSummary = medications.length
    ? `${medications.length} قلم: ${candidates} تطبیق پیشنهادی و ${review} نیازمند بررسی. هر قلم را با تصویر مقایسه کنید؛ این نتیجه تأیید هویت یا دستور مصرف نیست.`
    : 'در این حالت هیچ قلم دارویی خوانده نشد. تصویر واضح‌تر یا حالت دیگر اسکن را امتحان کنید.';
  if (unsupported) clinicalSummary += ` ${unsupported} مورد با نوع ورودی سازگار نبود یا معتبر نبود.`;
  if (observations.length > MAX_ITEMS) clinicalSummary += ' بخشی از نتایج نمایش داده نشد؛ تصویر را به چند اسکن کوچک‌تر تقسیم کنید.';
  return { detectedSourceType, clinicalSummary, medications, interactions: [] };
}
