import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PRIVATE_RECOVERY_EVIDENCE,
  assertPrivateRecoveryGovernance,
  findPrivateRecoveryEntriesByKey,
  getPrivateRecoveryMissingGroups,
  getPrivateRecoverySafetyFlags,
  getPrivateRecoverySummary,
} from './privateRecoveryEvidence';

test('privateRecoveryEvidence preserves exact manifest counts and structure', () => {
  const summary = getPrivateRecoverySummary();
  assert.equal(summary.mode, 'private_recovery_evidence_only');
  assert.equal(summary.historicalUnits, 393);
  assert.equal(summary.visibleRecords, 538);
  assert.equal(summary.entriesWithReference, 299);
  assert.equal(summary.uniqueHashes, 298);
  assert.equal(summary.binaryAssetsAttached, false);
  assert.deepEqual(summary.counts, {
    prior_private_selection: 245,
    recovered_gap_evidence: 49,
    selected_with_hold: 5,
    no_file_in_reviewed_archives: 94,
  });
  assert.equal(summary.externalSourceUrls, 271);
  assert.equal(summary.legacyLocalPaths, 15);
  assert.equal(getPrivateRecoveryMissingGroups().length, 94);
});

test('privateRecoveryEvidence strictly blocks all approval and production display flags', () => {
  assert.doesNotThrow(() => assertPrivateRecoveryGovernance());
  assert.equal(PRIVATE_RECOVERY_EVIDENCE.photoApproved, false);
  assert.equal(PRIVATE_RECOVERY_EVIDENCE.labelVerified, false);
  assert.equal(PRIVATE_RECOVERY_EVIDENCE.clinicalApproved, false);
  assert.equal(PRIVATE_RECOVERY_EVIDENCE.runtimeImported, false);
  assert.equal(PRIVATE_RECOVERY_EVIDENCE.productionDisplayAllowed, false);
  assert.equal(PRIVATE_RECOVERY_EVIDENCE.unselectedRecoveryIsNotApproval, true);
  assert.equal(PRIVATE_RECOVERY_EVIDENCE.binaryAssetsAttached, false);

  for (const row of PRIVATE_RECOVERY_EVIDENCE.rows) {
    assert.equal(row.photoApproved, false);
    assert.equal(row.labelVerified, false);
    assert.equal(row.clinicalApproved, false);
    assert.equal(row.runtimeImported, false);
    assert.equal(row.productionDisplayAllowed, false);
    if (row.reference?.sourceUrl) {
      assert.match(row.reference.sourceUrl, /^https?:\/\//i);
    }
  }
});

test('privateRecoveryEvidence preserves critical recall, conflict, warning, reconstruction, and shared-hash holds', () => {
  const flags = getPrivateRecoverySafetyFlags();
  assert.ok(flags.some((f) => f.kind === 'recall_review' && f.recordKeys.includes('family:alfamino-400-recall-review')));
  assert.ok(flags.some((f) => f.kind === 'concentration_conflict' && f.recordKeys.includes('family:bsk-kid3-fort-15')));
  assert.ok(flags.some((f) => f.kind === 'pediatric_suitability_warning' && f.recordKeys.includes('family:vitabiotics-feroglobin-plus-liquid-200')));
  assert.equal(flags.filter((f) => f.kind === 'reconstruction_not_original').length, 3);
  assert.ok(flags.some((f) => f.kind === 'shared_image_hash' && f.cardIndex === 54));

  const alfamino = findPrivateRecoveryEntriesByKey('family:alfamino-400-recall-review');
  assert.equal(alfamino.length, 1);
  assert.equal(alfamino[0].disposition, 'no_file_in_reviewed_archives');
  assert.ok(alfamino[0].holds.includes('source_recovery_needed'));

  const fefol = findPrivateRecoveryEntriesByKey('base:intrapharm-fefol-kids-drop');
  if (fefol.length > 0) {
    assert.equal(fefol[0].photoApproved, false);
  }
});

test('privateRecoveryEvidence has no duplicate recordKeys across units', () => {
  const seen = new Set<string>();
  for (const row of PRIVATE_RECOVERY_EVIDENCE.rows) {
    for (const key of row.recordKeys) {
      assert.equal(seen.has(key), false, `Duplicate recordKey: ${key}`);
      seen.add(key);
    }
  }
  assert.equal(seen.size, 538);
});
