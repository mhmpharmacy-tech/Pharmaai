# Recognition release gate: Iranian prescription lines and product packages

This phase is a pharmacist review aid, not verification of medication, dose, dispensing, authenticity, permission to market, or patient instructions.

## What was implemented

- The image API asks for one evidence row per visible prescription line or physical package. Auto mode can reconcile both kinds in the same scan; a single-mode scan cannot be overwritten by the vision response.
- Evidence rows have server-generated IDs; neither repeated items nor unreadable neighbors are silently collapsed. Package matching uses only mutually consistent text from the same observation. A missing, conflicting, illegible or unknown result stays separate for review.
- A printed brand can be mapped to a generic-name candidate from the existing 2024 manufacturer-submitted product rows. That is not SKU or current stock evidence. No clinical advice or AI-generated interactions are accepted from the image endpoint.
- An observation with no readable name remains an unresolved row when the package or line can be distinguished. If the vision provider omits a physical item entirely, post-processing cannot recover it; compare the returned list against the image.

## Coverage baseline

Audit command: `node --import tsx scripts/auditFormulary.ts`.

| Layer | Baseline |
|---|---:|
| Seeded formulary records | 143 |
| Iranian packaging exemplars (three companies) | 54 |
| Historical reference headings (2008) | 809 |
| IFDA/TTAC ID-verified staged records in this baseline | 0 |
| Licensed and independently reviewed exact package photos in this baseline | 0 |
| National denominator and current supply count | Not verified |

Do not sum the counts: they describe different sets with overlap. Links in the original repository to image pages are not approved files or a visual recognition dataset. No external images were added in this phase.

The [TTAC drug information portal](https://nfi.ttac.ir/) and the [regulator's formulary portal](https://irc.fda.gov.ir/Home/HomePage) are candidate primary references for the national denominator. No accessible export was verified on 2026-12-19. Use the existing authorized export staging flow in [IRC/photo validation](irc-photo-validation-workflow.md), and track date-stamped evidence of supply separately from registry presence. Manufacturer files need documented provenance and exact package reconciliation before being used as image references.

## Verification before a clinical release

Automated tests isolate the route from the OCR vendor and cover multiple items, repeat observations, wrong or unsupported forms, fuzzy name collisions, absent units, decimal and concentration confusion, and no fabricated package matches. These tests are not evidence of live OCR precision.

Before use in pharmacy workflows, run a pharmacist-labeled, de-identified benchmark on real single- and multi-item photographs and Persian prescriptions (printed and handwritten). Report exact per-item identity/strength, wrong-identity count, silently missed items, and abstention separately; stratify by image device, writing, look-alike names, mixed strengths, blur, cropping and glare. Keep review mandatory while these results and national catalogue coverage are uncertain.
