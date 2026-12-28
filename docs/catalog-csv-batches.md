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

## Merged intake through round 435 (2026-12-28)

2,616 distinct printed GTIN packages, 4,579 reference records and 4,537 unique source URLs. Forward-port 43 exact retail package records from the superseded draft and current intake, preserving all 4,536 previous main rows, including 305 Pillix records (reference-only, not exact GTIN verification). Two Bionij masks register the printed 450 mL presentation only, despite retailer 300 mL title and variant options. No changes to clinical engine or scanner; no clinical or market approval claims; software tests deferred.

## Draft intake through round 436

Eight additional exact packages from original Darukade product fronts and manually corroborated printed linear GTINs: Masoument 60 lozenges and seven Bionij hygiene presentations. Main baseline 4,579 references / 2,616 exact unique GTINs; draft 4,587 references / 2,624 exact unique GTINs. Preserved all prior rows, independent clinical/security changes and quarantine exclusions. Classification provisional, package identity only; no clinical validation or current Iranian registration claim. Four Darukade leads held (missing original linear barcode), Daroyab conflicting NaCl 0.45% 500/1000 mL original code excluded. Tests and deployment deferred until catalog complete.

## Draft intake through round 437

Seven exact Darukade packages added: DicolicGut simethicone 40 mg/mL oral drops 30 mL; five Bionij products (Nutrition shampoo 250 mL, baby face cream 55 mL, kids detangling spray 160 mL, Nutrition mask printed 450 mL, Elixir serum 160 mL); Gil Beaute Solactiv mineral tinted light beige SPF50+ 40 mL. Draft 4,594 records and 2,631 distinct printed GTINs, all 4,587 prior rows preserved. Pharmafix FIX1510 held because no clean exact front without visible tracking sticker; IPP NaCl0.9% 500/1000 mL conflicting shared GTIN excluded. Package verification not clinical/regulatory validation. Software tests and deployment deferred until catalogue completion.

## Draft intake through round 438

Eleven additional printed-GTIN packages: Menthazin 60 chewable lozenges (500 mg nominal presentation; printed active quantities retained), Mucilex 24 × 3 g flaxseed sachets, Rose Maryam Nitrotex S 50 gloves, Bionij Nutrition hair cream 150 mL, seven Gil Beaute facial care presentations. Main baseline 4,579 references / 2,616 exact GTINs; draft 4,605 references / 2,642 exact GTINs. All 4,594 prior draft rows preserved. Ferbolin 15 mL held for tracking-only evidence. Original EAN and clean exact fronts confirmed, no current regulatory/clinical claim. Clinical, scanner and security code untouched; tests/deployment deferred until catalogue completion.

### Round 439 (2026-12-28)
Added 10 exact printed-GTIN packages from 12 Darukade galleries (48 original source images), including nine new reference IDs and one in-place upgrade (Gil Beaute Lissactiv eye cream, existing listing/photo/node retained). Totals: 2,652 unique GTIN packages, 4,614 references, 4,572 distinct source URLs. Cough Fairy volume remains unverified (retailer lists 120 mL); Silene MH-502T is an environmental humidifier, not an independently confirmed regulated medical device. Three Daroyab and thirteen manufacturer leads stayed HOLD; Ferrous Sulfate Exir original barcode was visible but independent clean front unavailable. No clinical/market registration claim. Software tests remain deferred.

### Round 440 (2026-12-28)
Seven additional exact printed-GTIN packages from 12 Darukade galleries (46 original source images); all 4,614 prior references unchanged. Total 2,659 exact packages, 4,621 references, 4,579 source URLs. Original packaging resolves Delbesto sunscreen EAN against a false decoder result, and Emoni Brilliant front nominal 15mL is retained with incompatible rear fluid-ounce wording recorded. Five Darukade leads, three Daroyab leads, thirteen manufacturer leads remain HOLD due to missing readable original linear or clean front evidence. No clinical/market approval claim; software tests deferred.

### Round 441 (2026-12-28)
Eight additional exact printed-GTIN packages from 12 Darukade galleries (47 source images); all 4,621 earlier references unchanged. Total 2,667 exact packages, 4,629 references, 4,587 source URLs. TusiBeN 150mL exact label ingredient quantities documented; Razin nominal tablet weight not treated as active strength, and Alphagest enzyme activity not treated as milligrams. Four Darukade, three Daroyab and eleven official manufacturer candidates remain HOLD. No clinical/market approval claim; software tests deferred.

## Draft intake round 442 (2026-12-28)

8 additional exact GTIN packages (Darukade) with original linear barcode and matching package fronts. Draft totals: 2,675 exact packages; 4,637 references; 4,595 unique source URLs. 12 galleries/47 source images reviewed. Four retail holds remain outside verified data (Colguard, PediaWell Iron, MQ Rapid Acne Relief, Beauty Skin Vitamin C Serum), three Daroyab and thirteen official manufacturer entries remain on hold. Identity only; no current regulatory status or clinical validation inferred. Main remains unchanged. Software tests deferred until catalogue completion.

## Draft intake round 443 (2026-12-28)

6 additional exact GTIN packages (Darukade); 2,681 exact packages, 4,643 references, 4,601 distinct source URLs in draft. 12 galleries and 47 source photos inspected. Six retail holds: Red Cold, Bamizine and four Beauty Care packs with readable lot/date on the only frontal composite. Daroyab 3 and official manufacturer 13 held for insufficient printed original barcode evidence. Identity only; main unchanged, clinical/market approval not asserted. Software tests remain deferred.

## Draft intake round 444 (2026-12-28)

9 additional exact printed GTIN packages; 2,690 verified package identities, 4,652 references, 4,610 unique URLs in draft. 12 galleries/46 images manually screened. Lactogan, Dicavit Omega 3 (visible blister lot/date), and Hydracne pump 80mL held. Daroyab 3 and manufacturer 11 held for insufficient exact barcode evidence. Main unchanged, no clinical/current market claims; software tests deferred.

## Draft intake round 445 (2026-12-28)

8 additional exact printed GTIN package identities; draft 2,698 exact packages, 4,660 references and 4,618 source URLs. 12 galleries/44 images screened. Four holds: Unikcare sterile gloves (lot/date), Emoni 5-Peptide deep anti-wrinkle cream, Anaheal 1200 and Elis fennel (no original linear). Daroyab 3 and Dineh 6 held; Alhavi access challenge, stopped source without bypass. Main unchanged; clinical and market status not asserted, software tests deferred.

## Draft intake round 446 (2026-12-28)

Six exact new package identities; draft 2,704 exact GTINs, 4,666 references, 4,624 unique source URLs. 11 complete galleries, one incomplete (saffron; three failed images), 43 images; five other retail holds. Daroyab 3, Ramo Pharmin 6 and Dineh 5 held. Package identity only, not clinical or market approval. Tests deferred.
