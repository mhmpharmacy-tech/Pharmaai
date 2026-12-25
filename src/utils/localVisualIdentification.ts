import { fingerprintLocalImage } from './localVisualImage';
import { parseVisualIndex, retrieveVisualCandidates } from './localVisualIndex';
import { fusePackageEvidence, type PackageEvidence } from './localEvidenceFusion';

export async function identifyVisualCandidates(file: Blob, rawIndex: unknown, evidence: readonly PackageEvidence[] = []) {
  const index = parseVisualIndex(rawIndex);
  const hash = await fingerprintLocalImage(file);
  const hits = retrieveVisualCandidates(hash,index,100);
  const distances = new Map<string,number>();
  for (const hit of hits) {
    const id = hit.reference.packageId;
    distances.set(id,Math.min(distances.get(id) ?? 65,hit.distance));
  }
  const rows: PackageEvidence[] = evidence.map(row => ({...row,visualDistance:distances.get(row.packageId)}));
  const known = new Set(rows.map(row=>row.packageId));
  for (const [packageId,visualDistance] of distances) {
    if (!known.has(packageId)) rows.push({packageId,visualDistance,ingredient:'missing',strength:'missing',dosageForm:'missing',barcode:'missing',manufacturer:'missing'});
  }
  return fusePackageEvidence(rows);
}
