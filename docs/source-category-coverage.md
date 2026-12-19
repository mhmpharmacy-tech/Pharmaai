# Public catalogue category coverage

In the app: **بانک دارویی → تولیدکنندگان و محصولات → دسته‌های دارویاب و داروکده**.

This dated snapshot (2026-12-19) contains navigation labels, their parent relationships, and public URLs only. It does not contain scraped product descriptions, prices, images, advertising, retailer inventory, or patient data.

| Source | Navigation | With local references | Without local references | Unique local references |
| --- | ---: | ---: | ---: | ---: |
| [Darooyab Martindale directory](https://www.darooyab.ir/DrugGroups) | 62 published groups | 57 | 5 | 151 |
| [Darukade product menu](https://darukade.com/) | 1,066 entries, 880 distinct destinations, 5 product roots | 165 | 901 | 107 |

The Darukade snapshot uses the public homepage's rendered navigation data, not an undocumented API. It includes the five product branches (beauty/hygiene, dietary supplements, sports supplements, mother and child, and medical equipment). The pharmacy-information and magazine links in the header are not product branches. A destination can recur under several branches. Menu entries include some filters and curated destinations; neither 1,066 nor 880 is a count of physical products. The Darooyab count is for the published Martindale listing, not an assertion that any separate AHFS index is populated.

The follow-up added **49 distinct, browse-only product-page references** (39 Darooyab, 10 Darukade), bringing the browse-only batch to **206**. The previously empty groups, seller filters, and strength differences are covered by regression tests. Nutrition labels quoted per multi-unit serving are not treated as per-unit strengths. Pages with disputed units or unverified links were left out.

The addition increased the browse-only batch from **126 to 157 unique entries**: 12 Darooyab product references and 19 Darukade references. The coverage panel also includes 35 previously mapped Darooyab recognition references, but it does not change or activate them. Photo-only entries remain in the existing product view and are not assigned to a source that did not publish them. Categories use explicitly matched generic/source identifiers or publicly observable seller filters; unknown filters are not guessed. The local count of a parent is a deduplicated union; totals across different parents are not additive.

A zero local count means no mapped record in this app snapshot. It does not mean an empty source category, an unavailable product, or an incomplete patient prescription. A source link is provided for every listed node. Completing all product rows would require authorized exports from both providers, exact-variant deduplication, and a separate authority check for claims about regulatory status or current supply. No bulk product export, scan or main deployment was performed.

The next coverage pass adds **60 browse-only records** (39 Darooyab and 21 Darukade) for a total of **266**. An explicit Darooyab group is supported by its public group-to-generic listing, and a Darukade subgroup override is used only when the exact product link appears on that subgroup's public list. This covers the nested orthopedic listings whose product URLs use narrower group IDs. Known conflicting pack counts and changeable retailer variant selections are not treated as package facts.

The five Darooyab groups still without a local record are 22, 30, 38, 41, and 47. The observed source group pages did not yield an exact product record; that does not prove these categories lack products in the source or market.
