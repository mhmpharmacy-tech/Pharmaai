import type {
  DrugInteraction,
  InteractionSeverity,
  MedicationItem,
  PrescriptionRiskSummary,
  ScanSession,
  SeverityFilter,
} from '../types/pharmacy';
import { LOCAL_INTERACTION_RULES, type InteractionActionLevel, type LocalInteractionRule } from './interactionRules';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

const SEVERITY_RANK: Record<InteractionSeverity, number> = {
  major: 3,
  moderate: 2,
  minor: 1,
};

export const QUICK_DOSING_SCHEDULE_PRESETS: string[] = [
  'هر ۸ ساعت ۱ عدد',
  'هر ۱۲ ساعت ۱ عدد',
  'روزی ۱ عدد صبح',
  'روزی ۱ عدد شب',
  'هر ۶ ساعت ۱ عدد',
  'در صورت نیاز',
];

export function getInteractionRuleCount(): number {
  return LOCAL_INTERACTION_RULES.length;
}

export interface KnownDrugRuleSummary {
  id: string;
  severity: InteractionSeverity;
  actionLevel?: InteractionActionLevel;
  partnerKeywords: string[];
  mechanism: string;
  clinicalEffect: string;
  management: string;
}

export function getActionLevelLabelFa(level?: InteractionActionLevel): string | null {
  switch (level) {
    case 'contraindicated':
      return 'منع مصرف مطلق';
    case 'avoid':
      return 'پرهیز / جایگزینی';
    case 'adjust':
      return 'تنظیم دوز / فاصله';
    case 'monitor':
      return 'نیازمند پایش';
    case 'info':
      return 'اطلاع‌رسانی';
    default:
      return null;
  }
}

function ruleMatchesKeyword(ruleTerms: string[], med: MedicationItem): boolean {
  return medicationMatchesKeywords(med, ruleTerms);
}

/**
 * Returns every deterministic interaction rule matching the selected medication,
 * independent of what else is currently in the prescription basket.
 */
export function getKnownRuleInteractionsForMedication(
  medication: MedicationItem
): KnownDrugRuleSummary[] {
  const results: KnownDrugRuleSummary[] = [];
  for (const rule of LOCAL_INTERACTION_RULES) {
    const inA = ruleMatchesKeyword(rule.groupA, medication);
    const inB = ruleMatchesKeyword(rule.groupB, medication);
    if (!inA && !inB) continue;
    const partnerTerms = inA ? rule.groupB : rule.groupA;
    // Prefer Persian labels where present for concise pharmacist readability
    const persianTerms = partnerTerms.filter((t) => /[\u0600-\u06ff]/.test(t));
    results.push({
      id: rule.id,
      severity: rule.severity,
      actionLevel: rule.actionLevel,
      partnerKeywords: (persianTerms.length > 0 ? persianTerms : partnerTerms).slice(0, 8),
      mechanism: rule.mechanism,
      clinicalEffect: rule.clinicalEffect,
      management: rule.management,
    });
  }
  return results.sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);
}

export function getInteractionRuleActionCounts(): Record<InteractionActionLevel, number> {
  const counts: Record<InteractionActionLevel, number> = {
    contraindicated: 0,
    avoid: 0,
    adjust: 0,
    monitor: 0,
    info: 0,
  };
  for (const rule of LOCAL_INTERACTION_RULES) {
    counts[rule.actionLevel]++;
  }
  return counts;
}

export function searchInteractionRules(
  query: string,
  severity: SeverityFilter = 'all',
  actionLevelFilter: InteractionActionLevel | 'all' = 'all'
): LocalInteractionRule[] {
  const norm = normalizeDrugName(query);
  return LOCAL_INTERACTION_RULES.filter((rule) => {
    if (severity !== 'all' && rule.severity !== severity) return false;
    if (actionLevelFilter !== 'all' && rule.actionLevel !== actionLevelFilter) return false;
    if (!norm) return true;
    const haystack = [
      ...rule.groupA,
      ...rule.groupB,
      rule.mechanism,
      rule.clinicalEffect,
      rule.management,
    ]
      .map(normalizeDrugName)
      .join(' ');
    return haystack.includes(norm);
  }).sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);
}

export function formatPersianDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function normalizeDrugName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[\u200c\u064b-\u065f]/g, ' ')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getMedicationKey(med: Pick<MedicationItem, 'genericName' | 'persianName' | 'strength'>): string {
  const base = normalizeDrugName(med.genericName || med.persianName);
  const strength = normalizeDrugName(med.strength || '');
  return `${base}::${strength}`;
}

export function mergeScannedMedications(
  existing: MedicationItem[],
  incoming: MedicationItem[]
): MedicationItem[] {
  const map = new Map<string, MedicationItem>();

  for (const med of existing) {
    map.set(getMedicationKey(med), med);
  }

  for (const med of incoming) {
    const key = getMedicationKey(med);
    const prev = map.get(key);
    if (!prev) {
      map.set(key, med);
    } else {
      map.set(key, {
        ...prev,
        ...med,
        id: prev.id,
        customDosingSchedule: med.customDosingSchedule ?? prev.customDosingSchedule,
        dosing: {
          ...prev.dosing,
          ...med.dosing,
          prescribedRegimen: med.dosing.prescribedRegimen || prev.dosing.prescribedRegimen,
        },
      });
    }
  }

  return Array.from(map.values());
}

function medicationMatchesKeywords(med: MedicationItem, keywords: string[]): boolean {
  // Keep ingredient tokens distinct. "aspirin" must not match e.g. "aspirinlike"
  // and "metformin" may still match a salt/formulation suffix.
  const names = [med.genericName, med.persianName, med.brandName ?? '']
    .map(normalizeDrugName)
    .filter(Boolean);
  return keywords.some((keyword) => {
    const term = normalizeDrugName(keyword);
    if (!term) return false;
    return names.some((name) =>
      name === term ||
      name.startsWith(`${term} `) ||
      name.endsWith(` ${term}`) ||
      name.includes(` ${term} `)
    );
  });
}

export function evaluateLocalInteractions(medications: MedicationItem[]): DrugInteraction[] {
  const found: DrugInteraction[] = [];
  // Review every matching clinical rule; the downstream merge keeps the highest
  // severity for each pair rather than stopping at the first matching rule.

  for (let i = 0; i < medications.length; i++) {
    for (let j = i + 1; j < medications.length; j++) {
      const med1 = medications[i];
      const med2 = medications[j];

      for (const rule of LOCAL_INTERACTION_RULES) {
        const directMatch =
          medicationMatchesKeywords(med1, rule.groupA) && medicationMatchesKeywords(med2, rule.groupB);
        const reverseMatch =
          medicationMatchesKeywords(med1, rule.groupB) && medicationMatchesKeywords(med2, rule.groupA);

        if (directMatch || reverseMatch) {
          const pairKey = [normalizeDrugName(med1.genericName), normalizeDrugName(med2.genericName)]
            .sort()
            .join('::');

          if (pairKey) {
            found.push({
              id: `${rule.id}-${pairKey}`,
              drugA: `${med1.persianName} (${med1.genericName})`,
              drugB: `${med2.persianName} (${med2.genericName})`,
              severity: rule.severity,
              actionLevel: rule.actionLevel,
              mechanism: rule.mechanism,
              clinicalEffect: rule.clinicalEffect,
              management: rule.management,
              source: 'clinical-rule',
            });
          }
        }
      }
    }
  }

  return sortInteractionsBySeverity(found);
}

export function sortInteractionsBySeverity(interactions: DrugInteraction[]): DrugInteraction[] {
  return [...interactions].sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);
}

function interactionPairSignature(item: Pick<DrugInteraction, 'drugA' | 'drugB'>): string {
  const a = normalizeDrugName(item.drugA.split('(')[0] || item.drugA);
  const b = normalizeDrugName(item.drugB.split('(')[0] || item.drugB);
  return [a, b].sort().join('<>');
}

export function mergeInteractions(
  aiInteractions: DrugInteraction[],
  localInteractions: DrugInteraction[]
): DrugInteraction[] {
  const byPair = new Map<string, DrugInteraction>();

  for (const item of [...localInteractions, ...aiInteractions]) {
    const sig = interactionPairSignature(item);
    const prev = byPair.get(sig);
    if (!prev || SEVERITY_RANK[item.severity] > SEVERITY_RANK[prev.severity]) {
      byPair.set(sig, item);
    }
  }

  return sortInteractionsBySeverity(Array.from(byPair.values()));
}

export function filterInteractionsBySeverity(
  interactions: DrugInteraction[],
  filter: SeverityFilter
): DrugInteraction[] {
  if (filter === 'all') {
    return sortInteractionsBySeverity(interactions);
  }
  return sortInteractionsBySeverity(interactions.filter((item) => item.severity === filter));
}

export function getInteractionsForMedication(
  medication: MedicationItem,
  interactions: DrugInteraction[]
): DrugInteraction[] {
  const genericNorm = normalizeDrugName(medication.genericName);
  const persianNorm = normalizeDrugName(medication.persianName);

  return sortInteractionsBySeverity(
    interactions.filter((item) => {
      const a = normalizeDrugName(item.drugA);
      const b = normalizeDrugName(item.drugB);
      return (
        (genericNorm.length > 2 && (a.includes(genericNorm) || b.includes(genericNorm))) ||
        (persianNorm.length > 2 && (a.includes(persianNorm) || b.includes(persianNorm)))
      );
    })
  );
}

export function summarizePrescriptionRisk(
  medications: MedicationItem[],
  interactions: DrugInteraction[]
): PrescriptionRiskSummary {
  if (medications.length === 0) {
    return {
      totalMedications: 0,
      majorCount: 0,
      moderateCount: 0,
      minorCount: 0,
      highAlertCount: 0,
      overallLevel: 'empty',
    };
  }

  let majorCount = 0;
  let moderateCount = 0;
  let minorCount = 0;

  for (const interaction of interactions) {
    if (interaction.severity === 'major') majorCount++;
    else if (interaction.severity === 'moderate') moderateCount++;
    else minorCount++;
  }

  const highAlertCount = medications.filter((m) => m.safety.highAlert).length;

  // A sparse ruleset and AI responses cannot establish the absence of risk.
  let overallLevel: PrescriptionRiskSummary['overallLevel'] = 'unverified';
  if (majorCount > 0) {
    overallLevel = 'critical';
  } else if (moderateCount > 0 || highAlertCount > 0) {
    overallLevel = 'caution';
  }

  return {
    totalMedications: medications.length,
    majorCount,
    moderateCount,
    minorCount,
    highAlertCount,
    overallLevel,
  };
}

export function validateManualDrugInput(query: string): { valid: boolean; error?: string } {
  const trimmed = query.trim();
  if (!trimmed) {
    return { valid: false, error: 'لطفاً نام دارو یا دوز مورد نظر را وارد کنید.' };
  }
  if (trimmed.length < 2) {
    return { valid: false, error: 'حداقل ۲ کاراکتر برای جستجو یا ثبت دارو وارد کنید.' };
  }
  if (trimmed.length > 120) {
    return { valid: false, error: 'نام دارو نمی‌تواند بیش از ۱۲۰ کاراکتر باشد.' };
  }
  return { valid: true };
}

export function validateCustomDosingSchedule(schedule: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = schedule.replace(/\s+/g, ' ').trim();
  if (normalized.length > 120) {
    return {
      valid: false,
      normalized,
      error: 'برنامه مصرف روزانه نمی‌تواند بیش از ۱۲۰ کاراکتر باشد.',
    };
  }
  return { valid: true, normalized };
}

export function updateMedicationDosingSchedule(
  medications: MedicationItem[],
  medicationId: string,
  schedule: string
): MedicationItem[] {
  const { normalized } = validateCustomDosingSchedule(schedule);
  return medications.map((med) => {
    if (med.id !== medicationId) return med;
    return {
      ...med,
      customDosingSchedule: normalized || undefined,
    };
  });
}

export function buildCounselingText(
  medications: MedicationItem[],
  interactions: DrugInteraction[]
): string {
  if (medications.length === 0) {
    return '';
  }

  const lines: string[] = [];
  lines.push('برگه راهنمای مصرف و مشاوره داروساز (دارویار)');
  lines.push('══════════════════════════════════════');
  lines.push('');

  medications.forEach((med, idx) => {
    lines.push(`${formatPersianDigits(idx + 1)}. ${med.persianName} (${med.genericName}) — ${med.strength} | ${med.dosageForm}`);
    if (med.customDosingSchedule) {
      lines.push(`   • برنامه مصرف روزانه (تعیین‌شده توسط داروساز): ${med.customDosingSchedule}`);
    }
    if (med.dosing.prescribedRegimen) {
      lines.push(`   • دستور نسخه: ${med.dosing.prescribedRegimen}`);
    }
    lines.push(`   • نحوه مصرف و زمان‌بندی: ${med.usage.withFood} — ${med.usage.timing}`);
    if (med.usage.patientCounseling.length > 0) {
      lines.push(`   • نکته مهم مشاوره: ${med.usage.patientCounseling[0]}`);
    }
    if (med.safety.criticalWarnings.length > 0) {
      lines.push(`   • هشدار ایمنی: ${med.safety.criticalWarnings[0]}`);
    }
    lines.push('');
  });

  const importantInteractions = interactions.filter((i) => i.severity !== 'minor');
  if (importantInteractions.length > 0) {
    lines.push('هشدارهای تداخل دارویی نسخه:');
    importantInteractions.forEach((item) => {
      const label = item.severity === 'major' ? 'تداخل شدید' : 'تداخل متوسط';
      lines.push(`- [${label}] ${item.drugA} + ${item.drugB}: ${item.management}`);
    });
  } else {
    lines.push('بررسی تداخل‌ها ناقص است: در قواعد محدود فعلی موردی گزارش نشد؛ این نتیجه به معنی ایمن بودن ترکیب یا نبود تداخل نیست. بازبینی داروساز ضروری است.');
  }

  return lines.join('\n');
}

export function parseScanHistory(raw: string | null): ScanSession[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ScanSession =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        Array.isArray(item.medications) &&
        Array.isArray(item.interactions)
    );
  } catch {
    return [];
  }
}

export function serializeScanHistory(sessions: ScanSession[], maxItems = 15): string {
  return JSON.stringify(sessions.slice(0, maxItems));
}
