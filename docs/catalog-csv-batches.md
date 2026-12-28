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

## Draft intake through round 411

4,304 reference rows, 4,260 unique source URLs, 2,440 exact printed GTIN packages. Nine additional retailer packages, all prior 4,295 rows retained. Package evidence only, not current registration or clinical validation.

Round 411 manufacturer supplement: Jaber Ebne Hayyan Budenix budesonide nasal spray 64 mcg per metered dose, 120 puffs, 8 mL, exact printed linear barcode. Total 4,305 reference rows / 4,261 source URLs / 2,441 unique verified packages; existing browse-only reference retained.

## Draft intake through round 412

4,315 reference rows, 4,271 unique source URLs, 2,451 exact printed GTIN packages. Ten additional retailer packages, all prior 4,305 rows retained. Package evidence only, not current registration or clinical validation.

## Draft intake through round 413

Twelve further exact Darukade packages have matching original printed linear GTIN evidence and a separate product image (two provisional herbal medicines, two supplements, one examination glove, seven personal-care packages). The draft now has 4,327 source references, 2,463 unique exact GTIN packages and 4,283 distinct source URLs, while main remains at 2,431 exact packages. The 206 unverified secondary Pillix GTINs are not counted. No clinical validation, market authorization, or live availability is inferred.

## Draft intake through round 414

Eight new exact Darukade packages (six personal-care products, one supplement and one examination-glove pack) pass original printed GTIN and photo review. One prior Ormus Retinol 0.5% 30 mL GTIN (06260002541138) is now quarantined, because the 1% 30 mL presentation bears the same printed code. The prior reference and photo remain; neither strength is treated as an exact barcode match pending clarification. Net growth seven exact packages: 4,335 references, 2,470 exact GTINs, 4,291 unique URLs. Main still has 2,431 printed-code rows including the one newly disputed; the correction must be included in the next integration. No clinical verification or market-status claims.

## Draft intake through round 415

Eight additional Darukade packages have matching original printed GTINs and clean front images: one provisional herbal medicine, one supplement, one examination-glove pack and five personal-care products. The MIOL AD label's inconsistent vitamin A units are explicitly flagged and not used as validated potency. The previous Ormus retinol conflict remains quarantined. Draft: 4,343 references, 2,478 exact GTIN packages and 4,299 distinct source URLs. Main remains 2,431 printed codes, including one disputed. These records establish package identity only, not clinical or regulatory validation.

## Draft intake through round 416

Nine distinct retail packages added using exact front images and manually corroborated original printed linear GTINs. The draft now has 4,352 reference records and 2,487 non-conflicting exact package codes; the 2,520-code integration milestone remains pending. Product categories are provisional and this does not establish clinical verification, regulatory approval or availability. Three screened retail records are held for missing original linear barcode evidence; Daroyab and manufacturer screening are documented separately. The Ormus Retinol 0.5%/1% conflicting code remains quarantined.

## Draft intake through round 417

Ten distinct retail packages added using exact front images and manually corroborated original printed linear GTINs. The draft now has 4,362 reference records and 2,497 non-conflicting exact package codes. Two retail candidates held for missing original linear barcode evidence. Categories are provisional, not clinical or regulatory validation. Ormus Retinol shared-code quarantine maintained; independently screened manufacturer and Daroyab candidates remain separate.

## Draft intake through round 418

Eight distinct retail packages and one Daroyab physical-package identity (Hydrocortisone-Emad acetate 1% topical ointment, 15 g, original EAN 6260349400099) added using exact front images and manually corroborated linear codes. Draft now includes 4,371 references and 2,506 non-conflicting package codes. Four retail candidates lack original linear evidence and remain held. All prior records remain unchanged; Ormus Retinol shared-code quarantine retained. This is package identity only, with provisional categories, not clinical or regulatory validation.

## Draft intake through round 419

2,515 unique exact package GTINs with matching source-linked package photos; 4,380 total reference records and 4,336 unique source URLs. Nine additional Darukade packages (seven hygiene, one supplement, one provisional device); all prior catalogue rows preserved. Ormus conflicting code remains quarantined. No regulatory approval or clinical validation is implied. Software tests remain deferred until catalogue completion.

## Draft intake through round 420

2,526 unique exact packages; 4,391 reference records, 4,347 unique source URLs. Eleven newly verified packages, nine retail and two Daroyab originals. Prior records preserved. Quarantined Ormus conflicting code remains excluded. No current market approval or clinical validation implied. Software tests deferred until catalogue completion.
