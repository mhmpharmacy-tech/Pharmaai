# Public catalogue category coverage

In the app: **بانک دارویی → تولیدکنندگان و محصولات → دسته‌های دارویاب و داروکده**.

This dated snapshot (2026-12-19) contains navigation labels, their parent relationships, and public URLs only. It does not contain scraped product descriptions, prices, images, advertising, retailer inventory, or patient data.

| Source | Navigation | With local references | Without local references | Unique local references |
| --- | ---: | ---: | ---: | ---: |
| [Darooyab Martindale directory](https://www.darooyab.ir/DrugGroups) | 62 published groups | 57 | 5 | 338 |
| [Darukade product menu](https://darukade.com/) | 1,066 entries, 880 distinct destinations, 5 product roots | 446 | 620 | 318 |

The Darukade snapshot uses the public homepage's rendered navigation data, not an undocumented API. It includes the five product branches (beauty/hygiene, dietary supplements, sports supplements, mother and child, and medical equipment). The pharmacy-information and magazine links in the header are not product branches. A destination can recur under several branches. Menu entries include some filters and curated destinations; neither 1,066 nor 880 is a count of physical products. The Darooyab count is for the published Martindale listing, not an assertion that any separate AHFS index is populated.

The follow-up added **49 distinct, browse-only product-page references** (39 Darooyab, 10 Darukade), bringing the browse-only batch to **206**. The previously empty groups, seller filters, and strength differences are covered by regression tests. Nutrition labels quoted per multi-unit serving are not treated as per-unit strengths. Pages with disputed units or unverified links were left out.

The addition increased the browse-only batch from **126 to 157 unique entries**: 12 Darooyab product references and 19 Darukade references. The coverage panel also includes 35 previously mapped Darooyab recognition references, but it does not change or activate them. Photo-only entries remain in the existing product view and are not assigned to a source that did not publish them. Categories use explicitly matched generic/source identifiers or publicly observable seller filters; unknown filters are not guessed. The local count of a parent is a deduplicated union; totals across different parents are not additive.

A zero local count means no mapped record in this app snapshot. It does not mean an empty source category, an unavailable product, or an incomplete patient prescription. A source link is provided for every listed node. Completing all product rows would require authorized exports from both providers, exact-variant deduplication, and a separate authority check for claims about regulatory status or current supply. No bulk product export, scan or main deployment was performed.

The next coverage pass adds **60 browse-only records** (39 Darooyab and 21 Darukade) for a total of **266**. An explicit Darooyab group is supported by its public group-to-generic listing, and a Darukade subgroup override is used only when the exact product link appears on that subgroup's public list. This covers the nested orthopedic listings whose product URLs use narrower group IDs. Known conflicting pack counts and changeable retailer variant selections are not treated as package facts.

The five Darooyab groups still without a local record are 22, 30, 38, 41, and 47. The observed source group pages did not yield an exact product record; that does not prove these categories lack products in the source or market.

The variant pass added **49 product-page entries** (16 Darooyab and 33 Darukade), for **315 browse-only entries** in total. The five unpopulated Martindale groups were revisited; the observed category content did not link to an exact product in any of them. On the populated groups, additional forms, strengths and pack volumes were kept separate. The Darukade subset extends dietary supplement, pediatric accessories, oral care, cosmetics, and orthopedic coverage. Product quantities and colors that depend on the retailer's default selector were not copied as fixed pack attributes.

The leaf-category pass added **35 distinct Darukade product pages**, taking the browse-only batch to **350 records**. It checked the category listing and the exact product page before adding each record. This populated 59 more menu entries across all five branches, including sun care, individual vitamins, sports nutrition, mother and baby, and equipment. Alias paths continue to share one product record. Baby cereal and protein bars are labelled as food, not medicine or supplements. Conflicting HMB counts and default aloe gel size were not exported as package attributes. Darooyab coverage, the scanner, and published inventory are unchanged.

The nutrition and child-care pass added **28 Darukade product references**, for **378 browse-only entries** overall and 49 additional populated menu entries. It covered individual probiotics and nutrition products, child oral care and hygiene, maternal food, and selected skin-care and sports categories. The product linked in the sampled electric-massager listing was a manual scrub glove and was not assigned there. Retail selections were not taken as package attributes. Darukade product identity is checked for duplicate numeric IDs even if a product has different URLs. The default `test` command now includes the two catalogue test files, so the existing PR validation runs them too.

| Darukade branch | Menu entries with a local product | All menu entries |
| --- | ---: | ---: |
| Beauty and hygiene | 126 | 282 |
| Dietary and health supplements | 101 | 286 |
| Sports supplements | 56 | 297 |
| Mother and child | 74 | 89 |
| Medical equipment | 89 | 112 |

These are navigation counts, not counts of the physical products carried by the retailer.

The next batch added **16 browse-only references** for personal care and medical equipment, bringing the totals to **394 additions** and **354 populated Darukade navigation entries**. It excludes listings where the sampled item's stated identity differed from the subgroup label. See the [exact package benchmark](catalog-size-benchmark.md) for comparing the size of the three inventories without treating menu entries or partial reference counts as products.

The DarooYab presentation pass added **47 product-page references** across seven Martindale groups, for **441 browse-only entries** overall and **214 DarooYab directory references** including the 35 earlier recognition references. Separate strengths, immediate and extended-release tablets, oral liquids, nebulizer solutions and inhalers remain distinct. An explicit total bottle volume is stored separately from any concentration denominator; unknown strength or pack volume is left blank. Two source links with the same numeric DarooYab ID cannot count twice. This pass does not change Darukade coverage, scanner behavior, or the availability of a full competitive benchmark.

The low-coverage DarooYab pass added **61 source-linked references across 12 Martindale groups**, increasing the browse-only batch to **502 records**. This includes paired strengths and distinct presentations such as clobetasol cream versus ointment, and budesonide nasal spray versus inhaler. An inhaler count and the strength per actuation are different fields. Ambiguous parent-category links, such as the sampled hypromellose list with other eye products, were not used as composition evidence. Darukade counts and scanner behavior did not change.

The ophthalmic and thyroid follow-up added **63 product references across seven groups**, including 22 ophthalmic and 12 thyroid references, bringing the browse-only batch to **565**. The four Mydrax entries separate strength from single-dose and multi-dose packaging; unit volume is not represented as full pack volume. Two candidates are on hold: [Accu-Thyrox](https://www.darooyab.ir/B-4211332773515502/ACCU-THYROX-20-mcg-ml-100-ml-Oral-Solution) disagrees across the same page's language headings on package volume, and the [DarooYab Cosopt page](https://www.darooyab.ir/B-1228059957/COSOPT-Drop,Ophthalmic-2-0-05-,5-ml) has a concentration discrepancy with the [official product label](https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=23bdf1c1-3134-4ad1-8e7c-bc655156bdc6&type=display). Neither is added based on a guessed correction for the Iranian package.

The next retail pass added **30 Darukade product references**, raising the library to **595 browse-only additions** and the retailer's navigation coverage to **378 populated entries**, up by 24. Verified subsets include the Elvina cream and balm, distinct-length pen needles, sports carbohydrate powders, and two baby cereal flavours. Unstable retailer default selections were not stored as fixed attributes. References with ambiguous classification were set aside rather than added under a guessed label. DarooYab and recognition behavior were unchanged.

The next pass added **36 Darukade references** and populated **40 more menu entries**, bringing the library to **631 browse-only additions** and the retailer's navigation reference coverage to **418 of 1,066 entries**. It adds personal care and medical equipment, plus sport nutrition in exact public brand-filtered lists. A brand-filter association was included only when the listing linked the exact page and that page independently identified the same seller brand. The retailer's brand is not inferred from the manufacturer. A portable bidet surfaced on the bath-scrubber list was not assigned there, and multi-size/default colours were not exported as fixed variants.

The child-care and home-device pass added **33 references** and linked **two existing records** to verified product-type filters without duplicating them. This brings the library to **664 browse-only additions** and Darukade navigation to **446 populated entries**, up by 28. Manual and electric breast pumps were identified separately, as were glucose meters, strips, and lancets in their exact leaf filters. Parent nodes still include their children's references. Alias links reuse the same product ID. A scrub glove and an ovulation kit advertised under incongruent retailer labels were not imported from those listings. DarooYab and the scanner were unchanged.
