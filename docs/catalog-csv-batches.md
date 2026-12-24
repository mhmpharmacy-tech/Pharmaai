# Catalogue CSV workflow

Run these commands from the repository root:

```sh
npm run catalog:csv -- references current-references.csv
npm run catalog:csv -- template reviewed-intake.csv
npm run catalog:csv -- stage reviewed-intake.csv staged-001
```

The first command exports the actual browse-only additions as UTF-8 CSV with a BOM (for Excel), including product identity fields and public source URLs. It does not include original photos, internal photo paths, or clinical recommendations. Its rows are source references, not cross-source package identities. The empty template is separate.

For staging, map permitted source data to the template fields: `source` (`pharmaai`, `darooyab`, `darukade`, or `photo`), stable `source_record_id`, canonical `package_id` (`pkg:...`), and `review_status`. Set `reviewed` only after a human or authorized reviewed crosswalk confirms the exact physical package. A source URL or similar product title is not a canonical ID. To deduplicate against all existing products, include their reviewed crosswalk rows in the input with source `pharmaai`; the browse-only export alone is not that crosswalk.

Staging keeps each canonical package once across sources, excludes packages already mapped to a reviewed `pharmaai` record, retains all eligible source references for new packages, and sorts IDs before splitting into files of 5,000 unique packages (the last file may be smaller). Conflicting mappings quarantine affected packages, and unresolved/invalid rows are separated in `needs-review.csv`. The output folder must be new. The script does not add products to the application, validate clinical facts, attest source completeness, or publish anything. Keep private source exports and staging output out of Git. The [comparative benchmark](catalog-size-benchmark.md) separately requires three complete, comparable snapshots.


## Merged baseline and next intake (2026-12-24)

PR #10 merged 2,813 browse-only source references, including 1,413 unique packages whose exact photographic front and printed linear GTIN were matched. The verified set contains 1 medicine, 375 supplements, 1,024 care/hygiene products, and 13 medical devices. These counts do not establish national coverage or regulatory approval; the remaining source references are not additional verified packages. The first 5,000-package milestone has 3,587 packages remaining.

Continue incremental intake on a separate draft branch, with independent collection, photo/printed-code review, manufacturer-source checks, and centralized deduplication/registration. DarooYab's current sitemap has been attempted; do not repeat raw collection of that snapshot. Keep candidates without a matching original package photo and readable printed GTIN outside the verified count. Preserve exact strength, form, size, pack count, manufacturer role, variant and credited photo URL; use the package code only for that package. Public sightings do not prove current Iranian market registration or availability. The merged baseline passed 122 unit tests, type checking, structural audit and production build. Do not treat this as validation of later intake.
