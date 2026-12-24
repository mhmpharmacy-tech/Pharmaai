# Compare exact package coverage separately with DarooYab and Darukade

The goal is for PharmaAI to have strictly more verified, distinct packages than **each** external catalogue, with missing products from the union tracked independently. Equal size is not a win. Being larger also does not prove that every competing product is included.

## What counts

One package identity is a reviewed presentation: product, manufacturer, strength/concentration where applicable, form, package count/volume, and any identity-bearing variant. A different strength, bottle volume, or separately sold variant does not collapse merely because the brand matches. Product page IDs, search result counts, menu links, clinical monographs, and photos are not equivalent to exact package identities. An independently verified IRC/GTIN crosswalk can support the identity review; bare similarity in titles is not enough. Keep uncertain identities as unresolved until reviewed.

## How to measure

`npm run catalog:benchmark` reports the current local reference-row baseline and explicitly marks the competitive comparison as unavailable. For a competitive measurement, normalize three authorized snapshots (PharmaAI, DarooYab, Darukade) against the same reviewed package crosswalk. Keep raw exports, credentials, and reviewer evidence in authorized storage, out of this repository. Do not mark an export complete merely because one site's public navigation was captured. A same-date, same-scope comparison is required; any candidate exclusions such as archived SKUs must be applied identically and documented with the scope.

Each snapshot uses these fields (illustrative values, not data):

```json
{
  "source": "darooyab",
  "asOf": "2026-12-19",
  "scope": "iran-retail-package-snapshot",
  "identityRevision": "reviewed-crosswalk-v1",
  "complete": true,
  "unresolvedRows": 0,
  "packageIds": ["pkg:example-10mg-30", "pkg:example-20mg-30"]
}
```

`npm run catalog:benchmark -- /path/pharmaai.json /path/darooyab.json /path/darukade.json`

Append `--diff` to print the missing canonical IDs for an internal import queue, not merely the gap count. The tool is read-only and does not fetch or import data. The declaration that a snapshot is complete and its identities reviewed must be supported by retained source evidence; the script cannot independently attest to those assertions. Repeated IDs count once within a snapshot and once across the union. Differing dates/scopes/crosswalks, unresolved records, and partial or empty exports never produce a win. A non-comparable comparison exits with status 2; malformed input exits with status 1.

## Evidence available today

Darukade has [publicly reported over 50,000 products](https://www.linkedin.com/posts/darukade_%D8%AF%D8%A7%D8%B1%D9%88%DA%A9%D8%AF%D9%87-%D8%B4%D8%A8-%DB%8C%D9%84%D8%AF%D8%A7-%D8%B3%D8%A7%D9%84%D8%B1%D9%88%D8%B2-%D8%AA%D8%A7%D8%B3%DB%8C%D8%B3-%D8%AF%D8%A7%D8%B1%D9%88%DA%A9%D8%AF%D9%87-activity-7408094258051645440-wGRX). This is an indication of scale, not a contemporaneous, deduplicated denominator. The public [DarooYab group directory](https://www.darooyab.ir/DrugGroups) is a navigation list, not a count of the complete package inventory. Neither public number is used to calculate a lead.

On 2026-12-19, Darukade's [unfiltered public product list](https://darukade.com/products) rendered a count of **29,123** under «تعداد محصولات». This is a more directly observable listing-size reference than a publicity figure, but not a verified count of unique presentations, available stock, or all products in an authorized export. For example, a single seller listing can have multiple sizes or colours. It is intentionally not an input to the exact-package benchmark.
