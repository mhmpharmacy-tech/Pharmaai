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

## Main integration through round 410

4,295 reference rows, 4,251 unique source URLs and 2,431 unique exact printed GTIN packages. Preserves all 4,207 prior main rows; adds 87 retail packages and one manufacturer package (Exir ondansetron oral solution). These entries are package evidence only, not clinical or regulatory validation. Secondary Pillix GTINs remain unverified and excluded from exact counts.

## Merged intake through round 420

2,526 unique exact packages; 4,391 reference records, 4,347 unique source URLs. 96 new exact package identities (92 Darukade, three Daroyab, one manufacturer) and one quarantined conflicting Ormus code, net +95 printed codes. Prior source records retained. Retail and original manufacturer observations, not current market approval or clinical validation. Software tests deferred until catalogue completion.

## Draft intake through round 421

2,535 exact packages, 4,400 total reference records and 4,356 unique source URLs. Nine added exact package identities (seven Darukade, one Daroyab, one manufacturer); all prior rows preserved. Evidence of product packaging only, not current regulatory approval or clinical validation. Software tests deferred until catalogue completion.

## Draft intake through round 422

Ten additional exact Darukade retail packages with clean source-linked front images and manually corroborated original printed linear GTINs. Draft total: 4,410 references, 2,545 unique exact GTIN packages, 4,366 unique source URLs. Two retail candidates, three Daroyab candidates, six Exir and seven Jaber manufacturer leads remain held for insufficient exact evidence. Catalogue categories and source evidence are descriptive, not regulatory/clinical validation. No clinical engine changes or deployment.

## Draft intake through round 423

Five additional Darukade retail packages and one exact Daroyab Ghazi Glycine 1.5% sterile irrigation 1000 mL bottle, not for injection, with clean source-linked front and original printed linear GTINs. Draft total: 4,416 references, 2,551 unique exact GTIN packages, 4,372 unique source URLs. Six retail candidates held without original linear evidence, one gallery incomplete; two Daroyab and thirteen official maker candidates held. Descriptive catalogue evidence only, no clinical or market registration claims. No engine changes or deployment.

## Draft intake through round 424

Seven additional Darukade retail packages and one exact Daroyab Shahid Ghazi sodium bicarbonate 7.5% I.V. infusion 50 mL vial with source-linked clean front and independently corroborated original printed linear GTINs. Draft total: 4,424 references, 2,559 unique exact GTIN packages, 4,380 unique source URLs. Four retail leads held and one gallery incomplete; two Daroyab and thirteen official manufacturer leads held. Catalogue evidence is descriptive; no clinical or market registration claims. No engine changes or deployment.
