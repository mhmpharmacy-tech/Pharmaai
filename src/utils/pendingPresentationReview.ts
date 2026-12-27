/** Unresolved presentations are evidence-backed review items, NOT exact matching aliases.
 * Generic formulation labels do not establish Iranian product-specific route authorization.
 * Original records, source URLs and unresolved flags remain unchanged. */
export const PACKAGE_PRESENTATION_REVIEW = [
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
    "candidatePackages": [
      {
        "name": "Permethrin Irox",
        "manufacturer": "Iran Avandfar",
        "form": "shampoo",
        "strength": "1%",
        "volumeMl": 60,
        "source": "https://pillix.ir/medicine/med-07fp"
      },
      {
        "name": "Permizan",
        "manufacturer": "Behvazan",
        "form": "shampoo",
        "strength": "1%",
        "volumeMl": 60,
        "source": "https://pillix.ir/medicine/med-0785"
      },
      {
        "name": "Nixetrin",
        "manufacturer": "Gilaranco",
        "form": "shampoo",
        "strength": "1%",
        "volumeMl": 60,
        "source": "https://pillix.ir/medicine/med-8cm8"
      },
      {
        "name": "Permethrin",
        "manufacturer": "Saponin Iran",
        "form": "shampoo",
        "strength": "1%",
        "volumeMl": 60,
        "source": "https://pillix.ir/medicine/med-h6hm"
      },
      {
        "name": "Permethra",
        "manufacturer": "Kimia Kalaye Razi",
        "form": "shampoo",
        "strength": "1%",
        "volumeMl": 60,
        "source": "https://pillix.ir/medicine/med-ej83"
      },
      {
        "name": "Permethrin Najo",
        "manufacturer": "Iran Najo",
        "form": "shampoo",
        "strength": "1%",
        "volumeMl": 60,
        "source": "https://pillix.ir/medicine/med-dpsc"
      }
    ],
    "requiredProof": "Original photo with legible form and manufacturer/brand, or uniquely linked product registration; candidate sources cannot identify the legacy photo."
  }
] as const;
export const MONOGRAPH_PRESENTATION_REVIEW: readonly {
  id:string; name:string; strength:string; observedForm:string;
  referenceForms:readonly {form:string;strength:string;source:string;context:string;ingredient?:string}[];
  reason:string;
}[] = [];
