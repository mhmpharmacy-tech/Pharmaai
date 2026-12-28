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

## Merged intake through round 425 (2026-12-28)

On owner request, forward-port 35 exact verified packages (31 Darukade, 3 Daroyab, 1 official manufacturer) to the current main, including the two new round-425 retail packages. Total: 2,561 distinct exact GTIN packages, 4,424 references, 4,382 unique source URLs. Preserve the independent PR65 archive of two unidentified photo observations (no exact GTIN), including its clinical and recognition safeguards. Treat catalogue groups and sources as descriptive only, not clinical or market-registration verification. No software tests/build/deploy run for this intake.

## Draft intake through round 426

Four additional exact Darukade retail packages with clean source-linked front images and manually corroborated original printed linear GTINs. Draft total 4,428 references, 2,565 distinct GTIN packages, 4,386 source URLs. Eight retail leads, three Daroyab and thirteen manufacturer leads held (including package volume conflict and non-photo renders). Preserve independent PR65 archive. Descriptive evidence only, not clinical or market registration verification. No software tests/build/deploy for this intake.

## Draft intake through round 427

Five additional exact Darukade retail packages with clean source-linked front images and manually corroborated printed linear GTINs. Draft total 4,433 references, 2,570 distinct exact GTINs, 4,391 source URLs. Six retail leads held (including a conflicting Eucalyptus original EAN versus tracking GTIN); one gallery incomplete. Three Daroyab and thirteen manufacturer leads held. Descriptive evidence only, not clinical or market registration verification. No software test/build/deploy for intake.

## Draft intake through round 428

Three additional exact Darukade retail packages with clean source-linked front images and manually corroborated original printed linear GTINs. Draft total 4,436 references, 2,573 distinct exact GTIN packages, 4,394 source URLs. Nine retail, three Daroyab and thirteen manufacturer leads held for inadequate original barcode or clean-front evidence. Descriptive evidence only, no clinical or registration claims. No software test/build/deploy for intake.

## Draft intake through round 429

Four additional exact Darukade retail packages with clean matching front and manually corroborated printed linear GTINs: Espiris Teb Viola, Biofed Lipohem, Kareba SPF50+ Oil-Free Light Beige and Kareba SPF50+ Anti-Aging. 4,440 references, 2,577 distinct exact GTINs, 4,398 source URLs. Eight retail, three Daroyab and thirteen manufacturer candidates held; Kareba normal-to-dry light beige has conflicting GS1 and linear codes. Descriptive evidence only, no clinical or registration claims. No software test/build/deploy.

## Draft intake through round 430

Four additional exact Darukade packages with manually corroborated printed linear GTIN and matching clean front: Gole-Banafsheh herbal syrup, Hemosom iron drops, Nano Heal SPF50+ invisible fluid and SAJ anti-chap cream. Draft contains 4,444 references, 2,581 exact distinct GTINs and 4,402 source URLs. Eight retail leads, three Daroyab and thirteen manufacturer leads held, including a retail lot-marked front and one manufacturer image HTTP503. No clinical or market registration claims; no software tests/build/deploy.

## Draft intake through round 431

Eight additional exact Darukade packages with matching clean front and manually corroborated original printed commercial GTIN. Zardband flaxseed powder and seven distinct Nano Heal packages (including separate jar and tube gel cream GTINs). Draft 4,452 references, 2,589 exact distinct GTINs and 4,410 source URLs; all previous 4,444 references preserved. Four retail, three Daroyab and thirteen manufacturer leads held for inadequate original code/front evidence. Descriptive catalogue only; no clinical or market-registration claims. No software tests/build/deploy.

## Draft intake through round 432

Nine additional exact Darukade packages, each with matching clean front and manually corroborated original printed commercial GTIN: Vaiodoora Violet syrup, Hemosom Forte iron drops and seven distinct Nano Heal presentations. Draft 4,461 references, 2,598 exact distinct GTINs and 4,419 source URLs; prior 4,452 references preserved. Three retail, three Daroyab and thirteen manufacturer leads held for inadequate original code evidence. Nor-bimatoprost serum concentration and regulatory status not verified. Descriptive catalogue only; no clinical/market-registration claims and no software tests/build/deploy.

## Draft intake through round 433

Six additional exact Darukade packages with manually corroborated original printed linear GTIN and clean matching front: Irofant 30 mL, Zardband Fennel, two distinct Rozhano sunscreens, Bionij thermal protect spray and Nano Heal lip balm. Draft 4,467 references, 2,604 exact GTINs, 4,425 source URLs; all previous 4,461 preserved. Independent main gained 100 browse-only Pillix references, not exact packages; preserve upon integration. Six retail and three Daroyab leads held. Descriptive evidence only; no clinical/market-registration claims and no software tests/build/deploy.

## Draft intake through round 434 (2026-12-28)

5 additional exact Darukade packages (2,609 distinct printed GTINs, 4,472 references, 4,430 source URLs). 1 supplement and 4 hygiene packages; 7 holds. Current main independently contains 100 additional browse-only Pillix rows; preserve on forward-port. All prior draft rows unchanged; no clinical/market-approval claims; software tests deferred.

## Draft intake through round 435 (2026-12-28)

7 new exact retail packages, 2,616 distinct printed GTINs and 4,479 references; source-linked clean fronts and manually corroborated linear barcodes. Two Bionij masks have a 300 mL retailer name and 300/450 options; only printed 450 mL package registered. All preceding rows preserved. Forward-port to latest main; do not drop independent Pillix metadata. No clinical/market approval claims; software tests deferred.
