import { parseCsvWithHeaders } from '../utils/iranRegistryImport';

export const PACKAGE_BATCH_SIZE = 5_000;
export const INTAKE_HEADERS = ['source', 'source_record_id', 'package_id', 'review_status'] as const;
const sourcePattern = /^(pharmaai|darooyab|darukade|photo|manufacturer)$/;
const recordPattern = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,159}$/;
const packagePattern = /^pkg:[a-z0-9][a-z0-9._-]{0,95}$/;

/** BOM for Persian in Excel; quote every field and neutralize spreadsheet formulas. */
export function catalogCsv(headers: readonly string[], rows: readonly (readonly unknown[])[]) {
  const quote = (value: unknown) => {
    const cell = String(value ?? '');
    const safe = /^[\t\r\n]|^\s*[=+\-@＝＋－＠]/u.test(cell) ? "'" + cell : cell;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  return '\uFEFF' + [headers, ...rows].map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
}

export function stageCatalogCsv(input: string) {
  const rows = parseCsvWithHeaders(input);
  const keys = Object.keys(rows[0] ?? {});
  if (!rows.length || !INTAKE_HEADERS.every(key => keys.includes(key))) {
    throw new Error('Provide at least one row with the required intake headers.');
  }
  const eligible: { source: string; sourceRecordId: string; packageId: string }[] = [];
  const review: [string, string, string, string][] = [];
  const bySourceRef = new Map<string, Set<string>>();
  const rowKey = (source: string, id: string) => source + '/' + id;
  for (const { source, source_record_id: id, package_id: pkg, review_status: status } of rows) {
    if (!sourcePattern.test(source) || !recordPattern.test(id)) {
      review.push([source, id, pkg, 'invalid_source_reference']);
      continue;
    }
    const key = rowKey(source,id);
    if (packagePattern.test(pkg)) {
      const proposed = bySourceRef.get(key) ?? new Set<string>();
      proposed.add(pkg);
      bySourceRef.set(key,proposed);
    }
    if (status !== 'reviewed' || !packagePattern.test(pkg)) {
      review.push([source,id,pkg,'unreviewed_or_invalid_package_id']);
      continue;
    }
    eligible.push({ source, sourceRecordId:id, packageId:pkg });
  }
  const evidenceByPackage = new Map<string, Set<string>>();
  const conflictPackages = new Set(
    [...bySourceRef.values()].filter(ids => ids.size > 1).flatMap(ids => [...ids]),
  );
  for (const { source, sourceRecordId:id, packageId:pkg } of eligible) {
    const key = rowKey(source,id);
    if (conflictPackages.has(pkg)) {
      review.push([source,id,pkg,'conflicting_package_mapping']);
      continue;
    }
    const refs = evidenceByPackage.get(pkg) ?? new Set<string>();
    refs.add(key);
    evidenceByPackage.set(pkg,refs);
  }
  const existing = new Set(eligible.filter(row => row.source === 'pharmaai' && !conflictPackages.has(row.packageId)).map(row => row.packageId));
  const packages = [...evidenceByPackage.keys()].filter(id => !existing.has(id)).sort().map(id => ({
    id, evidence: [...evidenceByPackage.get(id)!].sort(),
  }));
  const batches = [];
  for (let offset = 0; offset < packages.length; offset += PACKAGE_BATCH_SIZE) {
    batches.push(packages.slice(offset,offset + PACKAGE_BATCH_SIZE));
  }
  return { batches, review, summary: {
    inputRows:rows.length, newPackages:packages.length, existingPackages:existing.size, reviewRows:review.length,
    collapsedRepeatRows:rows.length - review.length - packages.length - existing.size,
    batchSizes:batches.map(batch => batch.length),
  } };
}
