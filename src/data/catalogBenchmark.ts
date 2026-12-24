/** Exact-package benchmark. Inputs must use one independently reviewed identity crosswalk. */
export const BENCHMARK_SOURCES = ['pharmaai', 'darooyab', 'darukade'] as const;
export type BenchmarkSource = (typeof BENCHMARK_SOURCES)[number];
export interface PackageSnapshot {
  source: BenchmarkSource;
  asOf: string;
  scope: string;
  identityRevision: string;
  complete: boolean;
  unresolvedRows: number;
  packageIds: string[];
}

function field(value: unknown): value is string {
  return typeof value === 'string' && value.trim() === value && value.length > 0 && value.length <= 200;
}

export function readPackageSnapshot(raw: unknown, expected: BenchmarkSource): PackageSnapshot {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error(expected + ': snapshot object required');
  const { source, asOf, scope, identityRevision, complete, unresolvedRows, packageIds } = raw as Record<string, unknown>;
  if (source !== expected) throw new Error(expected + ': wrong source');
  if (!field(asOf) || !/^\d{4}-\d{2}-\d{2}$/.test(asOf) || !Number.isFinite(Date.parse(asOf))
      || new Date(asOf).toISOString().slice(0, 10) !== asOf) throw new Error(expected + ': invalid asOf date');
  if (!field(scope) || !field(identityRevision)) throw new Error(expected + ': scope and identityRevision required');
  if (typeof complete !== 'boolean' || typeof unresolvedRows !== 'number'
      || !Number.isSafeInteger(unresolvedRows) || unresolvedRows < 0) throw new Error(expected + ': completeness metadata required');
  // Do not guess equivalence by title or allow a URL/source-local ID to substitute for a reviewed ID.
  if (!Array.isArray(packageIds) || packageIds.some(id => typeof id !== 'string' || !/^pkg:[a-z0-9][a-z0-9._-]{0,95}$/.test(id))) {
    throw new Error(expected + ': expected canonical pkg: identifiers');
  }
  return { source: expected, asOf, scope, identityRevision, complete, unresolvedRows, packageIds };
}

export function comparePackageSnapshots(inputs: readonly unknown[], showMissingIds = false) {
  if (inputs.length !== BENCHMARK_SOURCES.length) throw new Error('Exactly three source snapshots are required');
  const snapshots = BENCHMARK_SOURCES.map((source, i) => readPackageSnapshot(inputs[i], source));
  const baseline = snapshots[0];
  const reasons = snapshots.flatMap((s, i) => [
    ...(!s.complete ? [s.source + ': incomplete export'] : []),
    ...(s.unresolvedRows > 0 ? [s.source + ': unresolved identities'] : []),
    ...(s.packageIds.length === 0 ? [s.source + ': no package IDs'] : []),
    ...(i > 0 && s.asOf !== baseline.asOf ? [s.source + ': different as-of date'] : []),
    ...(i > 0 && s.scope !== baseline.scope ? [s.source + ': different scope'] : []),
    ...(i > 0 && s.identityRevision !== baseline.identityRevision ? [s.source + ': different identity crosswalk'] : []),
  ]);
  if (reasons.length) return { status: 'not-comparable' as const, reasons };

  const sets = snapshots.map(s => new Set(s.packageIds));
  const [ours, darooyab, darukade] = sets;
  const sourceUnion = new Set([...darooyab, ...darukade]);
  const absent = [...sourceUnion].filter(id => !ours.has(id)).sort();
  const target = 1 + Math.max(darooyab.size, darukade.size);
  const localOnly = [...ours].filter(id => !sourceUnion.has(id)).length;

  return {
    status: 'comparable' as const,
    asOf: baseline.asOf, scope: baseline.scope, identityRevision: baseline.identityRevision,
    sources: snapshots.map((s, i) => ({
      source: s.source, uniquePackages: sets[i].size,
      repeatedRows: s.packageIds.length - sets[i].size,
      ...(i > 0 ? { missingFromPharmaAI: [...sets[i]].filter(id => !ours.has(id)).length } : {}),
    })),
    competitorUnionUnique: sourceUnion.size,
    competitorOverlap: darooyab.size + darukade.size - sourceUnion.size,
    localOnly,
    strictCountTarget: target,
    additionalPackagesToExceedBoth: Math.max(0, target - ours.size),
    largerThanBoth: ours.size >= target,
    missingFromCompetitorUnion: absent.length,
    coversCompetitorUnion: absent.length === 0,
    ...(showMissingIds ? { missingPackageIds: absent } : {}),
  };
}
