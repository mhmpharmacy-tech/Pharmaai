// Candidate retrieval only. Similar artwork is not proof of product identity.
export function differenceHash(gray: Uint8Array): string {
  if (gray.length !== 72) throw new Error('Expected a 9 by 8 grayscale thumbnail');
  let bits = '';
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) bits += gray[y * 9 + x] > gray[y * 9 + x + 1] ? '1' : '0';
  }
  return bits;
}

export function fingerprintDistance(a: string, b: string): number {
  if (!/^[01]{64}$/.test(a) || !/^[01]{64}$/.test(b)) throw new Error('Invalid fingerprint');
  let distance = 0;
  for (let i = 0; i < 64; i++) if (a[i] !== b[i]) distance++;
  return distance;
}

export interface VisualReference {
  packageId: string;
  hash: string;
  sourceUrl: string;
  imageKind: 'original' | 'reconstructed';
}

export function rankVisualReferences(hash: string, references: readonly VisualReference[], limit = 10) {
  if (!/^[01]{64}$/.test(hash)) throw new Error('Invalid fingerprint');
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error('Invalid limit');
  const seen = new Set<string>();
  return references.filter(r => r.imageKind === 'original' && r.packageId && r.sourceUrl)
    .map(reference => ({reference, distance: fingerprintDistance(hash, reference.hash)}))
    .sort((a,b) => a.distance - b.distance || a.reference.packageId.localeCompare(b.reference.packageId))
    .filter(candidate => {
      if (seen.has(candidate.reference.packageId)) return false;
      seen.add(candidate.reference.packageId);
      return true;
    })
    .slice(0, limit)
    .map(candidate => ({...candidate, requiresReview: true as const, regulatoryVerified: false as const, clinicalDoseVerified: false as const}));
}
