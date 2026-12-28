import type { ObservedCatalogAddition } from '../data/observedCatalogAdditions';
import { isVerifiedCataloguePhotoUrl } from './cataloguePhotoSources';

export function isVerifiedPackage(row: ObservedCatalogAddition): boolean {
  const gtin = row.gtinOnLabel ?? '';
  return (
    /^\d{14}$/.test(gtin) &&
    [...gtin].reverse().reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0) % 10 === 0 &&
    !!row.alsoObservedInPhoto &&
    isVerifiedCataloguePhotoUrl(row.packagePhotoUrl, gtin)
  );
}

export function verifiedPackageCount(rows: readonly ObservedCatalogAddition[]): number {
  return new Set(rows.filter(isVerifiedPackage).map((r) => r.gtinOnLabel)).size;
}
