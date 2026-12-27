import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fusePackageEvidence, type PackageEvidence } from './localEvidenceFusion';

const base: PackageEvidence = {packageId:'a',ingredient:'matched',strength:'matched',dosageForm:'matched',barcode:'matched',manufacturer:'missing',visualDistance:0};

test('visual similarity never overrides identity conflict', () => {
  for (const field of ['ingredient','strength','dosageForm','barcode','manufacturer'] as const) {
    const [result] = fusePackageEvidence([{...base,[field]:'conflict'}]);
    assert.equal(result.status,'conflict');
    assert.equal(result.regulatoryVerified,false);
    assert.equal(result.clinicalDoseVerified,false);
  }
});

test('missing evidence cannot become strong candidate', () => {
  for (const field of ['ingredient','strength','dosageForm','barcode'] as const) {
    assert.equal(fusePackageEvidence([{...base,[field]:'missing'}])[0].status,'review-required');
  }
  assert.equal(fusePackageEvidence([base])[0].status,'strong-candidate');
  assert.equal(fusePackageEvidence([base])[0].requiresReview,true);
});

test('conflicts rank below nonconflicting candidates', () => {
  const results = fusePackageEvidence([{...base,packageId:'wrong',strength:'conflict'}, {...base,packageId:'review',barcode:'missing',visualDistance:64}]);
  assert.equal(results[0].packageId,'review');
});
