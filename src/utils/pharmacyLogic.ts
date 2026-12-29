import type {
  DrugInteraction,
  InteractionSeverity,
  InteractionRuleEvidence,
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

export function getInteractionRuleCitationCoverage() {
  const rulesWithSourceRef = LOCAL_INTERACTION_RULES.filter((rule) => Boolean(rule.sourceRef)).length;
  return {
    totalRules: LOCAL_INTERACTION_RULES.length,
    rulesWithSourceRef,
    rulesWithoutSourceRef: LOCAL_INTERACTION_RULES.length - rulesWithSourceRef,
    sourceRefs: [...new Set(LOCAL_INTERACTION_RULES.flatMap((rule) => rule.sourceRef ? [rule.sourceRef] : []))],
  };
}

/** A finite ruleset can report matches, but can never certify safety. */
export function getInteractionScreeningCoverage(medications: MedicationItem[]) {
  const unmatchedMedications = medications.filter((med) => !LOCAL_INTERACTION_RULES.some((rule) =>
    medicationMatchesKeywords(med, rule.groupA) || medicationMatchesKeywords(med, rule.groupB)
  ));
  const unmatchedHighAlertMedications = unmatchedMedications.filter((med) => med.safety.highAlert);
  return {
    status: medications.length < 2 ? 'insufficient-medications' as const : 'limited-screening' as const,
    ruleCount: LOCAL_INTERACTION_RULES.length,
    matchedMedicationCount: medications.length - unmatchedMedications.length,
    unmatchedMedications,
    unmatchedHighAlertMedications,
  };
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

const ARABIC_PERSIAN_DIGIT_MAP: Record<string, string> = {
  '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
  '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
  '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
};

export function normalizeDrugName(name: string): string {
  return name
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[۰-۹٠-٩]/g, (ch) => ARABIC_PERSIAN_DIGIT_MAP[ch] ?? ch)
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[أإ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ة/g, 'ه')
    .replace(/[\u200c\u200d\u064b-\u065f\u0640]/g, ' ')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getMedicationKey(med: Pick<MedicationItem, 'genericName' | 'persianName' | 'brandName' | 'strength'>): string {
  const base = normalizeDrugName(med.genericName)
    || normalizeDrugName(med.persianName)
    || normalizeDrugName(med.brandName ?? '');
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

function resolveInteractionNames(med: MedicationItem): string[] {
  // Keep ingredient tokens distinct. "aspirin" must not match e.g. "aspirinlike"
  // and "metformin" may still match a salt/formulation suffix.
  const names = [med.genericName, med.persianName, med.brandName ?? '']
    .map(normalizeDrugName)
    .filter(Boolean);
  const resolvedNames = [...names];
  for (const alias of INTERACTION_BRAND_ALIASES) {
    if (names.some((name) => alias.brands.some((brand) => containsDrugTerm(name, normalizeDrugName(brand))))) {
      resolvedNames.push(...alias.ingredients.map(normalizeDrugName));
    }
  }
  return resolvedNames;
}

export function medicationMatchesKeywords(med: MedicationItem, keywords: string[]): boolean {
  const resolvedNames = resolveInteractionNames(med);
  return keywords.some((keyword) => {
    const term = normalizeDrugName(keyword);
    if (!term) return false;
    return resolvedNames.some((name) => containsDrugTerm(name, term));
  });
}

/** Exact commercial-name aliases for common high-risk ingredients. */
const INTERACTION_BRAND_ALIASES: Array<{ brands: string[]; ingredients: string[] }> = [
  { brands: ['Janumet', 'جانومت', 'جانو مت'], ingredients: ['sitagliptin', 'metformin'] },
  { brands: ['Aleve'], ingredients: ['naproxen', 'ناپروکسن'] },
  { brands: ['Voltaren', 'ولتارن'], ingredients: ['diclofenac', 'دیکلوفناک'] },
  { brands: ['Advil', 'Motrin', 'Brufen', 'Gelofen', 'ژلوفن', 'ادویل', 'آدویل'], ingredients: ['ibuprofen', 'ایبوپروفن'] },
  { brands: ['Inderal', 'ایندرال', 'ایندِرال'], ingredients: ['propranolol', 'پروپرانولول'] },
  { brands: ['Coumadin', 'Jantoven', 'کومادین'], ingredients: ['warfarin', 'وارفارین'] },
  { brands: ['Lipitor', 'لیپیتور'], ingredients: ['atorvastatin', 'آتورواستاتین'] },
  { brands: ['Zocor', 'زوکور'], ingredients: ['simvastatin', 'سیمواستاتین'] },
  { brands: ['Crestor', 'کرستور'], ingredients: ['rosuvastatin', 'روزوواستاتین'] },
  { brands: ['Norvasc', 'آملوپرس'], ingredients: ['amlodipine', 'آملودیپین'] },
  { brands: ['Cozaar', 'کوزار'], ingredients: ['losartan', 'لوزارتان'] },
  { brands: ['Hyzaar', 'Cozaar Comp'], ingredients: ['losartan', 'hydrochlorothiazide', 'لوزارتان', 'هیدروکلروتیازید'] },
  { brands: ['Diovan', 'دیوان'], ingredients: ['valsartan', 'والزارتان'] },
  { brands: ['Renitec', 'Vasotec', 'رینیتک'], ingredients: ['enalapril', 'انالاپریل'] },
  { brands: ['Aldactone', 'آلداکتون'], ingredients: ['spironolactone', 'اسپیرونولاکتون'] },
  { brands: ['Lasix', 'لازیکس'], ingredients: ['furosemide', 'فروزماید'] },
  { brands: ['Lanoxin', 'لانوکسین'], ingredients: ['digoxin', 'دیگوکسین'] },
  { brands: ['Cordarone', 'Pacerone', 'کوردارون'], ingredients: ['amiodarone', 'آمیودارون'] },
  { brands: ['Betaloc', 'Lopressor', 'Metoral', 'متورال'], ingredients: ['metoprolol', 'متوپرولول'] },
  { brands: ['Concor', 'Zebeta', 'کونکور'], ingredients: ['bisoprolol', 'بیزوپرولول'] },
  { brands: ['Plavix', 'پلاویکس'], ingredients: ['clopidogrel', 'کلوپیدوگرل'] },
  { brands: ['Zoloft', 'Asentra', 'آسنترا'], ingredients: ['sertraline', 'سرترالین'] },
  { brands: ['Prozac', 'پروزاک'], ingredients: ['fluoxetine', 'فلوکستین'] },
  { brands: ['Klacid', 'کلاسید'], ingredients: ['clarithromycin', 'کلاریترومایسین'] },
  { brands: ['Cipro', 'Ciprobay', 'سیپرو'], ingredients: ['ciprofloxacin', 'سیپروفلوکساسین'] },
  { brands: ['Flagyl', 'فلاژیل'], ingredients: ['metronidazole', 'مترونیدازول'] },
  { brands: ['Euthyrox', 'Levoxin', 'لووکسین'], ingredients: ['levothyroxine', 'لووتیروکسین'] },
  { brands: ['Glucophage', 'گلوکوفاژ'], ingredients: ['metformin', 'متفورمین'] },
  { brands: ['Tegretol', 'تگرتول'], ingredients: ['carbamazepine', 'کاربامازپین'] },
  { brands: ['Depakine', 'Epilim', 'دپاکین'], ingredients: ['valproate', 'valproic acid', 'والپروات', 'والپروئیک اسید'] },
  { brands: ['Eliquis', 'الیکوئیس'], ingredients: ['apixaban', 'آپیکسابان'] },
  { brands: ['Xarelto', 'زارلتو'], ingredients: ['rivaroxaban', 'ریواروکسابان'] },
  { brands: ['Cialis', 'سیالیس'], ingredients: ['tadalafil', 'تادالافیل'] },
  { brands: ['Viagra', 'ویاگرا'], ingredients: ['sildenafil', 'سیلدنافیل'] },
  { brands: ['Effexor', 'افکسور'], ingredients: ['venlafaxine', 'ونلافاکسین'] },
  { brands: ['Cipralex', 'Lexapro', 'سیپرالکس'], ingredients: ['escitalopram', 'اس‌سیتالوپرام'] },
  { brands: ['Cymbalta', 'سیمبالتا'], ingredients: ['duloxetine', 'دولوکستین'] },
  { brands: ['Ultram', 'اولترام'], ingredients: ['tramadol', 'ترامادول'] },
  { brands: ['Xanax', 'زاناکس'], ingredients: ['alprazolam', 'آلپرازولام'] },
  { brands: ['Valium', 'والیوم'], ingredients: ['diazepam', 'دیازپام'] },
  { brands: ['Klonopin', 'Rivotril', 'ریوتریل'], ingredients: ['clonazepam', 'کلونازپام'] },
];

function containsDrugTerm(name: string, term: string): boolean {
  // Normalization turns mesalamine (5-ASA) into "5 asa". Preserve any
  // separate aspirin token in a combination product.
  if (term === 'asa') name = name.replace(/\b5 asa\b/g, ' ');
  return Boolean(term) && ` ${name} `.includes(` ${term} `);
}

export function medicationIdentity(med: MedicationItem): string {
  const names = [med.genericName, med.persianName, med.brandName ?? '']
    .map(normalizeDrugName)
    .filter(Boolean);
  const primary = names[0] ?? '';
  if (!primary) return '';

  // Keep local finding IDs stable when a known brand-only scan is later
  // replaced by its generic name. Only exact ingredient aliases are canonicalized;
  // combination brands stay distinct from their individual ingredients.
  const alias = INTERACTION_BRAND_ALIASES.find((candidate) =>
    candidate.brands.some((brand) => names.some((name) => containsDrugTerm(name, normalizeDrugName(brand)))) ||
    candidate.ingredients.some((ingredient) =>
      /^[a-z]/i.test(ingredient) && candidate.ingredients.filter((value) => /^[a-z]/i.test(value)).length === 1 &&
      names.includes(normalizeDrugName(ingredient))
    )
  );
  if (!alias) return primary;
  const canonicalIngredients = alias.ingredients
    .map(normalizeDrugName)
    .filter((ingredient) => /^[a-z0-9 ]+$/.test(ingredient));
  return canonicalIngredients.join(' + ') || primary;
}

function medicationLabel(med: MedicationItem): string {
  return med.persianName && med.genericName
    ? `${med.persianName} (${med.genericName})`
    : med.genericName || med.persianName || med.brandName || '';
}

export function evaluateLocalInteractions(medications: MedicationItem[]): DrugInteraction[] {
  const found: DrugInteraction[] = [];
  const seen = new Set<string>();
  const matches = medications.map((med) => LOCAL_INTERACTION_RULES.map((rule) => ({
    a: medicationMatchesKeywords(med, rule.groupA),
    b: medicationMatchesKeywords(med, rule.groupB),
  })));
  // Review every matching clinical rule. The downstream merge summarizes each
  // pair while preserving its local evidence rather than stopping at one rule.

  for (let i = 0; i < medications.length; i++) {
    for (let j = i + 1; j < medications.length; j++) {
      const med1 = medications[i];
      const med2 = medications[j];
      const identity1 = medicationIdentity(med1);
      const identity2 = medicationIdentity(med2);
      // Repeated strengths/rows are a duplicate-therapy concern, not a DDI
      // between an ingredient and itself. Missing names cannot identify a pair.
      if (!identity1 || !identity2 || identity1 === identity2) continue;

      for (const [ruleIndex, rule] of LOCAL_INTERACTION_RULES.entries()) {
        const directMatch =
          matches[i][ruleIndex].a && matches[j][ruleIndex].b;
        const reverseMatch =
          matches[i][ruleIndex].b && matches[j][ruleIndex].a;

        if (directMatch || reverseMatch) {
          const pairKey = JSON.stringify([identity1, identity2].sort());
          const id = `${rule.id}-${pairKey}`;

          if (!seen.has(id)) {
            seen.add(id);
            found.push({
              id,
              ruleId: rule.id,
              drugA: medicationLabel(med1),
              drugB: medicationLabel(med2),
              severity: rule.severity,
              actionLevel: rule.actionLevel,
              mechanism: rule.mechanism,
              clinicalEffect: rule.clinicalEffect,
              management: rule.management,
              source: 'clinical-rule',
              sourceRef: rule.sourceRef,
            });
          }
        }
      }
    }
  }

  return sortInteractionsBySeverity(found);
}

export function sortInteractionsBySeverity(interactions: DrugInteraction[]): DrugInteraction[] {
  return [...interactions].sort((a, b) =>
    SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity] ||
    actionRank(b.actionLevel) - actionRank(a.actionLevel)
  );
}

function actionRank(action?: InteractionActionLevel): number {
  return action ? { contraindicated: 5, avoid: 4, adjust: 3, monitor: 2, info: 1 }[action] : 0;
}

function interactionNameParts(label: string): { identity: string; aliases: string[] } {
  const bilingual = label.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  const identity = normalizeDrugName(bilingual?.[2] || label);
  return { identity, aliases: [identity, normalizeDrugName(bilingual?.[1] || label)].filter(Boolean) };
}

export function mergeInteractions(
  aiInteractions: DrugInteraction[],
  localInteractions: DrugInteraction[]
): DrugInteraction[] {
  const byPair = new Map<string, DrugInteraction>();
  const all = [...localInteractions, ...aiInteractions];
  // Resolve bilingual labels using exact aliases observed in this result set.
  // Ambiguous shared display names must never collapse different ingredients.
  const aliases = new Map<string, Set<string>>();
  for (const item of all) {
    for (const label of [item.drugA, item.drugB]) {
      const parts = interactionNameParts(label);
      if (parts.aliases.length < 2 || parts.aliases[0] === parts.aliases[1]) continue;
      for (const alias of parts.aliases) {
        const identities = aliases.get(alias) ?? new Set<string>();
        identities.add(parts.identity);
        aliases.set(alias, identities);
      }
    }
  }
  const resolve = (label: string) => {
    const { identity } = interactionNameParts(label);
    const candidates = aliases.get(identity);
    return candidates?.size === 1 ? [...candidates][0] : identity;
  };

  for (const item of all) {
    const sig = JSON.stringify([resolve(item.drugA), resolve(item.drugB)].sort());
    const prev = byPair.get(sig);
    if (!prev) {
      byPair.set(sig, { ...item });
      continue;
    }
    const primary = sortInteractionsBySeverity([prev, item])[0];
    const evidence = new Map<string, InteractionRuleEvidence>();
    for (const finding of [prev, item]) {
      const rules = finding.ruleEvidence ?? (finding.source === 'clinical-rule' ? [finding] : []);
      for (const rule of rules) {
        const { id, ruleId, severity, actionLevel, mechanism, clinicalEffect, management, sourceRef } = rule;
        evidence.set(ruleId ?? id, { id, ruleId, severity, actionLevel, mechanism, clinicalEffect, management, sourceRef });
      }
    }
    const rules = [...evidence.values()];
    const actionLevel = [prev.actionLevel, item.actionLevel]
      .sort((a, b) => actionRank(b) - actionRank(a))[0];
    const sources = [...new Set([
      ...(prev.sources ?? (prev.source ? [prev.source] : [])),
      ...(item.sources ?? (item.source ? [item.source] : [])),
    ])];
    const text = (field: 'mechanism' | 'clinicalEffect' | 'management') =>
      [...new Set([primary[field], ...rules.map((rule) => rule[field])]
        .flatMap((value) => value.split('\n\n')).filter(Boolean))].join('\n\n');
    byPair.set(sig, {
      ...primary,
      sources: sources.length ? sources : undefined,
      actionLevel,
      mechanism: text('mechanism'),
      clinicalEffect: text('clinicalEffect'),
      management: text('management'),
      sourceRef: [...new Set([primary.sourceRef, ...rules.map((rule) => rule.sourceRef)]
        .flatMap((value) => value?.split('؛ ') ?? []))].join('؛ ') || undefined,
      ruleEvidence: rules.length ? rules : undefined,
    });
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

export function filterInteractionsByActionLevel(
  interactions: DrugInteraction[],
  filter: InteractionActionLevel | 'all'
): DrugInteraction[] {
  if (filter === 'all') return sortInteractionsBySeverity(interactions);
  return sortInteractionsBySeverity(interactions.filter((item) => item.actionLevel === filter));
}

const ACTION_URGENCY_RANK: Record<InteractionActionLevel, number> = {
  contraindicated: 5,
  avoid: 4,
  adjust: 3,
  monitor: 2,
  info: 1,
};

export function sortInteractionsByActionUrgency(interactions: DrugInteraction[]): DrugInteraction[] {
  return [...interactions].sort((a, b) => {
    const urgencyDifference = (b.actionLevel ? ACTION_URGENCY_RANK[b.actionLevel] : 0)
      - (a.actionLevel ? ACTION_URGENCY_RANK[a.actionLevel] : 0);
    return urgencyDifference || SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity];
  });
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
        (genericNorm.length > 2 && (containsDrugTerm(a, genericNorm) || containsDrugTerm(b, genericNorm))) ||
        (persianNorm.length > 2 && (containsDrugTerm(a, persianNorm) || containsDrugTerm(b, persianNorm)))
      );
    })
  );
}

export function summarizePrescriptionRisk(
  medications: MedicationItem[],
  interactions: ReadonlyArray<Pick<DrugInteraction, 'severity'>>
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

export function updateActiveSession(
  history: ScanSession[],
  activeId: string | null,
  update: (session: ScanSession) => ScanSession
): ScanSession[] {
  if (!activeId) return history;
  const index = history.findIndex(session => session.id === activeId);
  if (index < 0 || history.some((session, i) => i !== index && session.id === activeId)) return history;
  return history.map((session, i) => i === index ? update(session) : session);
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

export interface DuplicateTherapyAlert {
  medicationIds: string[];
  id: string;
  classKey: string;
  classLabelFa: string;
  classLabelEn: string;
  severity: InteractionSeverity;
  medications: string[];
  riskFa: string;
  managementFa: string;
}

export interface MultiDrugAlert {
  medicationIds: string[];
  id: string;
  titleFa: string;
  titleEn: string;
  severity: InteractionSeverity;
  involvedMedications: string[];
  clinicalEffectFa: string;
  managementFa: string;
}

const DUPLICATE_THERAPY_CLASSES: Array<{
  key: string;
  labelFa: string;
  labelEn: string;
  severity: InteractionSeverity;
  keywords: string[];
  riskFa: string;
  managementFa: string;
}> = [
  {
    key: 'acetaminophen',
    labelFa: 'هم‌پوشانی استامینوفن / پاراستامول',
    labelEn: 'Duplicate Acetaminophen',
    severity: 'major',
    keywords: ['acetaminophen', 'paracetamol', 'استامینوفن', 'نوافن', 'novafen', 'کلدآکس', 'adult cold', 'coldax', 'tylenol'],
    riskFa: 'خطر جدی سمیت کبدی ناشی از عبور دوز تجمعی استامینوفن از سقف ۴ گرم در روز (یا ۲ گرم در بیماران کبدی/کم‌وزن).',
    managementFa: 'مجموع دوز ۲۴ ساعته تمام اقلام حاوی استامینوفن را جمع بزنید و یکی از فرآورده‌ها را با نظر پزشک حذف یا تعدیل کنید.',
  },
  {
    key: 'nsaid',
    labelFa: 'تکرار درمانی ضدالتهاب غیراستروئیدی (NSAID)',
    labelEn: 'Duplicate NSAID Therapy',
    severity: 'major',
    keywords: ['ibuprofen', 'ایبوپروفن', 'naproxen', 'ناپروکسن', 'diclofenac', 'دیکلوفناک', 'mefenamic', 'مفنامیک', 'celecoxib', 'سلکوکسیب', 'indomethacin', 'ایندومتاسین', 'meloxicam', 'ملوکسیکام', 'piroxicam', 'پیروکسیکام', 'ketorolac', 'کتورولاک', 'کتوورولاک', 'novafen', 'نوافن', 'gelofen', 'ژلوفن'],
    riskFa: 'افزایش شدید خطر زخم، خونریزی گوارشی و آسیب حاد کلیوی (AKI) بدون افزایش متناسب در اثر ضددرد.',
    managementFa: 'از تجویز هم‌زمان دو NSAID پرهیز شود؛ در نیاز به مسکن بیشتر، استامینوفن جایگزین یا همراهی ایمن‌تری است.',
  },
  {
    key: 'anticoagulant',
    labelFa: 'تکرار درمانی ضدانعقاد خوراکی / تزریقی',
    labelEn: 'Duplicate Anticoagulant Therapy',
    severity: 'major',
    keywords: ['warfarin', 'وارفارین', 'rivaroxaban', 'ریواروکسابان', 'apixaban', 'آپیکسابان', 'dabigatran', 'دابیگاتران', 'enoxaparin', 'انوگزاپارین', 'heparin', 'هپارین'],
    riskFa: 'خطر بسیار شدید خونریزی داخلی، گوارشی و مغزی تهدیدکننده حیات.',
    managementFa: 'مگر در فاز هم‌پوشانی بیمارستانی (Bridging)، تکرار ضدانعقاد خطای پرخطر است؛ فوراً با پزشک تماس بگیرید.',
  },
  {
    key: 'ssri-snri',
    labelFa: 'هم‌زمانی دو ضدافسردگی سروتونرژیک (SSRI / SNRI)',
    labelEn: 'Duplicate SSRI/SNRI Therapy',
    severity: 'major',
    keywords: ['fluoxetine', 'فلوکستین', 'sertraline', 'سرترالین', 'citalopram', 'سیتالوپرام', 'escitalopram', 'اس‌سیتالوپرام', 'paroxetine', 'پاروکستین', 'fluvoxamine', 'فلووکسامین', 'venlafaxine', 'ونلافاکسین', 'duloxetine', 'دولوکستین'],
    riskFa: 'افزایش خطر سندرم سروتونین، آریتمی QT، خونریزی گوارشی و هیپوناترمی.',
    managementFa: 'مگر در دوره تغییر تدریجی (Cross-taper)، از هم‌زمانی دو دارو خودداری و برنامه پزشک تأیید شود.',
  },
  {
    key: 'raas',
    labelFa: 'مهار دوگانه محور RAAS (ACEi / ARB / ARNI)',
    labelEn: 'Dual RAAS Blockade',
    severity: 'major',
    keywords: ['losartan', 'لوزارتان', 'valsartan', 'والزارتان', 'enalapril', 'انالاپریل', 'captopril', 'کاپتوپریل', 'lisinopril', 'لیزینوپریل', 'telmisartan', 'تلمیزارتان', 'تلمیسارتان', 'candesartan', 'کاندسارتان', 'sacubitril', 'ساکوبیتریل'],
    riskFa: 'افزایش شدید خطر هایپرکالمی، افت فشار خون و آسیب حاد کلیوی بدون منفعت قلبی اضافه.',
    managementFa: 'مگر در موارد نادر فوق‌تخصصی، با پزشک جهت انتخاب فقط یک مهارکننده RAAS هماهنگ شود.',
  },
  {
    key: 'benzodiazepine',
    labelFa: 'تکرار بنزودیازپین / خواب‌آور Z-drug',
    labelEn: 'Duplicate Benzodiazepine / Z-drug',
    severity: 'major',
    keywords: ['alprazolam', 'آلپرازولام', 'clonazepam', 'کلونازپام', 'diazepam', 'دیازپام', 'lorazepam', 'لورازپام', 'oxazepam', 'اکسازپام', 'chlordiazepoxide', 'کلردیازپوکساید', 'zolpidem', 'زولپیدم'],
    riskFa: 'تشدید خواب‌آلودگی، گیجی، سقوط در سالمندان، وابستگی و خطر تضعیف تنفسی.',
    managementFa: 'بررسی ضرورت هر دو دارو با پزشک و پرهیز از ترکیب به‌ویژه در سالمندان.',
  },
  {
    key: 'beta-blocker',
    labelFa: 'تکرار درمانی بتابلوکر',
    labelEn: 'Duplicate Beta-Blocker Therapy',
    severity: 'major',
    keywords: ['metoprolol', 'متوپرولول', 'propranolol', 'پروپرانولول', 'bisoprolol', 'بیسوپرولول', 'carvedilol', 'کارودیلول', 'atenolol', 'آتنولول', 'nebivolol', 'نبیوولول'],
    riskFa: 'افزایش خطر برادی‌کاردی شدید، بلوک قلبی، افت فشار خون و خستگی مفرط.',
    managementFa: 'نبض و فشار خون بیمار بررسی و درباره تجمیع در یک بتابلوکر با پزشک هماهنگ شود.',
  },
  {
    key: 'statin',
    labelFa: 'تکرار درمانی استاتین',
    labelEn: 'Duplicate Statin Therapy',
    severity: 'moderate',
    keywords: ['atorvastatin', 'آتورواستاتین', 'rosuvastatin', 'روزوواستاتین', 'simvastatin', 'سیمواستاتین', 'lovastatin', 'لواستاتین', 'pravastatin', 'پراواستاتین'],
    riskFa: 'افزایش ریسک میوپاتی، افزایش آنزیم‌های کبدی و رابدومیولیز بدون منفعت درمانی.',
    managementFa: 'احتمال تداخل نسخه قدیمی و جدید وجود دارد؛ فقط یک استاتین با تأیید پزشک ادامه یابد.',
  },
  {
    key: 'ppi',
    labelFa: 'تکرار درمانی مهارکننده پمپ پروتون (PPI)',
    labelEn: 'Duplicate PPI Therapy',
    severity: 'moderate',
    keywords: ['omeprazole', 'امپرازول', 'pantoprazole', 'پنتوپرازول', 'esomeprazole', 'اس‌امپرازول', 'lansoprazole', 'لانسوپرازول', 'rabeprazole', 'رابپرازول'],
    riskFa: 'هزینه و عوارض غیرضروری (کاهش منیزیم، B12، ریسک عفونت روده‌ای) بدون اثربخشی بیشتر.',
    managementFa: 'احتمالاً یک دارو جایگزین دیگری شده است؛ با پزشک یا بیمار برای حذف مورد تکراری تأیید بگیرید.',
  },
  {
    key: 'sulfonylurea',
    labelFa: 'تکرار درمانی سولفونیل‌اوره',
    labelEn: 'Duplicate Sulfonylurea Therapy',
    severity: 'major',
    keywords: ['glibenclamide', 'glyburide', 'گلی‌بن‌کلامید', 'gliclazide', 'گلیکلازید', 'glimepiride', 'گلیمپراید'],
    riskFa: 'خطر بسیار بالای هیپوگلیسمی شدید و طولانی‌مدت به‌ویژه در سالمندان.',
    managementFa: 'فوراً با پزشک تماس گرفته شود و فقط یک سولفونیل‌اوره در نسخه باقی بماند.',
  },
  {
    key: 'macrolide',
    labelFa: 'تکرار آنتی‌بیوتیک ماکرولید / کلیندامایسین',
    labelEn: 'Duplicate Macrolide Therapy',
    severity: 'moderate',
    keywords: ['azithromycin', 'آزیترومایسین', 'clarithromycin', 'کلاریترومایسین', 'erythromycin', 'اریترومایسین'],
    riskFa: 'افزایش عوارض گوارشی و خطر طولانی‌شدن فاصله QT قلبی.',
    managementFa: 'نسخه بررسی شود تا آنتی‌بیوتیک هم‌خانواده به‌اشتباه تکرار نشده باشد.',
  },
  {
    key: 'triptan',
    labelFa: 'تکرار داروی میگرن (تریپتان)',
    labelEn: 'Duplicate Triptan Therapy',
    severity: 'major',
    keywords: ['sumatriptan', 'سوماتریپتان', 'rizatriptan', 'ریزاتریپتان', 'zolmitriptan', 'زولمیتریپتان', 'eletriptan', 'التریپتان'],
    riskFa: 'خطر وازواسپاسم عروقی و سندرم سروتونین در مصرف هم‌زمان یا با فاصله <۲۴ ساعت.',
    managementFa: 'بین دو تریپتان حداقل ۲۴ ساعت فاصله زمانی الزامی است و نباید هم‌زمان مصرف شوند.',
  },
];

export function isTopicalOnlyMedication(med: MedicationItem): boolean {
  const form = normalizeDrugName(med.dosageForm || '');
  const isTopical = /(?:^|\s)(?:کرم|پماد|ژل|قطره چشمی|لوسیون|شامپو|cream|ointment|gel|eye drop|shampoo)(?:\s|$)/.test(form);
  const isSystemic = /(?:^|\s)(?:خوراکی|قرص|کپسول|آمپول|تزریقی|tablet|capsule|oral|injection)(?:\s|$)/.test(form);
  return isTopical && !isSystemic;
}

/**
 * Deterministic duplicate-therapy and active-ingredient overlap detector.
 * Flags two or more systemic medications sharing the same high-risk class
 * (skipping topical-only NSAID gels unless systemic items are compared).
 */
export function evaluateDuplicateTherapies(
  medications: MedicationItem[]
): DuplicateTherapyAlert[] {
  if (medications.length < 2) return [];
  const alerts: DuplicateTherapyAlert[] = [];

  for (const cls of DUPLICATE_THERAPY_CLASSES) {
    const matched = medications.filter((med) => {
      if (cls.key === 'nsaid' && isTopicalOnlyMedication(med)) return false;
      return medicationMatchesKeywords(med, cls.keywords);
    });
    // Use the same name fallback and strength normalization as scan merging.
    const uniqueByKey = new Map<string, MedicationItem>();
    for (const m of matched) {
      uniqueByKey.set(getMedicationKey(m), m);
    }
    if (uniqueByKey.size >= 2) {
      const items = Array.from(uniqueByKey.values());
      alerts.push({
        id: `dup-${cls.key}`,
        classKey: cls.key,
        classLabelFa: cls.labelFa,
        classLabelEn: cls.labelEn,
        severity: cls.severity,
        medicationIds: [...new Set(matched.map(m => m.id))],
        medications: items.map(m => [medicationLabel(m), m.strength].filter(Boolean).join(" ")),
        riskFa: cls.riskFa,
        managementFa: cls.managementFa,
      });
    }
  }

  return alerts.sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);
}

const RAAS_TERMS = ['losartan', 'لوزارتان', 'valsartan', 'والزارتان', 'enalapril', 'انالاپریل', 'captopril', 'کاپتوپریل', 'lisinopril', 'لیزینوپریل', 'telmisartan', 'تلمیزارتان', 'تلمیسارتان', 'candesartan', 'کاندسارتان', 'sacubitril', 'ساکوبیتریل'];
const DIURETIC_TERMS = ['furosemide', 'فروزماید', 'hydrochlorothiazide', 'هیدروکلروتیازید', 'indapamide', 'اینداپامید', 'spironolactone', 'اسپیرونولاکتون', 'chlorthalidone', 'کلرتالیدون'];
const SYSTEMIC_NSAID_TERMS = ['ibuprofen', 'ایبوپروفن', 'naproxen', 'ناپروکسن', 'diclofenac', 'دیکلوفناک', 'mefenamic', 'مفنامیک', 'celecoxib', 'سلکوکسیب', 'indomethacin', 'ایندومتاسین', 'meloxicam', 'ملوکسیکام', 'piroxicam', 'پیروکسیکام', 'ketorolac', 'کتورولاک', 'کتوورولاک'];
const CNS_INGREDIENTS = [
  ['alprazolam', 'آلپرازولام'],
  ['clonazepam', 'کلونازپام'],
  ['diazepam', 'دیازپام'],
  ['lorazepam', 'لورازپام'],
  ['oxazepam', 'اکسازپام'],
  ['zolpidem', 'زولپیدم'],
  ['tramadol', 'ترامادول'],
  ['morphine', 'مورفین'],
  ['codeine', 'کدئین'],
  ['gabapentin', 'گاباپنتین'],
  ['pregabalin', 'پرگابالین'],
  ['baclofen', 'باکلوفن'],
  ['quetiapine', 'کوئتیاپین'],
  ['hydroxyzine', 'هیدروکسی\u200cزین', 'هیدروکسی زین', 'هیدروکسیزین'],
];

/**
 * Evaluates clinically critical multi-drug combinations (3+ active ingredients across at least two products)
 * that pairwise rules alone cannot highlight as a syndrome.
 */
export function evaluateMultiDrugAlerts(
  medications: MedicationItem[]
): MultiDrugAlert[] {
  if (medications.length < 2) return [];
  const alerts: MultiDrugAlert[] = [];

  // 1. Classic Triple Whammy: ACEi/ARB + Diuretic + Systemic NSAID
  const raasMeds = medications.filter((m) => medicationMatchesKeywords(m, RAAS_TERMS));
  const diureticMeds = medications.filter((m) => medicationMatchesKeywords(m, DIURETIC_TERMS));
  const nsaidMeds = medications.filter(
    (m) => !isTopicalOnlyMedication(m) && medicationMatchesKeywords(m, SYSTEMIC_NSAID_TERMS)
  );
  if (raasMeds.length > 0 && diureticMeds.length > 0 && nsaidMeds.length > 0) {
    const involved = Array.from(new Set([...raasMeds, ...diureticMeds, ...nsaidMeds].map(medicationLabel)));
    alerts.push({
      id: 'multi-triple-whammy-aki',
      titleFa: 'هشدار سه‌گانه کلیوی (Triple Whammy): ACEi/ARB + دیورتیک + NSAID',
      titleEn: 'Triple Whammy AKI Alert (ACEi/ARB + Diuretic + NSAID)',
      severity: 'major',
      medicationIds: [...new Set([...raasMeds, ...diureticMeds, ...nsaidMeds].map(m => m.id))],
      involvedMedications: involved,
      clinicalEffectFa: 'انقباض آرتریول آوران (NSAID)، گشادی آرتریول وابران (ACEi/ARB) و کاهش حجم (دیورتیک) به‌طور هم‌زمان خطر آسیب حاد کلیوی (AKI) را تا چند برابر افزایش می‌دهند.',
      managementFa: 'در صورت امکان NSAID حذف و استامینوفن جایگزین شود؛ در مصرف ضروری، پایش فوری کراتینین سرم و فشار خون الزامی است.',
    });
  }

  // 2. Cumulative CNS / Respiratory Depressant Load (≥3 distinct agents)
  // Count each active ingredient once across strengths, brands and languages.
  const ingredients = new Set<string>();
  const products = new Set<string>();
  const productIds = new Set<string>();
  for (const med of medications) {
    const names = resolveInteractionNames(med);
    for (const aliases of CNS_INGREDIENTS) {
      if (aliases.some(alias => names.some(name => containsDrugTerm(name, normalizeDrugName(alias))))) {
        ingredients.add(aliases[0]);
        products.add(medicationLabel(med));
        productIds.add(med.id);
      }
    }
  }
  if (ingredients.size >= 3 && products.size >= 2) {
    alerts.push({
      id: 'multi-cns-depressant-triad',
      titleFa: `بار تجمعی تضعیف‌کننده سیستم عصبی مرکزی (${formatPersianDigits(ingredients.size)} مادهٔ مؤثره)`,
      titleEn: `Cumulative CNS Depressant Load (${ingredients.size} active ingredients)`,
      severity: 'major',
      medicationIds: [...productIds],
      involvedMedications: Array.from(products),
      clinicalEffectFa: 'مصرف هم‌زمان سه داروی مضعف CNS یا بیشتر، خطر افت هوشیاری، سقوط در سالمندان، دلیریوم و تضعیف تنفسی کشنده را به‌شدت بالا می‌برد.',
      managementFa: 'رژیم دارویی با پزشک بازنگری، دوزها به حداقل کاهش داده شده و به بیمار درباره عدم رانندگی و علائم هشدار تنفسی آموزش داده شود.',
    });
  }

  return alerts;
}

