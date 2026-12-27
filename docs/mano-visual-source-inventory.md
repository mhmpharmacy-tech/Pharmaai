# MANO visual source inventory
Observed MANO code search snapshot: 876d69252ab677073e8f30fd48e58b2e8ba8e0f6.
- docs/review/packshots/*/manifest.json: archived evidence, not automatically verified.
- docs/review/source-originals/: preserved original bytes.
- src/components/PreservedPackshotEvidence.tsx: evidence schema includes productKey, visualKind, originalSha256, sourceImageUrl, photoApproved, labelVerified, visualMatchApproved and productionDisplayAllowed.
- scripts/photo-review/build-complete-image-queue.py: registered byte hash checks.
- scripts/photo-review/audit-mano-image-sop.py: image quality audit.
- docs/catalog-package-photos.md: review-only import and approval boundaries.
Import must use an exact package crosswalk, original bytes with verified SHA-256, explicit identity review and reuse permission. A representative family image must not be assigned to every exact package. Retired, unlisted, synthetic and review-only records are not automatically eligible. No images or crosswalk records have been imported by this inventory.
