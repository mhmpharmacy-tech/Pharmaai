import { PERMETHRIN_REFERENCES } from '../data/permethrinReferences';

/** Unresolved presentations are evidence-backed review items, NOT exact matching aliases.
 * Generic formulation labels do not establish Iranian product-specific route authorization.
 * Original records, source URLs and unresolved flags remain unchanged. */
export const PACKAGE_PRESENTATION_REVIEW = [
{
  "id": "library-darukade-23448",
  "name": "Ficolax Plus",
  "strength": "4.15 g + 0.8 g per sachet",
  "observedForm": "ساشه",
  "sources": [
    "https://darukade.com/products/supplement-laxative-1049/sachet-ficolax-plus-23448"
  ],
  "reason": "Sachet describes packaging and does not establish powder versus granules.",
  "requiredProof": "Exact product label confirming contents and physical form."
},
{
  "id": "library-darukade-17326",
  "name": "Psyllium Iran Darouk",
  "strength": "6 g per sachet",
  "observedForm": "ساشه",
  "sources": [
    "https://darukade.com/products/supplement-laxative-1049/sachet-psyllium-17326"
  ],
  "reason": "Sachet describes packaging and does not establish powder versus granules.",
  "requiredProof": "Exact product label confirming contents and physical form."
},
{
  "id": "library-darukade-16662",
  "name": "Thymex",
  "strength": "32 mg/100 mL",
  "observedForm": "spray",
  "sources": [
    "https://darukade.com/products/supplement-cough-and-cold-224/spray-thymex-spray-16662"
  ],
  "reason": "Spray alone does not specify application site.",
  "requiredProof": "Product label confirming spray route and site."
},
  {
    "id": "library-photo-permethrin-topical-1-60",
    "name": "Permethrin",
    "strength": "1%",
    "observedForm": "فرآورده موضعی",
    "observedPhysicalForm": "topical preparation",
    "sources": [
      "https://iranavandfarpharma.com/wp-content/uploads/file/Permethrin%20Irox.pdf",
      "https://pillix.ir/medicine/med-h6hm",
      "https://pillix.ir/medicine/med-0785",
      "https://pillix.ir/medicine/med-8cm8",
      "https://pillix.ir/medicine/med-ej83",
      "https://pillix.ir/medicine/med-dpsc",
      "https://pillix.ir/medicine/med-07fp"
    ],
    "reason": "Multiple distinct Iranian 1% 60 mL shampoo registrations and an Irox manufacturer brochure corroborate the likely market form. The original anonymous photograph, manufacturer and vehicle are still unverified. No candidate is an identity crosswalk or strict clinical match.",
    "referenceForm": "shampoo",
    "candidatePackages": PERMETHRIN_REFERENCES,
    "requiredProof": "Original photo with legible form and manufacturer/brand, or uniquely linked product registration; candidate sources cannot identify the legacy photo."
  }
] as const;
export const MONOGRAPH_PRESENTATION_REVIEW: readonly {
  id:string; name:string; strength:string; observedForm:string;
  referenceForms:readonly {form:string;strength:string;source:string;context:string;ingredient?:string}[];
  reason:string;
}[] = [];
