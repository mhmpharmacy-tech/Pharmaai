import { rankVisualReferences, type VisualReference } from './localVisualFingerprint';

export interface VisualIndex {
  version: 1;
  algorithm: 'dhash-9x8';
  references: VisualReference[];
}

export function parseVisualIndex(input: unknown): VisualIndex {
  if (!input || typeof input !== 'object') throw new Error('Invalid visual index');
  const value = input as Record<string, unknown>;
  if (value.version !== 1 || value.algorithm !== 'dhash-9x8' || !Array.isArray(value.references) || value.references.length > 200000) throw new Error('Unsupported visual index');
  const seen = new Set<string>();
  const references: VisualReference[] = [];
  for (const row of value.references) {
    if (!row || typeof row.packageId !== 'string' || !row.packageId.trim() ||
        typeof row.hash !== 'string' || !/^[01]{64}$/.test(row.hash) ||
        typeof row.sourceUrl !== 'string' || !/^https?:\/\//i.test(row.sourceUrl) ||
        !['original','reconstructed'].includes(row.imageKind)) throw new Error('Invalid visual reference');
    const key = JSON.stringify([row.packageId,row.hash,row.sourceUrl,row.imageKind]);
    if (seen.has(key)) continue;
    seen.add(key);
    references.push({packageId:row.packageId,hash:row.hash,sourceUrl:row.sourceUrl,imageKind:row.imageKind});
  }
  return {version:1,algorithm:'dhash-9x8',references};
}

export function retrieveVisualCandidates(hash: string, index: VisualIndex, limit = 10) {
  // No distance threshold is treated as identity verification.
  return rankVisualReferences(hash,index.references,limit);
}
