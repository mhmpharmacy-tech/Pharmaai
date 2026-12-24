import test from 'node:test';
import assert from 'node:assert/strict';
import { comparePackageSnapshots, type BenchmarkSource, type PackageSnapshot } from './catalogBenchmark';

function snapshot(source: BenchmarkSource, ids: string[], overrides: Partial<PackageSnapshot> = {}): PackageSnapshot {
  return {
    source, asOf: '2026-12-19', scope: 'iran-retail-packages',
    identityRevision: 'reviewed-crosswalk-1', complete: true, unresolvedRows: 0,
    packageIds: ids.map(id => 'pkg:' + id), ...overrides,
  };
}

test('overlap, duplicate links, different presentations, and union gaps have separate numbers', () => {
  const input = [
    snapshot('pharmaai', ['a-10mg', 'a-20mg', 'x', 'x']),
    snapshot('darooyab', ['a-10mg', 'a-20mg', 'a-20mg']),
    snapshot('darukade', ['a-10mg', 'b-30ml']),
  ];
  const r = comparePackageSnapshots(input, true);
  assert.equal(r.status, 'comparable');
  if (r.status !== 'comparable') assert.fail();
  assert.deepEqual(r.sources.map(s => [s.uniquePackages, s.repeatedRows]), [[3, 1], [2, 1], [2, 0]]);
  assert.equal(r.competitorOverlap, 1);
  assert.equal(r.competitorUnionUnique, 3);
  assert.equal(r.strictCountTarget, 3);
  assert.equal(r.largerThanBoth, true);
  assert.equal(r.coversCompetitorUnion, false);
  assert.equal(r.localOnly, 1);
  assert.deepEqual(r.missingPackageIds, ['pkg:b-30ml']);
  assert.ok(!('missingPackageIds' in comparePackageSnapshots(input)));
});

test('a tie is not ahead, even when both competitor catalogs are included', () => {
  const r = comparePackageSnapshots([
    snapshot('pharmaai', ['a', 'b']),
    snapshot('darooyab', ['a', 'b']),
    snapshot('darukade', ['b']),
  ]);
  assert.equal(r.status, 'comparable');
  if (r.status !== 'comparable') assert.fail();
  assert.equal(r.largerThanBoth, false);
  assert.equal(r.coversCompetitorUnion, true);
  assert.equal(r.additionalPackagesToExceedBoth, 1);
});

test('missing, unresolved, misaligned and empty snapshots cannot prove a winner', () => {
  const ours = snapshot('pharmaai', ['a', 'b']);
  const dy = snapshot('darooyab', ['a']);
  for (const opts of [
    { complete: false },
    { unresolvedRows: 1 },
    { scope: 'another-market' },
    { asOf: '2026-12-20' },
    { identityRevision: 'another-crosswalk' },
    { packageIds: [] },
  ]) {
    const r = comparePackageSnapshots([ours, dy, snapshot('darukade', ['a'], opts)]);
    assert.equal(r.status, 'not-comparable');
    assert.ok(!('largerThanBoth' in r));
  }
  assert.throws(() => comparePackageSnapshots([ours, dy]), /three source/);
  assert.throws(() => comparePackageSnapshots([ours, dy, dy]), /wrong source/);
});

test('recognition labels, retailer IDs, and impossible dates cannot pass as canonical input', () => {
  const ours = snapshot('pharmaai', ['a']);
  const dy = snapshot('darooyab', ['a']);
  for (const id of ['https://darukade.com/products/x-12', '12', 'Pharma tab 10 mg', 'pkg:']) {
    assert.throws(() => comparePackageSnapshots([ours, dy, snapshot('darukade', [], { packageIds: [id] })]), /canonical pkg/);
  }
  assert.throws(() => comparePackageSnapshots([ours, dy, snapshot('darukade', ['a'], { asOf: '2026-02-30' })]), /invalid asOf/);
});
