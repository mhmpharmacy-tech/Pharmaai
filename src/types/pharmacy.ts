import type { ObservedPackageText, PackagingResolution } from '../utils/iranPackageMatching';
import type { ReceiptTextEvidence, ReceiptNameResolution } from '../utils/receiptDrugNames';

export type ScanMode = 'auto' | 'prescription' | 'box';

export type SourceType = 'prescription' | 'box' | 'manual';

export type InteractionSeverity = 'major' | 'moderate' | 'minor';

export type SeverityFilter = 'all' | InteractionSeverity;

export type PatientCondition =
  | 'teen-general'
  | 'older-adult'
  | 'under-six-months'
  | 'six-to-23-months'
  | 'two-to-five'
  | 'six-to-eleven'
  | 'under-two'
  | 'two-to-eleven'
  | 'teen-post-tonsil'
  | 'grapefruit'
  | 'high-tyramine'
  | 'st-johns-wort'
  | 'breastfeeding'
  | 'pregnancy'
  | 'active-gi-ulcer-or-bleeding'
  | 'chronic-kidney-disease'
  | 'egfr-30-to-under-45'
  | 'advanced-kidney-disease'
  | 'hepatic-disease'
  | 'active-peptic-ulcer'
  | 'active-gi-bleeding'
  | 'asthma'
  | 'uncontrolled-hypertension'
  | 'epilepsy'
  | 'eating-disorder-history'
  | 'hyperkalemia'
  | 'addison'
  | 'ischemic-cad'
  | 'stroke-tia'
  | 'peripheral-vascular'
  | 'pheochromocytoma'
  | 'gi-obstruction'
  | 'heart-failure';

export interface DrugDiseaseInteraction {
  id: string;
  medication: string;
  condition: PatientCondition;
  conditionLabelFa: string;
  conditionLabelEn: string;
  severity: InteractionSeverity;
  actionLevel: 'contraindicated' | 'avoid' | 'adjust' | 'monitor' | 'info';
  mechanism: string;
  clinicalEffect: string;
  management: string;
  sourceRef: string;
  sourceUrl?: string;
  formulationReviewRequired?: boolean;
}

export type WorkspaceTab = 'scanner' | 'identify' | 'formulary' | 'monograph' | 'interactions' | 'guides' | 'history';

export interface MedicationDosing {
  adultDose: string;
  pediatricDose: string;
  maxDailyDose: string;
  renalHepaticAdjustment: string;
  prescribedRegimen?: string;
}

export interface MedicationSafety {
  criticalWarnings: string[];
  pregnancyLactation: string;
  commonSideEffects: string[];
  monitoring: string[];
  highAlert?: boolean;
}

export interface MedicationUsageVariations {
  withFood: string;
  timing: string;
  dosageFormsAndVariations: string[];
  patientCounseling: string[];
  missedDose: string;
}

export interface MedicationItem {
  id: string;
  persianName: string;
  genericName: string;
  brandName?: string;
  strength: string;
  dosageForm: string;
  therapeuticClass: string;
  sourceType: SourceType;
  /** Records are unreviewed until a separate audited approval process exists. */
  verificationStatus?: 'unverified-ai' | 'unverified-legacy';
  /** Untrusted observations returned by the vision model, never authentication proof. */
  packagingEvidence?: ObservedPackageText;
  /** Server-side catalogue reconciliation; cannot be treated as a validated IRC. */
  packagingResolution?: PackagingResolution;
  /** Text actually observed from the printed receipt, not package imagery. */
  receiptEvidence?: ReceiptTextEvidence;
  /** Name-only matching; never verifies strength, registration or clinical use. */
  receiptResolution?: ReceiptNameResolution;
  customDosingSchedule?: string;
  dosing: MedicationDosing;
  safety: MedicationSafety;
  usage: MedicationUsageVariations;
}

export interface DrugInteraction {
  id: string;
  /** Stable local rule identifier; independent of display names and basket order. */
  ruleId?: string;
  drugA: string;
  drugB: string;
  severity: InteractionSeverity;
  actionLevel?: 'contraindicated' | 'avoid' | 'adjust' | 'monitor' | 'info';
  mechanism: string;
  clinicalEffect: string;
  management: string;
  source?: 'ai' | 'clinical-rule';
  /** Distinct analysis sources represented by this summarized finding. */
  sources?: Array<'ai' | 'clinical-rule'>;
  sourceRef?: string;
  /** All local findings for this pair, retained when the pair is summarized. */
  ruleEvidence?: InteractionRuleEvidence[];
}

export type InteractionRuleEvidence = Pick<DrugInteraction,
  'id' | 'ruleId' | 'severity' | 'actionLevel' | 'mechanism' | 'clinicalEffect' | 'management' | 'sourceRef'>;

export interface PrescriptionRiskSummary {
  totalMedications: number;
  majorCount: number;
  moderateCount: number;
  minorCount: number;
  highAlertCount: number;
  overallLevel: 'critical' | 'caution' | 'unverified' | 'empty';
}

export interface ScanSession {
  id: string;
  title: string;
  timestamp: string;
  sourceType: SourceType;
  previewImageUrl?: string;
  medications: MedicationItem[];
  interactions: DrugInteraction[];
  patientConditions?: PatientCondition[];
  clinicalSummary?: string;
}

export interface AnalyzeResponsePayload {
  detectedSourceType: 'prescription' | 'box' | 'manual';
  clinicalSummary: string;
  medications: MedicationItem[];
  interactions: DrugInteraction[];
}
