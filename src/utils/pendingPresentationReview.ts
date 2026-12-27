/** Unresolved presentations are evidence-backed review items, NOT exact matching aliases.
 * Generic formulation labels do not establish Iranian product-specific route authorization.
 * Original records, source URLs and unresolved flags remain unchanged. */
export const PACKAGE_PRESENTATION_REVIEW = [
  {
    "id": "library-darooyab-6558450525380265",
    "name": "Ondanil",
    "strength": "4 mg/2 mL",
    "observedForm": "آمپول",
    "referenceForm": "intravenous or intramuscular solution",
    "sources": [
      "https://www.darooha.com/brands/ondanil",
      "https://www.dailymed.nlm.nih.gov/dailymed/getFile.cfm?setid=61758670-91ab-4422-8d9d-e8ca87eecae8&type=pdf"
    ],
    "reason": "Exact local product and ampoule confirmed by Darooyab and Darooha; no exact package image or leaflet explicitly establishes physical solution or full route. Reference formulation remains non-matching."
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
      "https://pillix.ir/medicine/med-0785"
    ],
    "reason": "Several Iranian 1% 60 mL shampoos are documented, but the legacy photo record has no manufacturer or original image; these sources do not prove that it is one of them.",
    "referenceForm": "shampoo"
  }
] as const;
export const MONOGRAPH_PRESENTATION_REVIEW: readonly {
  id:string; name:string; strength:string; observedForm:string;
  referenceForms:readonly {form:string;strength:string;source:string;context:string;ingredient?:string}[];
  reason:string;
}[] = [];
