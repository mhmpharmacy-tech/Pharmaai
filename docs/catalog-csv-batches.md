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

## Merged intake through round 399 (2026-12-27)

2,343 unique photo-linked verified GTIN packages across 4,207 references and 4,163 source URLs. 93 new exact packages (92 Darukade retail, one Iranian official importer gallery). Exact importer image provenance for Maximed ExiChek 50 strips does not establish its actual manufacturer. All prior main references preserved. Secondary directory evidence is separate from original printed code evidence. No clinical/regulatory validation is implied; software tests are deferred until catalogue completion.

## Draft intake through round 400 (2026-12-27)

The proposed catalogue reaches 2,349 verified photo-linked GTINs across 4,213 references and 4,169 source URLs. Six additional exact packages since round 399. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 401 (2026-12-27)

The proposed catalogue reaches 2,355 verified photo-linked GTINs across 4,219 references and 4,175 source URLs. Six additional exact retail packages since round 400. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 402 (2026-12-27)

The proposed catalogue reaches 2,363 verified photo-linked GTINs across 4,227 references and 4,183 source URLs. Eight additional exact retail packages since round 401. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 403 (2026-12-27)

The proposed catalogue reaches 2,370 verified photo-linked GTINs across 4,234 references and 4,190 source URLs. Seven additional exact retail packages since round 402. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 404 (2026-12-27)

The proposed catalogue reaches 2,379 verified photo-linked GTINs across 4,243 references and 4,199 source URLs. Nine additional exact retail packages since round 403. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 405 (2026-12-27)

The proposed catalogue reaches 2,389 verified photo-linked GTINs across 4,253 references and 4,209 source URLs. Ten additional exact retail packages since round 404. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 406 (2026-12-27)

The proposed catalogue reaches 2,397 verified photo-linked GTINs across 4,261 references and 4,217 source URLs. Eight additional exact retail packages since round 405. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 407 (2026-12-27)

The proposed catalogue reaches 2405 verified photo-linked GTINs across 4269 references and 4225 source URLs. Eight additional exact retail packages since round 406. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 408 (2026-12-28)

The proposed catalogue reaches 2415 verified photo-linked GTINs across 4279 references and 4235 source URLs. Nine additional exact retail packages and one original manufacturer package since round 407. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.

## Draft intake through round 409 (2026-12-28)

The proposed catalogue reaches 2424 verified photo-linked GTINs across 4288 references and 4244 source URLs. Nine additional exact retail packages since round 408. Secondary directory metadata remains separate from original printed barcode evidence. No clinical or regulatory validation is implied.
