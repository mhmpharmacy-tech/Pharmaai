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

## Evidence quarantine: Opheen two 14-tablet references (2027-01-02 UTC)

Catalogue-only correction proposed after checking the archived R514 witness mapping: the Opheen Migraine and Opheen Period Pain entries each cite the same manufacturer composite for front and barcode; the required independent physical pair is not established. The historical candidate codes 06269470803793 and 06269470803816 are held from exact recognition and verified export; source and 14-tablet browse identity remain. No assertion that either code is incorrect, no conflation with 20-tablet presentations, and the separately evidenced Opheen Acetaminophen 500 mg ×14 remains unchanged. If integrated, 3,694 exact packages across 6,063 references and 6,021 distinct URLs. Original independent front and rear evidence required to restore exact eligibility. Software tests/build/deployment deferred.

## Merged intake through round 644 (2027-01-01)

3,696 unique retail packages with matching source-linked package photos and original printed linear GTINs; 6,063 browse-only references including 6,021 source URLs. Net 91 additional exact packages since main R625 (92 new exact packages and one prior GTIN quarantined), with 92 added reference rows. All prior conflict quarantines preserved. Retailer observations, not current official market approval or clinical validation. Software tests remain deferred until catalogue completion.

## Merged intake through round 378

The reconciled catalogue contains 2,185 verified photo-linked GTINs across 3,845 browse-only references with 3,802 source URLs. Rounds 377–378 add 15 exact packages; two AquaGum presentations remain unverified browse references with their conflicting GTIN mappings quarantined and excluded from exact GTIN recognition. Existing verified records are retained once.

## Merged intake through round 386 (2026-12-30)

The reconciled catalogue reaches 2,250 exact photo-linked GTIN packages across 4,114 references and 4,070 source URLs. The forward-port adds 65 exact packages, including one in-place seller reference promotion and three manufacturer-labelled presentations. All 205 Pillix browse-only records and 206 secondary GTIN metadata records are retained distinctly, without treating them as physical package evidence. Both AquaGum mappings remain quarantined. No clinical or regulatory validation is implied. Software tests deferred until catalogue completion.

## Merged intake through round 399 (2026-12-30)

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

## Catalogue-only forward-port through round 503

3,060 unique exact GTIN packages across 5,323 catalogue references and 5,281 distinct URLs. 82 additional exact packages and one browse-only quarantined Sizin reference. All existing main rows and independently added browse-only references preserved. Packaging observations, not regulatory or clinical validation. Tests deferred.

## Draft intake through round 504
Eleven exact source-linked packs added: three supplements, one washable fabric mask (no protection rating inferred), and seven personal-care variants. The X-Mart Royal Collagen listing title says 30 but both photographed labels say 60; registered as 60 only. All codes are original commercial linear GTINs with exact clean front links; manufacturer roles are not inferred where absent. Package identity only, not clinical or regulatory validation.

## Draft intake through round 505
Five exact source-linked packages: X-Mart Biotin 1000 mcg tablets ×60, Victoria Rose Olive/Avocado/Blueberry hand creams 100mL and Sensual Keratin rinse-off hair mask 250mL. Original commercial linear GTINs manually corroborated, clean fronts linked. Seven other photographed listings remain on hold for missing/invalid GTIN, conflicting producer, or visible lot data. Identity evidence only.

## Draft intake through round 506
Six exact source-linked packages: Emsig ML110 massager, Parjak chamomile shampoo, Nostalgic shea butter rinse-off hair mask, Skovit Azesal body spray, X-Mart Neuroviton tablets and Victoria Rose Pomegranate hand cream. Original commercial linear GTINs manually corroborated; clean front images linked. Parjak 450g and 16 fluid oz retained as printed, no conversion to retailer 450mL. Six other listings held. Identity evidence only.

## Draft intake through round 507
Nine exact packages, including one official Alborz Darou Diphenhydramine Compound syrup 60mL (12.5mg diphenhydramine HCl + 125mg ammonium chloride per 5mL; distinct from the elixir), eight retail exacts: Beurer LR330 environmental appliance, Emsig MG80 Plus massager, Nostalgic Macadamia hair mask and Shea Butter two-phase spray, and four Parjak hair-care variants. Exact printed mass retained, no conversion; original commercial linear GTINs manually corroborated and clean fronts linked. Four retail and fourteen manufacturer/other candidates held. Package identity only.
