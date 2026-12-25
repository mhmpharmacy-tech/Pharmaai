import rawEvidence from './privateRecoveryEvidence.json';

export type RecoveryDisposition =
  | 'prior_private_selection'
  | 'recovered_gap_evidence'
  | 'selected_with_hold'
  | 'no_file_in_reviewed_archives';

export interface RecoveryReference {
  readonly key: string;
  readonly stage: string;
  readonly archive: string;
  readonly sha256: string;
  readonly sourceUrl: string | null;
  readonly legacySourcePath: string | null;
  readonly origin: string | null;
  readonly status: string | null;
  readonly note: string | null;
  readonly crossKeyByteCollision: boolean;
}

export interface RecoveryEvidenceEntry {
  readonly cardIndex: number;
  readonly name: string;
  readonly category: string;
  readonly strength: string;
  readonly recordKeys: readonly string[];
  readonly state: string;
  readonly disposition: RecoveryDisposition;
  readonly holds: readonly string[];
  readonly photoApproved: false;
  readonly labelVerified: false;
  readonly clinicalApproved: false;
  readonly runtimeImported: false;
  readonly productionDisplayAllowed: false;
  readonly reference: RecoveryReference | null;
}

export interface PrivateRecoveryBundle {
  readonly mode: 'private_recovery_evidence_only';
  readonly baselineMain: string;
  readonly recoveredArchive: string;
  readonly recoveredArchiveSha256: string;
  readonly historicalUnits: number;
  readonly visibleRecords: number;
  readonly uniqueDecodedImages: number;
  readonly binaryAssetsAttached: false;
  readonly photoApproved: false;
  readonly labelVerified: false;
  readonly clinicalApproved: false;
  readonly runtimeImported: false;
  readonly productionDisplayAllowed: false;
  readonly unselectedRecoveryIsNotApproval: true;
  readonly counts: Readonly<Record<RecoveryDisposition, number>>;
  readonly rows: readonly RecoveryEvidenceEntry[];
}

export const PRIVATE_RECOVERY_EVIDENCE = rawEvidence as unknown as PrivateRecoveryBundle;

export type SafetyAlertKind =
  | 'recall_review'
  | 'concentration_conflict'
  | 'pediatric_suitability_warning'
  | 'reconstruction_not_original'
  | 'shared_image_hash';

export interface RecoverySafetyFlag {
  readonly cardIndex: number;
  readonly name: string;
  readonly recordKeys: readonly string[];
  readonly kind: SafetyAlertKind;
  readonly disposition: RecoveryDisposition;
}

export function getPrivateRecoverySummary() {
  const { rows } = PRIVATE_RECOVERY_EVIDENCE;
  const counts: Record<RecoveryDisposition, number> = {
    prior_private_selection: 0,
    recovered_gap_evidence: 0,
    selected_with_hold: 0,
    no_file_in_reviewed_archives: 0,
  };
  let externalSourceUrls = 0;
  let legacyLocalPaths = 0;
  let entriesWithReference = 0;
  const uniqueHashes = new Set<string>();
  const holdCounts: Record<string, number> = {};

  for (const row of rows) {
    counts[row.disposition] = (counts[row.disposition] ?? 0) + 1;
    if (row.reference) {
      entriesWithReference++;
      if (row.reference.sha256) uniqueHashes.add(row.reference.sha256);
      if (row.reference.sourceUrl) externalSourceUrls++;
      else if (row.reference.legacySourcePath) legacyLocalPaths++;
    }
    for (const h of row.holds) {
      holdCounts[h] = (holdCounts[h] ?? 0) + 1;
    }
  }

  return {
    mode: PRIVATE_RECOVERY_EVIDENCE.mode,
    baselineMain: PRIVATE_RECOVERY_EVIDENCE.baselineMain,
    recoveredArchive: PRIVATE_RECOVERY_EVIDENCE.recoveredArchive,
    historicalUnits: rows.length,
    visibleRecords: rows.reduce((sum, r) => sum + r.recordKeys.length, 0),
    entriesWithReference,
    uniqueHashes: uniqueHashes.size,
    externalSourceUrls,
    legacyLocalPaths,
    binaryAssetsAttached: PRIVATE_RECOVERY_EVIDENCE.binaryAssetsAttached,
    counts,
    holdCounts,
    photoApproved: false as const,
    labelVerified: false as const,
    clinicalApproved: false as const,
    runtimeImported: false as const,
    productionDisplayAllowed: false as const,
  };
}

export function findPrivateRecoveryEntriesByKey(recordKey: string): RecoveryEvidenceEntry[] {
  const key = recordKey.trim().toLowerCase();
  if (!key) return [];
  return PRIVATE_RECOVERY_EVIDENCE.rows.filter((row) =>
    row.recordKeys.some((k) => k.toLowerCase() === key)
  );
}

export function getPrivateRecoveryMissingGroups(): readonly RecoveryEvidenceEntry[] {
  return PRIVATE_RECOVERY_EVIDENCE.rows.filter(
    (row) => row.disposition === 'no_file_in_reviewed_archives'
  );
}

export function getPrivateRecoverySafetyFlags(): RecoverySafetyFlag[] {
  const flags: RecoverySafetyFlag[] = [];
  for (const row of PRIVATE_RECOVERY_EVIDENCE.rows) {
    if (row.recordKeys.some((k) => k.includes('recall-review')) || row.name.includes('فراخوان')) {
      flags.push({ cardIndex: row.cardIndex, name: row.name, recordKeys: row.recordKeys, kind: 'recall_review', disposition: row.disposition });
    }
    if (row.name.includes('رفع تعارض') || row.name.includes('تعارض')) {
      flags.push({ cardIndex: row.cardIndex, name: row.name, recordKeys: row.recordKeys, kind: 'concentration_conflict', disposition: row.disposition });
    }
    if (row.name.includes('برای کودک مناسب نمی‌داند')) {
      flags.push({ cardIndex: row.cardIndex, name: row.name, recordKeys: row.recordKeys, kind: 'pediatric_suitability_warning', disposition: row.disposition });
    }
    if (row.holds.includes('owner_approved_reconstruction_not_original')) {
      flags.push({ cardIndex: row.cardIndex, name: row.name, recordKeys: row.recordKeys, kind: 'reconstruction_not_original', disposition: row.disposition });
    }
    if (row.holds.includes('representative_or_shared_image_no_exact_brand_claim')) {
      flags.push({ cardIndex: row.cardIndex, name: row.name, recordKeys: row.recordKeys, kind: 'shared_image_hash', disposition: row.disposition });
    }
  }
  return flags;
}

export function assertPrivateRecoveryGovernance(): void {
  const bundle = PRIVATE_RECOVERY_EVIDENCE;
  if (
    bundle.mode !== 'private_recovery_evidence_only' ||
    bundle.binaryAssetsAttached !== false ||
    bundle.photoApproved !== false ||
    bundle.labelVerified !== false ||
    bundle.clinicalApproved !== false ||
    bundle.runtimeImported !== false ||
    bundle.productionDisplayAllowed !== false ||
    bundle.unselectedRecoveryIsNotApproval !== true
  ) {
    throw new Error('Private recovery bundle violates governance boundary flags.');
  }
  for (const row of bundle.rows) {
    if (
      row.photoApproved !== false ||
      row.labelVerified !== false ||
      row.clinicalApproved !== false ||
      row.runtimeImported !== false ||
      row.productionDisplayAllowed !== false
    ) {
      throw new Error(`Row ${row.cardIndex} unexpectedly carries an approval flag.`);
    }
    if (row.reference?.sourceUrl) {
      const u = new URL(row.reference.sourceUrl);
      if ((u.protocol !== 'https:' && u.protocol !== 'http:') || u.username || u.password) {
        throw new Error(`Unsafe source URL in row ${row.cardIndex}.`);
      }
    }
  }
}
