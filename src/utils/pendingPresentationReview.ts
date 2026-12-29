import { PERMETHRIN_REFERENCES } from '../data/permethrinReferences';

/** Unresolved presentations are evidence-backed review items, NOT exact matching aliases.
 * Generic formulation labels do not establish Iranian product-specific route authorization.
 * Original records, source URLs and unresolved flags remain unchanged. */
export const PACKAGE_PRESENTATION_REVIEW = [
  {
    "id": "library-darukade-10616",
    "name": "Menthazin 500mg Chewable Lozenges",
    "strength": "1.25 mg + 1.25 mg + 25 mg per tablet as printed; 500 mg nominal presentation, not active strength",
    "observedForm": "قرص جویدنی مکیدنی",
    "sources": [
      "https://darukade.com/products/supplement-digestive-system-949/tablet-menthazin-500-mg-10616"
    ],
    "requiredProof": "Confirm whether the label specifies chewing, dissolving in the mouth, or both."
  },
  {
    "id": "library-darukade-24996",
    "name": "Zardband Mucilex ZB Flaxseed Powder",
    "strength": "3 g per sachet as printed",
    "observedForm": "ساشه پودر خوراکی",
    "sources": [
      "https://darukade.com/products/supplement-laxative-1049/sachet-mucilex-24996"
    ],
    "requiredProof": "Confirm preparation instructions for the oral powder before matching a specific formulation."
  },
  {
    "id": "library-darukade-10813",
    "name": "Daymond Cold Oral Spray",
    "strength": "Not established from visible label",
    "observedForm": "اسپری دهانی",
    "sources": [
      "https://darukade.com/products/supplement-cough-and-cold-224/spray-daymoncold-10813"
    ],
    "requiredProof": "Confirm the spray application site and active ingredient strength on the product label."
  },
{
  "id": "library-darukade-16662",
  "name": "Thymex",
  "strength": "32 mg/100 mL",
  "observedForm": "spray",
  "sources": [
    "https://darukade.com/products/supplement-cough-and-cold-224/spray-thymex-spray-16662",
    "https://statics.darukade.com/Images/Products/1735216662202013021.jpg",
    "https://statics.darukade.com/Images/Products/174716662202013031.jpg"
  ],
  "reason": "GTIN 06260503201333: both carton panels confirm 20 mL and total phenolics as thymol, but neither explicitly specifies the application site.",
  "requiredProof": "Product label confirming spray route and site."
}
] as const;
export const ARCHIVED_PERMETHRIN_REVIEW = [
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
