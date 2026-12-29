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

## Merged intake through round 503 (2026-12-27)

3,060 unique retail packages with matching source-linked package photos and printed GTINs; 5,023 browse-only references, including 4,981 source URLs. 4 additional exact packages (0 reference-only upgrades in place); AquaGum and Zakhmiran conflicts remain outside main. Retailer observations, not current official market approval or clinical validation. Software tests are deferred until catalogue completion.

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

## Round 456 integration checkpoint (2026-12-29)

Forward-ported 87 exact retail package identities from intake rounds 447–456. All 4,666 prior main references preserved; the integrated 4,753 references exactly match the audited draft data, including 2,791 unique original printed GTINs and 4,711 unique source URLs. No clinical, engine, authentication, scanner or deployment changes. Static package identity audit only; software tests/build/deployment deferred.

## Round 472 integration checkpoint (2026-12-29)

Forward-ported 89 exact printed GTIN packages (88 Darukade and one Daroyab) against the current main, including the four R472 records. All 4,753 previous main reference records retained unchanged. The integrated data has 4,842 references, 2,880 unique exact GTIN packages, and 4,800 unique source URLs, matching the audited draft rows. Only the six catalogue-specific files changed; independent clinical engine, authentication, interactions, scanner and UI changes preserved. Retail package identity is not clinical or regulatory validation. Software tests/build/deploy deferred.

## Round 487 integration checkpoint (2026-12-29)

Forward-ported 98 exact printed GTIN packages from the audited intake since R472 (97 Darukade, one official manufacturer). All 4,842 previous main reference rows retained unchanged. Integrated 4,940 reference rows, 2,978 unique printed GTIN packages, 4,898 unique source URLs. Only six catalogue-specific paths changed; independent clinical engine, authentication, interaction, scanner and UI changes preserved. Retail package identity is not current clinical or regulatory validation. Software tests/build/deploy deferred.

## Draft intake through round 488

Six additional exact retail package identities, five Fade Out creams and one Ormus gel mask. All 4,940 previous main rows preserved; draft 4,946 references, 2,984 unique printed GTINs, 4,904 source URLs. Six retail, three Daroyab and twelve manufacturer leads remain HOLD due to insufficient original linear or clean-front evidence. No clinical or current regulatory claims; software tests/build/deployment deferred.

## Draft intake through round 489

One additional exact retail package, Dermal Focus Eyesolia 15mL, with clean tube-only front and printed original linear GTIN. All 4,946 previous draft rows retained; 4,947 references, 2,985 distinct GTIN packages, 4,905 source URLs. Eleven retail leads held, including three with printed GTIN but no clean front; three Daroyab and six Kimia Kala Razi leads held. Vana official source stopped after two consecutive HTTP500 responses. Package identity only; software tests/build/deploy deferred.

## Draft intake through round 490

Nine additional exact retail identities (seven Dermal Focus products and two Oxygen Plus masks), clean source-linked fronts and manually corroborated original printed linear GTINs. All 4,947 former draft rows preserved; 4,956 references, 2,994 unique GTINs, 4,914 distinct source URLs. Three retail, three Daroyab and twelve official maker leads held. Device label names are not independent certification. No clinical or regulatory assertions; software tests/build/deploy deferred.

## Draft intake through round 491

Eight additional retail package identities with original commercial linear GTINs (seven Dermal Focus products and one Guangdong Zhizhen respirator). Respirator expressly labelled medical use prohibited and categorized as non-medical hygiene, not medical device certification. All 4,956 former draft rows preserved; 4,964 references, 3,002 distinct printed GTINs, 4,922 URLs. Four retail, three Daroyab, twelve maker leads held. No clinical/regulatory assertions; software tests/build/deploy deferred.

## Draft intake through round 492
- Seven new exact package references from Darukade: 22329, 22330, 22339, 22347, 22502, 23366, 23714. Each has a matching clean front and manually read original linear GTIN; category labels remain provisional.
- Hayat Teenager mask package count and color not independently established; no certification claim. Eyesolia wrinkles distinct from the anti-puffiness listing by original printed GTIN.
- Current draft: 4,971 references, 3,009 unique exact GTIN packages, 4,929 unique source URLs. Previous 4,964 references preserved; no clinical or current-registration inference.

## Draft intake through round 493
- Five exact packages verified from Darukade: 12464, 12465, 19176, 26245 and 28161. Original commercial linear GTIN manually corroborated against exact packaging; prior 4,971 references retained.
- ColaGel 30×5g ligaments/tendons variant separated from other formulations. MQ 100g not converted to volume; Yesty packages with tracking label visible held. No clinical/regulatory inference.
- Draft: 4,976 references, 3,014 unique exact GTIN packages, 4,934 source URLs.

## Draft intake through round 494
- Four exact Darukade packages: 10956, 17932, 23133, 23146. One exact Daroyab package: I.Uric 60 capsules, original printed EAN 6268055703886. Clean front photo, manufacturer/strength not established; rear witness retained privately. Category provisional.
- Traditional medicine label for Ambarbaris syrup 120mL is packaging information, not clinical or current-registration verification. Hold unclean fronts, tracking-only and unreadable commercial barcodes.
- Draft: 4,981 references; 3,019 unique exact GTIN packages; 4,939 source URLs. Previous 4,976 references preserved.

## Draft intake through round 495
- Six exact Darukade packages: 10531, 20337, 23167, 34023, 6471, 6475. All have manually read original linear GTIN and clean exact front. Setak category remains provisional; Derma Luxe label lists sulfates, so retailer sulfate-free wording not carried forward.
- Draft: 4,987 references; 3,025 unique exact GTIN packages; 4,945 source URLs. All 4,981 prior rows retained. No independent clinical or market-registration claim.

## Draft intake through round 496
Three new unique packages from Darukade: Setak five-herb mixture (500 ± 5 mL), Sizin covered hot-water bottle (2 L), and Rene Furterer Curbicia purifying clay shampoo-mask (200 mL). Original commercial linear GTIN, distinct clean front, exact presentation and source matched. Nine other galleries remain on hold; no clinical or regulatory claims. Draft: 4,990 references and 3,028 exact GTIN packages. Main independently advanced with 100 browse-only Pillix references; preserve those and other independent main changes at integration. No build, deployment or runtime changes.

## Draft intake through round 498
Seven additional exact package identities (ADRA two intimate gels and foam, Samanik Collagen, Flovio cream, Babyland 471 bottle, Setak ten-herb mixture). R497 was a no-op after evidence review. Original linear GTIN, exact front, and package details corroborated; unverified manufacturer roles remain explicitly qualified. Five other galleries held. Draft 4,997 references / 3,035 exact GTIN packages. Live main contains 5,240 references including 300 independent browse-only additions since R487; integration must preserve independent catalogue and clinical changes. No tests/build/deployment.

## Draft intake through round 499
Five new exact package identities: four Darukade (Creme 21, Viergo, Sugarheal, Bergamia) and one Daroyab MyVitamins Coconut + Collagen. Two Magnum Daroyab candidates match existing exact Darukade GTINs and do not increase package count. Sizin covered 31510 and uncovered 32810 have identical printed commercial GTIN 06263385600324; both excluded from exact barcode lookup pending independent adjudication, prior reference retained as browse-only. Net four exact packages, draft 5,002 references / 3,039 exact packages. No clinical, regulatory, test, build or deployment claims.

## Draft intake through round 500 (2026-12-29)

3,045 unique exact source-linked GTIN packages across 5,008 catalogue references and 4,966 distinct URLs. Six additional physical packages (four Darukade, two Daroyab); all earlier rows unchanged. Sizin GTIN remains quarantined. Retailer/manufacturer packaging observations only, not regulatory or clinical validation. Software tests deferred until catalogue completion.

## Draft intake through round 501 (2026-12-29)

3,049 unique source-linked exact GTIN packages, 5,012 catalogue references and 4,970 URLs. Four additional physical packages; previous rows preserved. Product identity only, not clinical or regulatory validation. Tests deferred until catalogue completion.

## Draft intake through round 502 (2026-12-29)

3,056 unique exact GTIN packages, 5,019 catalogue references and 4,977 distinct source URLs. Seven additional physical packages; earlier entries preserved. Retailer packaging observations only, not current regulatory or clinical validation. Software tests deferred until catalogue completion.

## Draft intake through round 503
Four source-linked distinct Erikeh packs were added (30mL serum, 200mL body lotion, 50mL face gel cream, 50mL tinted sunscreen). Original commercial linear GTINs were corroborated on the exact photographed cartons; clean front images are linked. BioFormula Cystine B6+Zinc from Daroyab already exists by GTIN and was not counted again. This is package identity evidence, not clinical validation.
