/** Unresolved presentations are evidence-backed review items, NOT exact matching aliases.
 * Generic formulation labels do not establish Iranian product-specific route authorization.
 * Original records, source URLs and unresolved flags remain unchanged. */
export const PACKAGE_PRESENTATION_REVIEW = [
  {
    "id": "library-darooyab-1228031977",
    "name": "Hyoscine N-Butyl Bromide Exir",
    "strength": "20 mg/mL",
    "observedForm": "آمپول",
    "referenceForm": "intravenous or intramuscular solution",
    "sources": [
      "https://pillix.ir/medicine/med-t381",
      "https://www.medicines.org.uk/emc/product/13180/smpc"
    ],
    "reason": "Iranian brand and salt verified; foreign SmPC describes reference formulation, not local full authorized route set."
  },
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
    "reason": "Local product strength and injection verified; formulation route belongs to a reference label, not an identified local leaflet."
  },
  {
    "id": "library-photo-lidocaine-spray-10",
    "name": "Lidocaine",
    "strength": "10%",
    "observedForm": "محلول برای اسپری",
    "observedPhysicalForm": "spray solution",
    "sources": [],
    "reason": "Unidentified package/manufacturer; lidocaine 10% may be cutaneous or oromucosal. Require original package photo."
  },
  {
    "id": "library-photo-permethrin-topical-1-60",
    "name": "Permethrin",
    "strength": "1%",
    "observedForm": "فرآورده موضعی",
    "observedPhysicalForm": "topical preparation",
    "sources": [],
    "reason": "Unidentified package/manufacturer; permethrin 1% 60 mL could be shampoo, lotion or other vehicle. Require original photo."
  },
  {
    "id": "library-darooyab-1228028816",
    "name": "Hyoscine N Butyl Bromide Osve",
    "strength": "20 mg/1 mL",
    "observedForm": "آمپول",
    "referenceForm": "intravenous or intramuscular solution",
    "sources": [
      "https://pillix.ir/medicine/med-ohi8",
      "https://www.medicines.org.uk/emc/product/13180/smpc"
    ],
    "reason": "Salt was corrected using exact local record; foreign formulation label is not proof of the local full route set."
  },
  {
    "id": "library-darooyab-7689396626313177",
    "name": "Naloxone Caspian",
    "strength": "0.4 mg/1 mL",
    "observedForm": "آمپول",
    "referenceForm": "intravenous or intramuscular or subcutaneous solution",
    "sources": [
      "https://pillix.ir/medicine/med-b598",
      "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=21d20dff-6efe-481e-a5a0-9c80ded73ca9"
    ],
    "reason": "Local naloxone HCl 0.4 mg/mL registration found; full product-specific route evidence pending."
  },
  {
    "id": "library-darooyab-1228070563",
    "name": "Dexamethasone Osveh",
    "strength": "8 mg/2 mL",
    "observedForm": "آمپول",
    "referenceForm": "intravenous or intramuscular solution",
    "sources": [
      "https://pillix.ir/medicine/med-59p4",
      "https://www.medicines.org.uk/emc/product/9378/smpc"
    ],
    "reason": "Local phosphate formulation verified; reference label uses different strength basis (base vs phosphate), full route must be confirmed."
  },
  {
    "id": "library-darooyab-1228039942",
    "name": "Progesterone Iranhormone",
    "strength": "50 mg/1 mL",
    "observedForm": "آمپول",
    "observedPhysicalForm": "intramuscular injection",
    "sources": [
      "https://pillix.ir/medicine/med-4jzo",
      "https://pmc.ncbi.nlm.nih.gov/articles/PMC11290200/"
    ],
    "reason": "Femogex-IH 50 mg/1 mL and reported IM use confirmed; exact original legacy package and physical solution/emulsion not established."
  }
] as const;
export const MONOGRAPH_PRESENTATION_REVIEW: readonly {
  id:string; name:string; strength:string; observedForm:string;
  referenceForms:readonly {form:string;strength:string;source:string;context:string;ingredient?:string}[];
  reason:string;
}[] = [];
