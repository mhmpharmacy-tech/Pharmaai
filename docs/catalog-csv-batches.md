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

## Merged intake through round 450 (2026-12-27)

2,741 unique retail packages with matching source-linked package photos and printed GTINs; 4,703 browse-only references, including 4,661 source URLs. 11 additional exact packages (0 reference-only upgrades in place); AquaGum and Zakhmiran conflicts remain outside main. Retailer observations, not current official market approval or clinical validation. Software tests are deferred until catalogue completion.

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

## Merged intake through round 435 (2026-12-28)

2,616 distinct printed GTIN packages, 4,579 reference records and 4,537 unique source URLs. Forward-port 43 exact retail package records from the superseded draft and current intake, preserving all 4,536 previous main rows, including 305 Pillix records (reference-only, not exact GTIN verification). Two Bionij masks register the printed 450 mL presentation only, despite retailer 300 mL title and variant options. No changes to clinical engine or scanner; no clinical or market approval claims; software tests deferred.

## Integrated catalogue through round 446 (2026-12-28)

2,704 unique packages with matching source-linked package photos and original printed linear GTINs; 4,666 references including 4,624 distinct source URLs. Forward-ported 88 exact packages, including one guarded in-place upgrade (Darukade 27573) preserving source and listing nodes; every previous main reference otherwise unchanged. Independent engine/security/UI changes retained, including PR75. Package identity only; no current clinical/regulatory validation. Software tests/build/deployment deferred.

## Draft intake through round 447 (2026-12-28)

Eight additional exact Darukade packages, including two explicitly labelled herbal supplements, with original printed linear GTINs manually corroborated and source-linked clean fronts. Draft totals: 2,712 unique exact packages, 4,674 reference records, 4,632 unique source URLs. Four retail packages held (including two original codes without clean non-traceable fronts); three Daroyab and twelve manufacturer leads held for insufficient exact original barcode evidence. All 4,666 merged reference rows preserved. No clinical or official market-registration claims; software tests/build/deployment deferred.

## Draft intake through round 448 (2026-12-28)

Nine additional exact Darukade packages, including Cardiatonic syrup and Ginartexir capsules (provisional herbal-drug grouping), with source-linked clean fronts and manually corroborated printed linear GTINs. Cardiatonic volume and Ginartexir extract amounts not established from label. Draft total 2,721 exact packages / 4,683 references / 4,641 source URLs. Three retail, three Daroyab and twelve maker leads held. All 4,674 prior draft records preserved. No clinical or regulatory verification claims; software tests/build/deployment deferred.

## Draft intake through round 449 (2026-12-29)

Nine additional exact Darukade packages, including Zardband Bronconature 120 mL, AVA latex gloves size S 100 by weight, and Trim Life chocolate whey protein 2270 g, with manually corroborated printed linear GTINs and source-linked clean fronts. Three retail leads held, including ProVit Baby 30 mL with traceable front and Erikeh makeup remover with tracking sticker. Daroyab three and manufacturer twelve leads held. Draft 2,730 exact packages / 4,692 references / 4,650 unique source URLs; all prior 4,683 rows preserved. No clinical or regulatory validation; software tests/build/deployment deferred.

## Draft intake through round 450 (2026-12-29)

Eleven additional exact Darukade packages, including Diansul and Alovit herbal syrups, 1st Max latex examination gloves L100, and three Baby Born skincare packages. Two retailer BB shade labels conflict with printed Natural Beige; exact printed shade retained, not a separate inferred shade. Diansul volume remains unestablished. One retail, three Daroyab and twelve manufacturer leads held. Draft 2,741 exact packages / 4,703 references / 4,661 unique source URLs; all 4,692 prior rows preserved. No clinical or market-registration validation; software tests/build/deployment deferred.

## Draft intake through round 451 (2026-12-29)

Nine additional exact Darukade packages, including herbal Medeh syrup (120 mL), Erikeh and CB Paris lip balms, four Baby Born skincare packages, Petal Rose SPF90 and Erikeh hand and nail cream. Clean bottle-only/tube-only fronts exclude readable tracking labels where required. Ustukhuddus syrup held for readable lot on all fronts; Rojan antigen kit and MagniPad held for absent original linear barcode. Three Daroyab and twelve manufacturer page leads held, including two checksum-valid Ofogh codes pending independent physical-package corroboration. Draft total 2,750 exact packages / 4,712 references / 4,670 unique source URLs; all 4,703 previous draft rows preserved. Package identity only, not clinical or regulatory verification; software tests/build/deployment deferred.

## Draft intake through round 452 (2026-12-29)

Nine additional exact Darukade packages: Kondor Majoon 120 mL, Urtiherb 30 capsules, Romina sunscreen lotions in two presentations, Delbesto vitamin E lip balm, two Petal Rose products, and Formes pump and jar. Kondor ingredient percentages are internally inconsistent, so strengths are not asserted. Delbesto manually read EAN differs from decoder output and is corroborated by printed tracking GTIN. Three retail, three Daroyab and twelve manufacturer page leads held for lack of exact original readable linear barcode. Draft 2,759 exact packages / 4,721 references / 4,679 unique URLs; all 4,712 previous draft rows preserved. Package identity only; no clinical or regulatory claims. Software tests/build/deployment deferred.

## Draft intake through round 453 (2026-12-29)

Nine exact Darukade packages: Cypota oral solution 200 mL with manually corroborated curved bottle EAN and printed ingredients; Memomax 10 × 10 mL sachets, explicitly a supplement; seven Romina hair/skin care packages. Bladder syrup 120 mL held because export EAN and tracking GTIN disagree on the carton. Avico masks and Detoxine hold for no original linear. IPP dextrose5% 500/1000 mL share a code in artwork and remain quarantined. Ofogh three checksum-valid Opheen codes held because official images are same-geometry promotional renders, not independently confirmed physical packages; other maker and Daroyab candidates remain held. Draft 2,768 exact packages / 4,730 references / 4,688 unique URLs; all prior 4,721 records preserved. Package identity only; no clinical/regulatory claims; software tests/build/deployment deferred.

## Draft intake through round 454 (2026-12-29)

Nine exact Darukade packages: Nextyle vitamin E 400 IU 60 softgels, Medoux surgical three-ply blue masks 10 pieces, and seven Romina hair/skin care packages. Original printed EANs manually corroborated; Medoux manufacturer not independently established and Romina anti-blemish 40 mL carton/tube ingredient discrepancy is recorded without formulation assertion. Somazina, Levornitine and Jellia held for missing original linear barcode. Three Daroyab and twelve maker leads held. Draft 2,777 exact packages / 4,739 references / 4,697 unique source URLs; all prior 4,730 records preserved. Package identity only; no clinical/regulatory claims; software tests/build/deployment deferred.

## Draft intake through round 455 (2026-12-29)

Eight exact Romina hair and skin care packages: three shampoos, two rinse-off masks, sebum control and anti-acne gels, and vitamin C face wash. Original printed linear EANs manually corroborated; three tube-only fronts selected to exclude carton stickers. Gastrocoat 200 mL has readable original EAN but all front views show readable lot, held. Strocol, Arad Teb green masks and Beurer BC80 have no original readable linear, held. Three Daroyab and nine manufacturer leads held. Draft 2,785 exact packages / 4,747 references / 4,705 unique URLs; all prior 4,739 records preserved. Package identity only; no clinical or regulatory claims; tests/build/deployment deferred.

## Draft intake through round 456 (2026-12-29)

Six exact packages: Nextyle melatonin 10 mg 30 tablets (explicitly supplement), Petal Rose hyaluronic acid hair mask 300 mL, three Romina hair/face products and Formes hair cream 475 mL/475 g (both quantities printed; no conversion). Healthica iron drops have batch markings on the only complete front; two Formes mask fronts expose tracking labels. Other three retail, three Daroyab and twelve manufacturer leads held. Draft 2,791 exact packages / 4,753 references / 4,711 unique URLs; all prior 4,747 records preserved. Package identity only; no clinical or regulatory claims; software tests/build/deployment deferred.
