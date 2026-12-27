export type EvidenceState = 'matched' | 'conflict' | 'missing';
export interface PackageEvidence {
  packageId: string;
  ingredient: EvidenceState;
  strength: EvidenceState;
  dosageForm: EvidenceState;
  barcode: EvidenceState;
  manufacturer: EvidenceState;
  visualDistance?: number;
}

export function fusePackageEvidence(rows: readonly PackageEvidence[]) {
  return rows.map(row => {
    const fields = [row.ingredient,row.strength,row.dosageForm,row.barcode,row.manufacturer];
    const conflict = fields.includes('conflict');
    const identityComplete = row.ingredient === 'matched' && row.strength === 'matched' && row.dosageForm === 'matched';
    const visualDistance = Number.isInteger(row.visualDistance) && row.visualDistance! >= 0 && row.visualDistance! <= 64 ? row.visualDistance! : 65;
    const status = conflict ? 'conflict' : identityComplete && row.barcode === 'matched' ? 'strong-candidate' : 'review-required';
    return {packageId:row.packageId,status,matchedFields:fields.filter(f=>f==='matched').length,visualDistance,requiresReview:true as const,regulatoryVerified:false as const,clinicalDoseVerified:false as const};
  }).sort((a,b) => Number(a.status==='conflict')-Number(b.status==='conflict') || Number(b.status==='strong-candidate')-Number(a.status==='strong-candidate') || b.matchedFields-a.matchedFields || a.visualDistance-b.visualDistance || a.packageId.localeCompare(b.packageId));
}
