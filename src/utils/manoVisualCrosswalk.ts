import { parseVisualIndex } from './localVisualIndex';

export interface ReviewedManoReference {
  manoRecordId: string;
  pharmaPackageId: string;
  sourceUrl: string;
  sourceCommit: string;
  hash: string;
  imageKind: 'original' | 'reconstructed';
  identityReviewed: boolean;
}

export function buildManoVisualIndex(rows: readonly ReviewedManoReference[], knownPackageIds: ReadonlySet<string>) {
  const accepted: ReviewedManoReference[] = [];
  const rejected: {manoRecordId:string;reason:string}[] = [];
  for (const row of rows) {
    const reason = !row.identityReviewed ? 'identity-not-reviewed'
      : !row.manoRecordId || !knownPackageIds.has(row.pharmaPackageId) ? 'unlinked-exact-package'
      : !/^[a-f0-9]{40}$/i.test(row.sourceCommit) ? 'missing-source-commit'
      : !/^https?:\/\//i.test(row.sourceUrl) || !/^[01]{64}$/.test(row.hash) ? 'invalid-reference'
      : row.imageKind !== 'original' ? 'not-original' : null;
    if (reason) rejected.push({manoRecordId:row.manoRecordId,reason});
    else accepted.push(row);
  }
  const index = parseVisualIndex({version:1,algorithm:'dhash-9x8',references:accepted.map(row=>({packageId:row.pharmaPackageId,hash:row.hash,sourceUrl:row.sourceUrl,imageKind:row.imageKind}))});
  return {index,provenance:accepted,rejected};
}
