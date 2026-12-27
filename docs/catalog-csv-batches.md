# Catalogue CSV workflow

Run these commands from the repository root:

```sh
npm run catalog:csv -- references current-references.csv
npm run catalog:csv -- template reviewed-intake.csv
npm run catalog:csv -- stage reviewed-intake.csv staged-001
```

The first command exports the actual browse-only additions as UTF-8 CSV with a BOM (for Excel), including product identity fields and public source URLs. It does not include original photos, internal photo paths, or clinical recommendations. Its rows are source references, not cross-source package identities. The empty template is separate.

For staging, map permitted source data to the template fields: `source` (`pharmaai`, `darooyab`, `darukade`, `photo`, or `manufacturer`), stable `source_record_id`, canonical `package_id` (`pkg:...`), and `review_status`. Set `reviewed` only after a human or authorized reviewed crosswalk confirms the exact physical package. A source URL or similar product title is not a canonical ID. To deduplicate against all existing products, include their reviewed crosswalk rows in the input with source `pharmaai`; the browse-only export alone is not that crosswalk.

Staging keeps each canonical package once across sources, excludes packages already mapped to a reviewed `pharmaai` record, retains all eligible source references for new packages, and sorts IDs before splitting into files of 5,000 unique packages (the last file may be smaller). Conflicting mappings quarantine affected packages, and unresolved/invalid rows are separated in `needs-review.csv`. The output folder must be new. The script does not add products to the application, validate clinical facts, attest source completeness, or publish anything. Keep private source exports and staging output out of Git. The [comparative benchmark](catalog-size-benchmark.md) separately requires three complete, comparable snapshots.

## Merged intake through round 376 (2026-12-27)

2,170 unique retail packages with matching source-linked package photos and printed GTINs; 3,828 browse-only references, including 3,785 source URLs. 99 additional exact packages (95 Darukade, 3 Daroyab, 1 manufacturer). AquaGum and Zakhmiran conflicts remain outside main. Retailer and manufacturer observations, not current official market approval or clinical validation. Software tests are deferred until catalogue completion.

## Merged intake through round 378

The reconciled catalogue contains 2,185 verified photo-linked GTINs across 3,845 browse-only references with 3,802 source URLs. Rounds 377–378 add 15 exact packages; two AquaGum presentations remain unverified browse references with their conflicting GTIN mappings quarantined and excluded from exact GTIN recognition. Existing verified records are retained once.

## Merged intake through round 386 (2026-12-27)

The reconciled catalogue reaches 2,250 exact photo-linked GTIN packages across 4,114 references and 4,070 source URLs. The forward-port adds 65 exact packages, including one in-place seller reference promotion and three manufacturer-labelled presentations. All 205 Pillix browse-only records and 206 secondary GTIN metadata records are retained distinctly, without treating them as physical package evidence. Both AquaGum mappings remain quarantined. No clinical or regulatory validation is implied. Software tests deferred until catalogue completion.

## Draft intake through round 387 (2026-12-27)

The proposed catalogue reaches 2,259 verified photo-linked GTINs across 4,123 references with 4,079 source URLs. Nine additional exact packages since round 386. Disputed AquaGum entries remain browse references only. Secondary directory metadata remains distinct from original printed barcode evidence; no clinical or regulatory validation is implied.

## Draft intake through round 388 (2026-12-27)

The proposed catalogue reaches 2,265 verified photo-linked GTINs across 4,129 references and 4,085 source URLs. Six additional exact packages since round 387. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 389 (2026-12-27)

The proposed catalogue reaches 2,273 verified photo-linked GTINs across 4,137 references and 4,093 source URLs. Eight additional exact packages since round 388. Natural-product grouping remains provisional; no clinical, dosage, or regulatory validation is implied. Secondary directory metadata remains separate from original printed barcode evidence.

## Draft intake through round 390 (2026-12-27)

The proposed catalogue reaches 2,279 verified photo-linked GTINs across 4,143 references and 4,099 source URLs. Six additional exact packages since round 389. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 391 (2026-12-27)

The proposed catalogue reaches 2,286 verified photo-linked GTINs across 4,150 references and 4,106 source URLs. Eight additional exact packages since round 390, including Kolitic oral drops with printed ingredient quantities. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 392 (2026-12-27)

The proposed catalogue reaches 2,291 verified photo-linked GTINs across 4,155 references and 4,111 source URLs. Five additional exact packages since round 391. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 393 (2026-12-27)

The proposed catalogue reaches 2,299 verified photo-linked GTINs across 4,163 references and 4,119 source URLs. Eight additional exact packages since round 392, including Drosil with Honey children's syrup and Beurer BM53. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 394 (2026-12-27)

The proposed catalogue reaches 2,307 verified photo-linked GTINs across 4,171 references and 4,127 source URLs. Eight additional exact packages since round 393, including Kid Helix syrup and Kidomach oral solution. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 395 (2026-12-27)

The proposed catalogue reaches 2,312 verified photo-linked GTINs across 4,176 references and 4,132 source URLs. Five additional exact packages since round 394. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 396 (2026-12-27)

The proposed catalogue reaches 2,318 verified photo-linked GTINs across 4,182 references and 4,138 source URLs. Six additional exact packages since round 395. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 397 (2026-12-27)

The proposed catalogue reaches 2,326 verified photo-linked GTINs across 4,190 references and 4,146 source URLs. Eight additional exact packages since round 396. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 398 (2026-12-27)

The proposed catalogue reaches 2,335 verified photo-linked GTINs across 4,199 references and 4,155 source URLs. Nine additional exact packages since round 397. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 399 (2026-12-27)

The proposed catalogue reaches 2,343 verified photo-linked GTINs across 4,207 references and 4,163 source URLs. Eight additional exact packages since round 398. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.
