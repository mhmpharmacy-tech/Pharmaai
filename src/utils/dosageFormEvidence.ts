import type {ObservedCatalogAddition} from '../data/observedCatalogAdditions';
import type {FormularyDrugRecord} from '../data/localDrugFormulary';
import {classifyDosageForm, isNonMatchingDosageForm} from './strictDosageForm';

/** Per-record presentation corrections, distinct from regulatory status and clinical verification.
 * Never propagate a correction to other strengths, brands, containers, or records.
 * The original observed label stays intact. Evidence links describe formulation only.
 */
type PackageVerificationGap = {
  kind:'strength-and-route'|'route'|'physical-form'|'route-and-physical-form'|'identity-and-route'|'vehicle-conflict';
  cartonObservation?:{routes:readonly ('IM'|'slow IV'|'SC')[];complete:boolean;warning?:string};
  documentedFacts:string;
  requiredProof:string;
};
interface PackageFormEvidence {
  observedGtin?:string;
  id:string; brand:string; ingredient?:string; strength:string|null; observedForm:string;
  observedSourceUrl:string|null; form:string; evidenceUrl:string;
  evidenceBasis?:'package-label'|'label-plus-reference'|'recorded-observation'|'registry-plus-pharmacopoeia'|'catalog-label-plus-product-reference'|'label-directory-conflict';
  productFormUrl?:string; evidenceNote?:string; corroboratingUrl?:string; pharmacopoeiaUrl?:string; relatedRegistryUrl?:string;
  registryCheck?:{url:string;checked:string;details:string};
  reviewGap?:PackageVerificationGap;
}
interface MonographFormEvidence {
  id:string; genericName:string; strength:string; observedForm:string; form:string;
  evidencePath:string; reviewBasis:string; evidenceUrl?:string; strictReference?:boolean;
}
export const PACKAGE_FORM_EVIDENCE: readonly PackageFormEvidence[] = [
  {
    "id": "library-darukade-10616",
    "brand": "Menthazin 500mg Chewable Lozenges",
    "ingredient": "Mentha piperita essential oil; Foeniculum vulgare essential oil; Glycyrrhiza glabra extract",
    "strength": "1.25 mg + 1.25 mg + 25 mg per tablet as printed; 500 mg nominal presentation, not active strength",
    "observedGtin": "06260511600050",
    "observedForm": "قرص جویدنی مکیدنی",
    "observedSourceUrl": "https://darukade.com/products/supplement-digestive-system-949/tablet-menthazin-500-mg-10616",
    "form": "chewable lozenge",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/154025106162017101511.jpg",
    "corroboratingUrl": "https://darukade.com/products/supplement-digestive-system-949/tablet-menthazin-500-mg-10616",
    "evidenceNote": "The carton explicitly states both chewable and lozenge. The product listing confirms both options. The 500 mg presentation does not establish active strength."
  },
  {
    "id": "library-darukade-24996",
    "brand": "Zardband Mucilex ZB Flaxseed Powder",
    "ingredient": "Flaxseed powder",
    "strength": "3 g per sachet as printed",
    "observedGtin": "06260455200880",
    "observedForm": "ساشه پودر خوراکی",
    "observedSourceUrl": "https://darukade.com/products/supplement-laxative-1049/sachet-mucilex-24996",
    "form": "oral powder sachet for mixing with water",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/12234524996202210331.jpg",
    "corroboratingUrl": "https://darukade.com/products/supplement-laxative-1049/sachet-mucilex-24996",
    "evidenceNote": "The flaxseed powder carton specifies mixing one sachet with water or another beverage. This is not a general sachet alias."
  },
  {
    "id": "library-darukade-10813",
    "brand": "Daymond Cold Oral Spray",
    "ingredient": "Echinacea purpurea; Salvia officinalis (as printed)",
    "strength": "Not established from visible label",
    "observedGtin": "06263259800058",
    "observedForm": "اسپری دهانی",
    "observedSourceUrl": "https://darukade.com/products/supplement-cough-and-cold-224/spray-daymoncold-10813",
    "form": "oromucosal spray",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/12458108132023111641.jpg",
    "corroboratingUrl": "https://darukade.com/products/supplement-cough-and-cold-224/spray-daymoncold-10813",
    "evidenceNote": "The 20 mL carton identifies oral spray and the product-specific listing directs the spray toward the throat. Active strength remains unknown."
  },
  {
    id:'library-darukade-23650',brand:'Iodocidal Sore Throat Spray',ingredient:'Iodine',
    strength:'0.5% w/v (as printed)',observedGtin:'06261163100011',observedForm:'اسپری دهانی',
    observedSourceUrl:'https://darukade.com/products/supplement-cough-and-cold-224/spray-iodocidal-23650',
    form:'oromucosal spray',evidenceBasis:'catalog-label-plus-product-reference',
    evidenceUrl:'https://statics.darukade.com/Images/Products/1511232365020222241.jpg',
    corroboratingUrl:'https://darukade.com/products/supplement-cough-and-cold-224/spray-iodocidal-23650',
    evidenceNote:'Repository label review records sore throat spray, oral antiseptic and iodine 0.5% w/v for this GTIN. No general oral spray alias.'
  },
{
  "id": "library-darukade-23448",
  "brand": "Ficolax Plus",
  "ingredient": "Psyllium husk (Plantago ovata) + fig (Ficus carica)",
  "strength": "4.15 g + 0.8 g per sachet",
  "observedForm": "ساشه",
  "observedSourceUrl": "https://darukade.com/products/supplement-laxative-1049/sachet-ficolax-plus-23448",
  "observedGtin": "06260503201579",
  "form": "oral powder sachet for mixing with water",
  "evidenceUrl": "https://statics.darukade.com/Images/Products/15342323448202211021.jpg",
  "corroboratingUrl": "https://darukade.com/products/supplement-laxative-1049/sachet-ficolax-plus-23448",
  "evidenceBasis": "catalog-label-plus-product-reference",
  "evidenceNote": "Panel names powder for mixing in water and drinking, 4.15 g husk plus 0.8 g fig. Not an alias for syrup or a generic sachet."
},
{
  "id": "library-darukade-17326",
  "brand": "Psyllium Iran Darouk",
  "ingredient": "Psyllium seeds (Plantago ovata L.)",
  "strength": "6 g per sachet",
  "observedForm": "ساشه",
  "observedSourceUrl": "https://darukade.com/products/supplement-laxative-1049/sachet-psyllium-17326",
  "observedGtin": "06260503201258",
  "form": "oral psyllium seed and dextrose sachet",
  "evidenceUrl": "https://statics.darukade.com/Images/Products/13351317326202042021.jpg",
  "corroboratingUrl": "https://statics.darukade.com/Images/Products/13353117326202042031.jpg",
  "evidenceBasis": "catalog-label-plus-product-reference",
  "evidenceNote": "Strawberry sachet label identifies 6 g seeds plus 4 g dextrose for mixing in water or juice. No particle size or granulation inferred."
},
  {
    "id": "library-darukade-11288",
    "brand": "Psosram",
    "strength": null,
    "observedForm": "کرم",
    "observedSourceUrl": "https://darukade.com/products/supplement-eczema-and-psoriasis-and-dermatitis-1382/cream-psosram-cream-11288",
    "form": "topical cream",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/15345611288201811741.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "80 g Psosram with product-specific cutaneous application and matching pack size.",
    "corroboratingUrl": "https://darukade.com/products/supplement-eczema-and-psoriasis-and-dermatitis-1382/cream-psosram-cream-11288"
  },
  {
    "id": "library-darukade-29756",
    "brand": "Aseptine SeptiBody",
    "ingredient": "Chlorhexidine digluconate",
    "strength": "0.5%",
    "observedForm": "محلول واژینال",
    "observedSourceUrl": "https://darukade.com/products/cosmetic-vaginal-hygiene-1386/solution-septibody-vaginal-solution-5-29756",
    "form": "vaginal irrigation solution",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/16414229756202692911.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Same 0.5% chlorhexidine 140 mL single-use vaginal irrigation applicators; not a skin solution or vaginal gel.",
    "corroboratingUrl": "https://darunet.com/product/%D8%AF%D9%88%D8%B4-%D9%88%D8%A7%DA%98%DB%8C%D9%86%D8%A7%D9%84-%D8%B3%D9%BE%D8%AA%DB%8C-%D8%A8%D8%A7%D8%AF%DB%8C/"
  },
  {
    "id": "library-darukade-34745",
    "brand": "Deo Drug",
    "ingredient": "Natamycin",
    "strength": null,
    "observedForm": "کرم ژل موضعی",
    "observedSourceUrl": "https://darukade.com/products/cosmetic-women-personal-hygiene--838/gel-cream-deo-drug-natamycin-anti-fungal-gel-34745",
    "form": "topical gel cream",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/16384434745202611211.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Exact 30 mL natamycin gel-cream for cutaneous application, not vaginal or ophthalmic; no concentration inferred.",
    "corroboratingUrl": "https://mer30daru.com/product/476906/deo-drug-natamycin-gel-cream/"
  },
  {
    "id": "library-darukade-4748",
    "brand": "Vanta",
    "ingredient": "Allium ampeloprasum extract",
    "strength": null,
    "observedForm": "پماد",
    "observedSourceUrl": "https://darukade.com/products/cosmetic-repair-of-hemorrhoid-and-varicose--1377/ointment-anti-hemorrhoid-ointment-4748",
    "form": "rectal ointment",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/16481747482026111411.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Same 45 mL package with eight applicators; product-specific directions include internal rectal application.",
    "corroboratingUrl": "https://darukade.com/products/cosmetic-repair-of-hemorrhoid-and-varicose--1377/ointment-anti-hemorrhoid-ointment-4748"
  },
  {
    "id": "library-darukade-7532",
    "brand": "Rektus Rectal Ointment",
    "ingredient": "Myrtus communis + Matricaria chamomilla",
    "strength": "Standardized to at least 60 mg 1,8-cineole per gram as printed",
    "observedForm": "پماد رکتال",
    "observedSourceUrl": "https://darukade.com/products/cosmetic-repair-of-hemorrhoid-and-varicose--1377/ointment-rectus-ointment-7532",
    "form": "rectal ointment",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/8415775322023122611.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Recorded rectal ointment and six applicators; same product directions explicitly describe rectal administration.",
    "corroboratingUrl": "https://darukade.com/products/cosmetic-repair-of-hemorrhoid-and-varicose--1377/ointment-rectus-ointment-7532"
  },
  {
    "id": "library-darukade-9844",
    "brand": "Alopexcin",
    "ingredient": "Minoxidil",
    "strength": "1%",
    "observedForm": "ژل مو",
    "observedSourceUrl": "https://darukade.com/products/cosmetic-anti-hair-loss-29/gel-alopexcin-minoxidil-1-hair-style-gel-9844",
    "form": "topical gel",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/1347139844201762911.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Exact 1% 150 mL hair-style gel observation, not interchangeable with other minoxidil vehicles.",
    "corroboratingUrl": "https://darukade.com/products/cosmetic-anti-hair-loss-29/gel-alopexcin-minoxidil-1-hair-style-gel-9844"
  },
  {
    "id": "library-darukade-12128",
    "brand": "Adib Derm Burn and Wound Repair Ointment",
    "ingredient": "Rose extract + beeswax + black nightshade + allantoin + vitamin E + chamomile",
    "strength": "Not specified for individual ingredients",
    "observedForm": "پماد",
    "observedSourceUrl": "https://darukade.com/products/cosmetic-scar-repair-8/ointment-adib-derm-burn-and-wound-ointment-12128",
    "form": "topical ointment",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/17222612128202661411.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Exact 25 g burn/wound ointment for cutaneous application; individual ingredient strength remains unspecified.",
    "corroboratingUrl": "https://darukade.com/products/cosmetic-scar-repair-8/ointment-adib-derm-burn-and-wound-ointment-12128"
  },
  {
    "id": "library-darukade-17548",
    "brand": "Selenium Sulfide Shahre Daru",
    "ingredient": "Selenium sulfide",
    "strength": "2.5%",
    "observedForm": "شامپو (لوسیون)",
    "observedSourceUrl": "https://darukade.com/products/cosmetic-anti-dandruff-26/shampoo-selenium-sulfide-25-anti-dandruff-shampoo-17548",
    "form": "medicated shampoo lotion",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/1001617548202372411.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Directly inspected carton and bottle: both explicitly state shampoo (lotion), selenium sulfide 2.5%, 150 mL and external use only. Printed EAN 6260195225570 matches the catalog; the registry calls it shampoo. Preserve its dual-labelled presentation without equating it to generic shampoo or topical lotion.",
    "corroboratingUrl": "https://pillix.ir/medicine/med-1ef8"
  },
  {
    "id": "library-darukade-21175",
    "brand": "SaliraVira Oral",
    "ingredient": "Echinacea purpurea, Glycyrrhiza glabra, Hyssopus officinalis, Rheum palmatum, Rosmarinus officinale, Panax ginseng (as labeled)",
    "strength": null,
    "observedForm": "اسپری دهانی",
    "observedSourceUrl": "https://darukade.com/products/supplement-safety-system-954/spray-saliravira-oral-spray-21175",
    "form": "oromucosal spray",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/1658482117520216811.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "The matching Mim Darou Saliravira 20 mL oral spray reference explicitly describes spraying into the mouth at the pharyngeal site and shows the oral applicator. Distinguish from the separately marketed nasal spray and vapor drops. No therapeutic efficacy or clinical authorization is inferred.",
    "corroboratingUrl": "https://mosbatesabz.com/product/mim-darou-saliravira-oral-spray/"
  },
  {
    "id": "library-darukade-21176",
    "brand": "SaliraVira",
    "ingredient": "Echinacea purpurea, Glycyrrhiza glabra, Hyssopus officinalis, Rheum palmatum, Rosmarinus officinale, Panax ginseng (as labeled)",
    "strength": null,
    "observedForm": "قطره بخور",
    "observedSourceUrl": "https://darukade.com/products/supplement-safety-system-954/drops-saliravira-aromatherapy-21176",
    "form": "inhalation vapor drops",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/175452117620216841.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Aromatherapy drops specified as non-oral for vapor inhalation, never a nebulizer solution, oral or nasal drops. Therapeutic claims not verified.",
    "corroboratingUrl": "https://mosbatesabz.com/product/mim-darou-saliravira-aromatherapy-drop/"
  },
  {
    "id": "library-darukade-21735",
    "brand": "Valy Burn Ointment",
    "ingredient": "Almond oil + Sesame oil + Olive oil + Camphor",
    "strength": null,
    "observedForm": "پماد",
    "observedSourceUrl": "https://darukade.com/products/cosmetic-scar-repair-8/ointment-valy-burn-ointment-21735",
    "form": "topical ointment",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/14353621735202173141.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Exact Valy 30 g burn ointment and matching product reference for cutaneous burns; no numerical ingredient strength inferred.",
    "corroboratingUrl": "https://mer30daru.com/product/26519/atra-darou-sadr-azma-valy-burn-ointment/"
  },
  {
    "id": "library-darukade-24062",
    "brand": "Hemomelis",
    "ingredient": "Hamamelis virginiana",
    "strength": "2% as labeled; standardized to yield 2.5mg total tannin per 2.5g suppository",
    "observedForm": "شیاف",
    "observedSourceUrl": "https://darukade.com/products/cosmetic-repair-of-hemorrhoid-and-varicose--1377/suppository-hemomelis-24062",
    "form": "rectal suppository",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/1057532406220224941.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Same seven-count anti-hemorrhoid suppository with matching tannin standardization and product-specific anorectal directions.",
    "corroboratingUrl": "https://darukade.com/products/cosmetic-repair-of-hemorrhoid-and-varicose--1377/suppository-hemomelis-24062"
  },
  {
    "id": "library-darukade-27486",
    "brand": "Shifar Anti-Fissure Ointment",
    "ingredient": "Arnebia euchroma extract",
    "strength": null,
    "observedForm": "پماد",
    "observedSourceUrl": "https://darukade.com/products/cosmetic-repair-of-hemorrhoid-and-varicose--1377/ointment-shifar-anti-fissure-ointment--27486",
    "form": "anorectal topical ointment",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/15234627486202382611.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Directly inspected carton/tube: anti-fissure ointment and topical use only are printed; product-specific directions describe local application to the fissure. Preserve the topical anorectal presentation; do not infer internal rectal administration or interchangeability with ordinary cutaneous ointments.",
    "corroboratingUrl": "https://daroozhi.com/product/darou-darman-shifar-anti-fissure-ointment/"
  },
  {
    "id": "library-darukade-30638",
    "brand": "Delta Herbal Pain Killer Ointment",
    "ingredient": "Clove leaf essential oil + Menthol + Camphor",
    "strength": "5% + 4% + 4%",
    "observedForm": "پماد",
    "observedSourceUrl": "https://darukade.com/products/cosmetic-massage-and-pain-relief-1339/ointment-delta-pain-killer-30638",
    "form": "topical ointment",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/1012306382024111211.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Exact 60 g clove/menthol/camphor ointment; product-specific directions specify external skin application.",
    "corroboratingUrl": "https://darukade.com/products/cosmetic-massage-and-pain-relief-1339/ointment-delta-pain-killer-30638"
  },
  {
    "id": "library-darukade-30809",
    "brand": "Dinolice Dimethicone 4% Lotion",
    "ingredient": "Dimethicone",
    "strength": "4% (4 g/100 mL)",
    "observedForm": "لوسیون",
    "observedSourceUrl": "https://darukade.com/products/cosmetic-anti-lice-1232/lotion-dimethicone-4-topical-lotion-30809",
    "form": "topical lotion",
    "evidenceUrl": "https://statics.darukade.com/Images/Products/15312530809202412441.jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Exact 4% 100 mL topical scalp/hair lotion, not a shampoo or oral formulation.",
    "corroboratingUrl": "https://darukade.com/products/cosmetic-anti-lice-1232/lotion-dimethicone-4-topical-lotion-30809"
  },
  {
    "id": "library-darooyab-1228172069",
    "brand": "Ventolin Evohaler",
    "ingredient": "Salbutamol",
    "strength": "100 mcg/dose",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228172069/VENTOLIN-EVOHALER-Inhaler-100-mcg-dose",
    "form": "metered dose inhaler",
    "evidenceUrl": "https://www.medicines.org.uk/emc/product/850/smpc"
  },
  {
    "id": "library-darooyab-1228111006",
    "brand": "Budiair",
    "ingredient": "Budesonide",
    "strength": "200 mcg/dose",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228111006/BUDIAIR-Inhaler-200-mcg-dose",
    "form": "metered dose inhaler",
    "evidenceUrl": "https://www.chiesi.de/en/budiair-200-micrograms-compressed-gas-inhalation-solution"
  },
  {
    "id": "library-darooyab-1228201295",
    "brand": "Frenolyn",
    "ingredient": "Budesonide",
    "strength": "200 mcg/dose",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228201295/FRENOLYN-Inhaler-200-mcg-dose,200-doses",
    "form": "dry powder inhaler",
    "evidenceUrl": "https://www.medochemie.com/MainMenu/Products.aspx?categoryid=296"
  },
  {
    "id": "library-darooyab-1228201301",
    "brand": "Frenolyn",
    "ingredient": "Budesonide",
    "strength": "400 mcg/dose",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228201301/FRENOLYN-Inhaler-400-mcg-dose,200-doses",
    "form": "dry powder inhaler",
    "evidenceUrl": "https://www.medochemie.com/MainMenu/Products.aspx?categoryid=296"
  },
  {
    "id": "library-darooyab-1228183430",
    "brand": "Hidonac",
    "ingredient": "Acetylcysteine",
    "strength": "200 mg/mL",
    "observedForm": "ویال تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228183430/HIDONAC-Injection-200-mg-ml,25-ml",
    "form": "intravenous concentrate for infusion",
    "evidenceUrl": "https://registrasiobat.pom.go.id/files/assesment-reports/01732595720.pdf"
  },
  {
    "id": "library-darooyab-8274747514615980",
    "brand": "Diamox",
    "ingredient": "Acetazolamide",
    "strength": "500 mg",
    "observedForm": "پودر تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-8274747514615980/DIAMOX-500-MG-POWDER-FOR-HNJECTION",
    "form": "intravenous powder for solution",
    "evidenceUrl": "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/008943s053%2C009388s039lbl.pdf"
  },
  {
    "id": "library-darooyab-1228053818",
    "brand": "Progesterone Behvazan",
    "ingredient": "Progesterone",
    "strength": "400 mg",
    "observedForm": "شیاف",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228053818/PROGESTERONE-BEHVAZAN-400MG-SUPP",
    "form": "vaginal suppository",
    "evidenceUrl": "https://pillix.ir/medicine/med-p95h"
  },
  {
    "id": "library-darooyab-5130628156363835",
    "brand": "Lutogel",
    "ingredient": "Progesterone",
    "strength": "100 mg",
    "observedForm": "کپسول نرم خوراکی یا واژینال",
    "observedSourceUrl": "https://www.darooyab.ir/B-5130628156363835/LUTOGEL-100MG-SOFT-GEL-ORAL-or-VAGINAL-CAP",
    "form": "oral or vaginal softgel capsule",
    "evidenceUrl": "https://edu.jdsbm.ac.ir/wp-content/uploads/2021/03/%D8%A7%D8%B3%D9%84%D8%A7%DB%8C%D8%AF%D9%87%D8%A7%DB%8C-%D8%A2%D9%85%D9%88%D8%B2%D8%B4%DB%8C-%D9%88%D8%A8%DB%8C%D9%86%D8%A7%D8%B1-%D8%AA%D8%A7%D8%B2%D9%87-%D9%87%D8%A7%DB%8C-%D8%AF%D8%A7%D8%B1%D9%88%D9%87%D8%A7%DB%8C-%D8%B2%D9%86%D8%A7%D9%86.pdf#page=36"
  },
  {
    "id": "library-darooyab-1228193729",
    "brand": "Budoformex",
    "ingredient": "Budesonide + Formoterol",
    "strength": "160 / 4.5 mcg",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228193729/BUDOFORMEX-160-4-5MCG-INHALER",
    "form": "metered dose inhaler",
    "evidenceUrl": "https://pillix.ir/medicine/med-ieft"
  },
  {
    "id": "library-darooyab-1228193736",
    "brand": "Budoformex",
    "ingredient": "Budesonide + Formoterol",
    "strength": "80 / 4.5 mcg",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228193736/BUDOFORMEX-80-4-5MCG-INHALER",
    "form": "metered dose inhaler",
    "evidenceUrl": "https://www.darooha.com/brands/budoformex-80-ug-4-5-ug-1-dose"
  },
  {
    "id": "library-darooyab-626940780008824",
    "brand": "Liracort",
    "ingredient": "Budesonide + Formoterol",
    "strength": "160 / 4.5 mcg/dose",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-626940780008824/LIRACORT-160-4-5-DOSE-60-DOSE-INHALER",
    "form": "dry powder inhaler",
    "evidenceUrl": "https://www.darooha.com/brands/liracort"
  },
  {
    "id": "library-darooyab-2679157597778437",
    "brand": "Pulmoton",
    "ingredient": "Budesonide + Formoterol",
    "strength": "320 / 9 mcg/dose",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-2679157597778437/PULMOTON-320-9-DOSE-60-DOSE-INHALER",
    "form": "dry powder inhaler",
    "evidenceUrl": "https://pillix.ir/medicine/med-365u"
  },
  {
    "id": "library-darooyab-1228194696",
    "brand": "Fomotizox",
    "ingredient": "Formoterol",
    "strength": "12 mcg/dose",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228194696/FOMOTIZOX-12MCG-DOSE-100DOSE-INHALER",
    "form": "metered dose inhaler",
    "evidenceUrl": "https://pillix.ir/medicine/med-jjl0"
  },
  {
    "id": "library-darooyab-1228047107",
    "brand": "Salmex",
    "ingredient": "Salmeterol",
    "strength": "25 mcg/dose",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228047107/SALMEX-25MCG-DOSE-200DOSE-INHALER",
    "form": "metered dose inhaler",
    "evidenceUrl": "https://www.darooha.com/brands/salmex"
  },
  {
    "id": "library-darooyab-1228088452",
    "brand": "Salozix",
    "ingredient": "Salmeterol",
    "strength": "25 mcg/dose",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228088452/SALOZIX-25MCG-DOSE-INHALER",
    "form": "metered dose inhaler",
    "evidenceUrl": "https://pillix.ir/medicine/med-cj6u"
  },
  {
    "id": "library-darooyab-1228025662",
    "brand": "Serevent",
    "ingredient": "Salmeterol",
    "strength": "25 mcg/dose",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228025662/SEREVENT-Inhaler-25-mcg-dose,120-doses",
    "form": "metered dose inhaler",
    "evidenceUrl": "https://www.medicines.org.uk/emc/product/168/smpc"
  },
  {
    "id": "library-darooyab-1228170966",
    "brand": "Flusalmex",
    "ingredient": "Salmeterol + Fluticasone",
    "strength": "25 / 50 mcg",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228170966/FLUSALMEX-25-50MIC-INHALER",
    "form": "metered dose inhaler",
    "evidenceUrl": "https://pillix.ir/medicine/med-9y3i"
  },
  {
    "id": "library-darooyab-1228170973",
    "brand": "Flusalmex",
    "ingredient": "Salmeterol + Fluticasone",
    "strength": "25 / 125 mcg",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228170973/FLUSALMEX-25-125MIC-INHALER",
    "form": "metered dose inhaler",
    "evidenceUrl": "https://pillix.ir/medicine/med-v9dw"
  },
  {
    "id": "library-darooyab-1228042171",
    "brand": "Rosemid",
    "ingredient": "Furosemide",
    "strength": "20 mg/2 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228042171/ROSEMID-20MG-2ML-AMP",
    "form": "intravenous solution",
    "evidenceUrl": "https://pillix.ir/medicine/med-mt9v"
  },
  {
    "id": "library-darooyab-1228050428",
    "brand": "Furosemide Chemiedarou",
    "ingredient": "Furosemide",
    "strength": "20 mg/2 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228050428/FUROSEMIDE-CHEMIEDAROU-20MG-2ML-AMP",
    "form": "intravenous solution",
    "evidenceUrl": "https://pillix.ir/medicine/med-iiur"
  },
  {
    "id": "library-darooyab-1228106040",
    "brand": "Rosemid",
    "ingredient": "Furosemide",
    "strength": "40 mg/4 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228106040/ROSEMID-40MG-4ML-AMP",
    "form": "intravenous solution",
    "evidenceUrl": "https://pillix.ir/medicine/med-ga0p"
  },
  {
    "id": "library-darooyab-1228048883",
    "brand": "Laxadyl",
    "ingredient": "Bisacodyl",
    "strength": "10 mg",
    "observedForm": "شیاف",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228048883/LAXADYL-10MG-SUPP",
    "form": "rectal suppository",
    "evidenceUrl": "https://pillix.ir/medicine/med-4koy"
  },
  {
    "id": "library-darooyab-1228095689",
    "brand": "Bisacodyl Tolid Darou",
    "ingredient": "Bisacodyl",
    "strength": "5 mg",
    "observedForm": "شیاف",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228095689/BISACODYL-TOLID-DAROU-5MG-SUPP",
    "form": "rectal suppository",
    "evidenceUrl": "https://pillix.ir/medicine/med-ucs8"
  },
  {
    "id": "library-darooyab-1228095672",
    "brand": "Bisacodyl Tolid Darou",
    "ingredient": "Bisacodyl",
    "strength": "10 mg",
    "observedForm": "شیاف",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228095672/BISACODYL-TOLID-DAROU-10MG-SUPP",
    "form": "rectal suppository",
    "evidenceUrl": "https://pillix.ir/medicine/med-59he"
  },
  {
    "id": "library-darooyab-1228048876",
    "brand": "Laxadyl",
    "ingredient": "Bisacodyl",
    "strength": "5 mg",
    "observedForm": "شیاف",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228048876/LAXADYL-5MG-SUPP",
    "form": "rectal suppository",
    "evidenceUrl": "https://www.vademecum.es/iran/medicamento/87002678/laxadyl-suppository-5-mg"
  },
  {
    "id": "library-darooyab-1228091490",
    "brand": "Diprivan",
    "ingredient": "Propofol",
    "strength": "10 mg/mL",
    "observedForm": "ویال تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228091490/DIPRIVAN-Injection-10mg-ml,50-ml",
    "form": "intravenous emulsion",
    "evidenceUrl": "https://www.medsafe.govt.nz/profs/Datasheet/d/Diprivaninj.pdf"
  },
  {
    "id": "library-darooyab-1228091483",
    "brand": "Diprivan",
    "ingredient": "Propofol",
    "strength": "10 mg/mL",
    "observedForm": "ویال تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228091483/DIPRIVAN-Injection-10mg-ml,20-ml",
    "form": "intravenous emulsion",
    "evidenceUrl": "https://www.medsafe.govt.nz/profs/Datasheet/d/Diprivaninj.pdf"
  },
  {
    "id": "library-darooyab-5349695588497776",
    "brand": "Esmeron",
    "ingredient": "Rocuronium bromide",
    "strength": "10 mg/mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-5349695588497776/ESMERON-10-mg-1mL-5-ml-Amp",
    "form": "intravenous injection or infusion solution",
    "evidenceUrl": "https://assets.hpra.ie/products/Human/26020/Licence_PA1286-058-001_27012023094009.pdf"
  },
  {
    "id": "library-darooyab-9827480878112563",
    "brand": "Rocuronium Kabi",
    "ingredient": "Rocuronium bromide",
    "strength": "10 mg/mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-9827480878112563/ROCURONIUM-BROMIDE-KABI-10-mg-1mL-10-ml-Amp",
    "form": "intravenous injection or infusion solution",
    "evidenceUrl": "https://www.fresenius-kabi.com/content/dam/fresenius-kabi/au/products/product-documents/IV%20Drugs/Rocuronium_Kabi_PI.pdf"
  },
  {
    "id": "library-darooyab-990506",
    "brand": "Kids Beemmune",
    "ingredient": "Propolis + Honey",
    "strength": null,
    "observedForm": "اسپری",
    "observedSourceUrl": "https://www.darooyab.ir/B-990506/Kids-Beemmune-Spray",
    "form": "oromucosal spray",
    "evidenceUrl": "https://ebneyamin.ir/Store/beemmune-kids-propolis-spray-30ml/"
  },
  {
    "id": "library-darooyab-8704387215543735",
    "brand": "Beemmune",
    "ingredient": "Propolis + Honey",
    "strength": null,
    "observedForm": "اسپری",
    "observedSourceUrl": "https://www.darooyab.ir/B-8704387215543735/Beemmune-Spray",
    "form": "oromucosal spray",
    "evidenceUrl": "https://mosbatesabz.com/product/green-plants-of-life-beemmune-spray/"
  },
  {
    "id": "library-darooyab-1228114656",
    "brand": "Forteo",
    "ingredient": "Teriparatide",
    "strength": "250 mcg/mL",
    "observedForm": "محلول تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228114656/FORTEO-Injection,Solution-250-mcg-ml,2-4-ml",
    "form": "subcutaneous solution in prefilled pen",
    "evidenceUrl": "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/021318s059lbl.pdf"
  },
  {
    "id": "library-darooyab-1228177941",
    "brand": "Budecort",
    "ingredient": "Budesonide",
    "strength": "200 mcg/dose",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228177941/BUDECORT-Inhaler-200-mcg-dose",
    "form": "metered dose inhaler",
    "evidenceUrl": "https://pillix.ir/medicine/med-1g7h"
  },
  {
    "id": "library-darooyab-1228033629",
    "brand": "Clobetasol Emad",
    "ingredient": "Clobetasol",
    "strength": "0.05%",
    "observedForm": "پماد",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228033629/CLOBETASOL-EMAD-0-05-100G-OINT",
    "form": "topical ointment",
    "evidenceUrl": "https://pillix.ir/medicine/med-y93s"
  },
  {
    "id": "library-darooyab-1228064982",
    "brand": "Xylogel",
    "ingredient": "Lidocaine-Local",
    "strength": "2%",
    "observedForm": "ژل",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228064982/XYLOGEL-2-GEL",
    "form": "topical gel",
    "evidenceUrl": "https://pillix.ir/medicine/med-9l3l"
  },
  {
    "id": "library-darooyab-2972084018813613",
    "brand": "Asthalin",
    "ingredient": "Salbutamol",
    "strength": "100 mcg/dose",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-2972084018813613/ASTHALIN-100-ug-dose-200-DOSE-SPRAY",
    "form": "metered dose inhaler",
    "evidenceUrl": "https://pillix.ir/medicine/med-3aa0"
  },
  {
    "id": "library-darooyab-2890298696589321",
    "brand": "Chymublock",
    "ingredient": "Esomeprazole",
    "strength": "5 mg",
    "observedForm": "ساشه گرانول",
    "observedSourceUrl": "https://www.darooyab.ir/B-2890298696589321/CHYMUBLOCK-5-MG-Granule-Sachet",
    "form": "oral delayed release granules",
    "evidenceUrl": "https://pillix.ir/medicine/med-7bcb"
  },
  {
    "id": "library-darooyab-3504245719118403",
    "brand": "Chymublock",
    "ingredient": "Esomeprazole",
    "strength": "10 mg",
    "observedForm": "ساشه گرانول",
    "observedSourceUrl": "https://www.darooyab.ir/B-3504245719118403/CHYMUBLOCK-10-MG-Granule-Sachet",
    "form": "oral delayed release granules",
    "evidenceUrl": "https://www.darooha.com/brands/chymublock-10-mg"
  },
  {
    "id": "library-photo-bili-stop-15",
    "brand": "Bili-Stop",
    "ingredient": "Mannitol",
    "strength": "300 mg/mL",
    "observedForm": "فرآورده خوراکی مایع",
    "observedSourceUrl": null,
    "form": "oral drops",
    "evidenceUrl": "https://ebneyamin.ir/Store/jahan-pharmed-aria-bili-stop-oral-drop-15-ml/"
  },
  {
    "id": "library-darooyab-1228035562",
    "brand": "Indomethacin Ar",
    "ingredient": "Indomethacin",
    "strength": "50 mg",
    "observedForm": "شیاف",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228035562/INDOMETHACIN-AR-50MG-SUPP",
    "form": "rectal suppository",
    "evidenceUrl": "https://www.darooha.com/brands/indomethacin-50-mg-suppository-rectal-10-suppository-indomethacin"
  },
  {
    "id": "library-darooyab-1228045493",
    "brand": "Diclofenac Aburaihan",
    "ingredient": "Diclofenac",
    "strength": "100 mg",
    "observedForm": "شیاف",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228045493/DICLOFENAC-ABURAIHAN-100MG-SUPP",
    "form": "rectal suppository",
    "evidenceUrl": "https://pillix.ir/medicine/med-kfqh"
  },
  {
    "id": "library-darooyab-1228052736",
    "brand": "Indic",
    "ingredient": "Indomethacin",
    "strength": "50 mg",
    "observedForm": "شیاف",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228052736/INDIC-50MG-SUPP",
    "form": "rectal suppository",
    "evidenceUrl": "https://pillix.ir/medicine/med-nncw"
  },
  {
    "id": "library-darooyab-4134108925724615",
    "brand": "Trexoma",
    "ingredient": "Methotrexate",
    "strength": "15 mg/0.6 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-4134108925724615/TREXOMA-15-mg-0-6Ml-Amp",
    "form": "subcutaneous solution in prefilled syringe",
    "evidenceUrl": "https://orchidlife.org/wp-content/uploads/2025/05/Trexoma-Digital-Brochure-for-site-25.12.03_compressed.pdf"
  },
  {
    "id": "library-darooyab-8336959668362558",
    "brand": "Trexoma",
    "ingredient": "Methotrexate",
    "strength": "10 mg/0.4 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-8336959668362558/TREXOMA-10-mg-0-4Ml-Amp",
    "form": "subcutaneous solution in prefilled syringe",
    "evidenceUrl": "https://orchidlife.org/wp-content/uploads/2025/05/Trexoma-Digital-Brochure-for-site-25.12.03_compressed.pdf"
  },
  {
    "id": "library-darooyab-1228102691",
    "brand": "Metronidazole Najo",
    "ingredient": "Metronidazole",
    "strength": "500 mg",
    "observedForm": "شیاف",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228102691/METRONIDAZOLE-NAJO-500MG-VAG-SUPP",
    "form": "vaginal suppository",
    "evidenceUrl": "https://pillix.ir/medicine/med-80sq"
  },
  {
    "id": "library-darooyab-1228156984",
    "brand": "Progesterone Caspian",
    "ingredient": "Progesterone",
    "strength": "200 mg",
    "observedForm": "شیاف",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228156984/PROGESTERONE-CASPIAN-200MG-VAG-OR-RECT-SUPP",
    "form": "vaginal suppository",
    "evidenceUrl": "https://pillix.ir/medicine/med-o5qy"
  },
  {
    "id": "library-darooyab-1228026911",
    "brand": "Albumin Human ZLB",
    "ingredient": "Albumin",
    "strength": "5%",
    "observedForm": "محلول تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228026911/ALBUMIN-(HUMAN)-ZLB-Injection,Solution-5,100ml",
    "form": "intravenous infusion solution",
    "evidenceUrl": "https://www.vademecum.es/laboratorio-medicamento-zlb%2Bbioplasma-ir_87000015_1"
  },
  {
    "id": "library-darooyab-1228064180",
    "brand": "Sodium Chloride Ghazi",
    "ingredient": "Sodium Chloride",
    "strength": "0.9%",
    "observedForm": "محلول انفوزیون",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228064180/SODIUM-CHLORIDE-0-9-GHAZI-250ML-INF-P-BOTTLE",
    "form": "intravenous infusion solution",
    "evidenceUrl": "https://www.vademecum.es/laboratorio-medicamento-ghazi-ir_87000351_1"
  },
  {
    "id": "library-darooyab-1228091704",
    "brand": "Metronidazole Samen",
    "ingredient": "Metronidazole",
    "strength": "0.5%",
    "observedForm": "کیسه انفوزیون",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228091704/METRONIDAZOLE-SAMEN-0-5-100ML-INF-P-BAG",
    "form": "intravenous infusion solution",
    "evidenceUrl": "https://www.vademecum.es/iran/medicamento/87003708/metronidazole-samen-solution-for-infusion-500-mg-100-ml"
  },
  {
    "id": "library-darooyab-1228068355",
    "brand": "Sodium Chloride Ghazi",
    "ingredient": "Sodium Chloride Inf",
    "strength": "0.45%",
    "observedForm": "بطری انفوزیون",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228068355/SODIUM-CHLORIDE-0-45-GHAZI-250ML-INF-P-BOTTLE",
    "form": "intravenous infusion solution",
    "evidenceUrl": "https://www.vademecum.es/iran/medicamento/87004927/sodium-chloride-ghazi-solution-for-infusion-0-45-"
  },
  {
    "id": "library-darooyab-1228103797",
    "brand": "Sodium Chloride IPP",
    "ingredient": "Sodium Chloride Inf",
    "strength": "0.9%",
    "observedForm": "بطری انفوزیون",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228103797/SODIUM-CHLORIDE-0-9-IPP-250ML-INF-P-BOTTLE",
    "form": "intravenous infusion solution",
    "evidenceUrl": "https://www.vademecum.es/iran/medicamento/87004932/sodium-chloride-ipp-solution-for-infusion-0-9-"
  },
  {
    "id": "library-darooyab-1228045417",
    "brand": "Fertigest",
    "ingredient": "Progesterone",
    "strength": "50 mg",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228045417/FERTIGEST-50MG-AMP",
    "form": "intramuscular solution",
    "evidenceUrl": "https://www.vademecum.es/iran/equivalencias/87001886/fertigest-solution-for-injection-50-mg-1-ml"
  },
  {
    "id": "library-darooyab-1228092800",
    "brand": "Metoral",
    "ingredient": "Metoprolol",
    "strength": "5 mg/5 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228092800/METORAL-5MG-5ML-AMP",
    "form": "intravenous solution",
    "evidenceUrl": "https://www.vademecum.es/iran/equivalencias/87001309/metoral-solution-for-injection-5-mg-5-ml"
  },
  {
    "id": "library-darooyab-1228141102",
    "brand": "Glycophos",
    "ingredient": "Glycerophosphoric acid",
    "strength": "216 mg/mL",
    "observedForm": "ویال تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228141102/GLYCOPHOS-Injection-216-mg-1mL-20ml",
    "form": "intravenous concentrate for infusion",
    "evidenceUrl": "https://www.ndf.gov.sg/about-drugs/product-information/sin11858p/"
  },
  {
    "id": "library-darooyab-1228115035",
    "brand": "Albumin Human CSL",
    "ingredient": "Albumin",
    "strength": "5%",
    "observedForm": "محلول تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228115035/ALBUMIN-(HUMAN)-CSL-Injection,Solution-5,250ml",
    "form": "intravenous infusion solution",
    "evidenceUrl": "https://labeling.cslbehring.com/PI/US/Albuminar5/EN/Albuminar5-Prescribing-Information.pdf"
  },
  {
    "id": "library-darooyab-1228063039",
    "brand": "Sodium Chloride Samen",
    "ingredient": "Sodium Chloride INF",
    "strength": "0.9%",
    "observedForm": "محلول انفوزیون",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228063039/SODIUM-CHLORIDE-0-9-SAMEN-1L-INF-P-BOTTLE",
    "form": "intravenous infusion solution",
    "evidenceUrl": "https://www.vademecum.es/iran/equivalencias/87004933/sodium-chloride-samen-solution-for-infusion-0-9-"
  },
  {
    "id": "library-darooyab-1228036736",
    "brand": "Lofedic",
    "ingredient": "Diclofenac",
    "strength": "75 mg/3 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228036736/LOFEDIC-75MG-3ML-AMP",
    "form": "intravenous or intramuscular solution",
    "evidenceUrl": "https://www.vademecum.es/iran/medicamento/87001366/lofedic-solution-for-injection-75-mg-3-ml"
  },
  {
    "id": "library-darooyab-1228038730",
    "brand": "Tranexip",
    "ingredient": "Tranexamic Acid",
    "strength": "500 mg/5 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228038730/TRANEXIP-500MG-5ML-AMP",
    "form": "intravenous solution",
    "evidenceUrl": "https://www.vademecum.es/iran/medicamento/87001386/tranexip-solution-for-injection-500-mg-5-ml"
  },
  {
    "id": "library-darooyab-1228104763",
    "brand": "Clindamycin DP",
    "ingredient": "Clindamycin",
    "strength": "300 mg/2 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228104763/CLINDAMYCIN-DP-300MG-2ML-AMP",
    "form": "intravenous or intramuscular solution",
    "evidenceUrl": "https://www.vademecum.es/iran/medicamento/87004567/clindamycin-ddp-solution-for-injection-300-mg-2-ml"
  },
  {
    "id": "library-darooyab-1228168789",
    "brand": "Propoven 2%",
    "ingredient": "Propofol",
    "strength": "20 mg/mL",
    "observedForm": "ویال تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228168789/PROPOVEN-2-Injection-20mg-ml,50-ml",
    "form": "intravenous emulsion",
    "evidenceUrl": "https://www.rouginedarou.com/products/propoven-2/"
  },
  {
    "id": "library-darooyab-5367607573208251",
    "brand": "Naloxone Amomed",
    "ingredient": "Naloxone",
    "strength": "0.4 mg/mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-5367607573208251/NALOXONE-AMOMED-0-4-mg-1mL-AMP",
    "form": "intravenous or intramuscular or subcutaneous solution",
    "evidenceUrl": "https://medikamente.basg.gv.at/documents/1-27262__DOTC_GEBR_INFO.pdf"
  },
  {
    "id": "library-photo-tetratopic-3",
    "brand": "Tetratopic",
    "ingredient": "Tetracycline",
    "strength": "3%",
    "observedForm": "فرآورده موضعی",
    "observedSourceUrl": null,
    "form": "topical ointment",
    "evidenceUrl": "https://pillix.ir/medicine/med-ruwi"
  },
  {
    "id": "library-darooyab-1228040962",
    "brand": "Sodium Chloride Samen",
    "ingredient": "Sodium Chloride Inf",
    "strength": "0.45%",
    "observedForm": "کیسه انفوزیون",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228040962/SODIUM-CHLORIDE-0-45-SAMEN-1L-INF-P-BAG",
    "form": "intravenous infusion solution",
    "evidenceUrl": "https://daroomaroo.com/product/%D8%B3%D8%B1%D9%85-%DA%A9%DB%8C%D8%B3%D9%87-%D8%A7%DB%8C-%D8%B3%D8%AF%DB%8C%D9%85-%DA%A9%D9%84%D8%B1%D8%A7%DB%8C%D8%AF-%D8%AA%D8%B2%D8%B1%DB%8C%D9%82%DB%8C-%D8%AB%D8%A7%D9%85%D9%86-0-45-1-%D9%84%DB%8C/"
  },
  {
    "id": "library-darooyab-1228091940",
    "brand": "Sodium Chloride Samen",
    "ingredient": "Sodium Chloride Inf",
    "strength": "0.45%",
    "observedForm": "بطری انفوزیون",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228091940/SODIUM-CHLORIDE-SAMEN-0-45-1L-INF-P-BOTTLE",
    "form": "intravenous infusion solution",
    "evidenceUrl": "https://daroomaroo.com/product/%D8%B3%D8%B1%D9%85-%D8%A8%D8%B7%D8%B1%DB%8C-%D8%B3%D8%AF%DB%8C%D9%85-%DA%A9%D9%84%D8%B1%D8%A7%DB%8C%D8%AF-%D8%AA%D8%B2%D8%B1%DB%8C%D9%82%DB%8C-%D8%AB%D8%A7%D9%85%D9%86-0-45-1-%D9%84%DB%8C%D8%AA%D8%B1/"
  },
  {
    "id": "library-darooyab-1228044137",
    "brand": "Mucolin",
    "ingredient": "Bromhexine",
    "strength": "4 mg/2 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228044137/MUCOLIN-4MG-2ML-AMP",
    "form": "intramuscular solution",
    "evidenceUrl": "https://www.vademecum.es/iran/equivalencias/87001636/mucolin-solution-for-injection-4-mg-2-ml"
  },
  {
    "id": "library-darooyab-1228069796",
    "brand": "Infu-Nidazole",
    "ingredient": "Metronidazole",
    "strength": "500 mg/100 mL",
    "observedForm": "محلول انفوزیون",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228069796/INFU-NIDAZOLE-500MG-100ML-P-BOTTLE-VIAL",
    "form": "intravenous infusion solution",
    "evidenceUrl": "https://www.vademecum.es/laboratorio-medicamento-shahid-ir_87000283_1"
  },
  {
    "id": "library-darooyab-1228057458",
    "brand": "Sodium Chloride DP",
    "ingredient": "Sodium Chloride Inf",
    "strength": "0.9%",
    "observedForm": "بطری انفوزیون",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228057458/SODIUM-CHLORIDE-0-9-DP-1L-INF-P-BOTTLE",
    "form": "intravenous infusion solution",
    "evidenceUrl": "https://www.daroosazi.com/drugs/sodium-chloride-inf/"
  },
  {
    "id": "library-darooyab-3290975994919359",
    "brand": "Pulmoton",
    "ingredient": "Budesonide + Formoterol",
    "strength": "160 / 4.5 mcg/dose",
    "observedForm": "اسپری استنشاقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-3290975994919359/PULMOTON-160-4-5-DOSE-60-DOSE-INHALER",
    "form": "dry powder inhaler",
    "evidenceUrl": "https://medicarcp.com/index.php/en/products/details/Pulmoton%20160_4.5%C2%B5g"
  },
  {
    "id": "library-darooyab-1228045844",
    "brand": "Ipostigmine",
    "ingredient": "Neostigmine",
    "strength": "2.5 mg/mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228045844/IPOSTIGMINE-2-5MG-1ML-AMP",
    "form": "intramuscular solution",
    "evidenceUrl": "https://www.vademecum.es/iran/equivalencias/87001360/ipostigmine-solution-for-injection-2-5-mg-1-ml"
  },
  {
    "id": "library-darooyab-1228025686",
    "brand": "Omnipaque",
    "ingredient": "Iohexol",
    "strength": "240 mg iodine/mL",
    "observedForm": "ویال تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228025686/OMNIPAQUE-Injection-240-mg-I-ml,50-ml",
    "form": "multiroute contrast injection solution",
    "evidenceUrl": "https://www.medicines.org.uk/emc/product/14791/smpc"
  },
  {
    "id": "library-darooyab-1228026379",
    "brand": "Omnipaque",
    "ingredient": "Iohexol",
    "strength": "300 mg iodine/mL",
    "observedForm": "ویال تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228026379/OMNIPAQUE-Injection-300-mg-I-ml,50-ml",
    "form": "multiroute contrast injection solution",
    "evidenceUrl": "https://www.medicines.org.uk/emc/product/14792/smpc"
  },
  {
    "id": "library-darooyab-1228068072",
    "brand": "Betamethasone Aburaihan",
    "ingredient": "Betamethasone",
    "strength": "4 mg/1 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228068072/BETAMETHASONE-ABURAIHAN-4MG-1ML-AMP",
    "form": "intramuscular solution",
    "evidenceUrl": "https://www.vademecum.es/iran/equivalencias/87004413/betamethasone-aburaihan-solution-for-injection-4-mg-1-ml"
  },
  {
    "id": "library-darooyab-4272371491210784",
    "brand": "Trexoma",
    "ingredient": "Methotrexate",
    "strength": "30 mg/0.6 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-4272371491210784/TREXOMA-30mg-0-6Ml-Amp",
    "form": "subcutaneous solution in prefilled syringe",
    "evidenceUrl": "https://nanoalvand.com/downloads/trexomaleaflet.pdf"
  },
  {
    "id": "library-darooyab-1228053627",
    "brand": "Naloxone TD",
    "ingredient": "Naloxone",
    "strength": "0.4 mg/mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228053627/NALOXONE-TD-0-4MG-1ML-AMP",
    "form": "intramuscular solution",
    "evidenceUrl": "https://www.vademecum.es/iran/equivalencias/87001637/naloxan-tolid-solution-for-injection-0-4-mg-1-ml"
  },
  {
    "id": "library-darooyab-1228049590",
    "brand": "Hyocidic",
    "ingredient": "Hyoscine N-Butyl Bromide",
    "strength": "20 mg/1 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228049590/HYOCIDIC-20MG-AMP",
    "form": "intravenous or intramuscular or subcutaneous solution",
    "evidenceUrl": "https://www.vademecum.es/iran/medicamento/87002627/hyocidic-solution-for-injection-20-mg-1-ml"
  },
  {
    "id": "library-darooyab-1228039959",
    "brand": "Progesterone Iranhormone",
    "ingredient": "Progesterone",
    "strength": "25 mg",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228039959/PROGESTERONE-IRANHORMONE-25MG-AMP",
    "form": "intramuscular emulsion",
    "evidenceUrl": "https://www.vademecum.es/iran/medicamento/87003899/progesterone-ihp-emulsion-for-injection-25-mg-1-ml"
  },
{
    "id": "library-darooyab-7243593577479189",
    "brand": "Famotidine Rasta Gene",
    "ingredient": "Famotidine",
    "strength": "20 mg/2 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-7243593577479189/FAMOTIDINE-RASTA-GENE-20-mg-2-ml-Amp",
    "form": "solution for injection (route unspecified)",
    "evidenceUrl": "https://pillix.ir/medicine/med-wyt0",
    "evidenceBasis": "recorded-observation",
    "evidenceNote": "Rasta Gene licence holder, Kimidarou manufacturer. 10 ampoules of 2 mL at 10 mg/mL. Solution, parenteral only in listing. Exact route remains unresolved.",
    "registryCheck": {"url":"https://pillix.ir/medicine/med-wyt0","checked":"2026-12-28","details":"Rasta Gene licence holder, Kimidarou manufacturer. 10 ampoules of 2 mL at 10 mg/mL. Solution, parenteral only in listing."},
    "reviewGap": {
      "kind": "route",
      "documentedFacts": "Same Rasta Gene 10 mg/mL 2 mL parenteral solution listed by Pillix.",
      "requiredProof": "Exact Rasta Gene 20 mg/2 mL leaflet or label naming authorized route(s)."
    }
  },
{
    "id": "library-darooyab-9797294284595313",
    "brand": "Iobenguane I-131",
    "ingredient": "Iobenguane I-131",
    "strength": "0.5 mCi",
    "observedForm": "محلول تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-9797294284595313/METAIODOBENZYL-GUANIDINE-(I-131)-0-5-mCi-Solution-For-Injection",
    "form": "solution for injection (route unspecified)",
    "evidenceUrl": "https://pillix.ir/medicine/med-i1is",
    "evidenceBasis": "recorded-observation",
    "evidenceNote": "Pars Isotope, single glass vial, 0.5 mCi injection solution. Parenteral route only in listing. Exact route remains unresolved.",
    "registryCheck": {"url":"https://pillix.ir/medicine/med-i1is","checked":"2026-12-28","details":"Pars Isotope, single glass vial, 0.5 mCi injection solution. Parenteral route only in listing."},
    "reviewGap": {
      "kind": "route",
      "documentedFacts": "Pars Isotope vial 0.5 mCi registered as parenteral solution; no route-specific product label.",
      "requiredProof": "Product-specific Pars Isotope 0.5 mCi radiopharmaceutical label or approved leaflet describing administration route."
    }
  },
{
    "id": "library-darooyab-6102135852245457",
    "brand": "Iobenguane I-131",
    "ingredient": "Iobenguane I-131",
    "strength": "50 mCi",
    "observedForm": "محلول تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-6102135852245457/METAIODOBENZYL-GUANIDINE-(I-131)-50-mCi-Solution-For-Injection",
    "form": "solution for injection (route unspecified)",
    "evidenceUrl": "https://pillix.ir/medicine/med-ovfu",
    "evidenceBasis": "recorded-observation",
    "evidenceNote": "Pars Isotope, single glass vial, 50 mCi injection solution. Parenteral route only in listing. Exact route remains unresolved.",
    "registryCheck": {"url":"https://pillix.ir/medicine/med-ovfu","checked":"2026-12-28","details":"Pars Isotope, single glass vial, 50 mCi injection solution. Parenteral route only in listing."},
    "reviewGap": {
      "kind": "route",
      "documentedFacts": "Pars Isotope vial 50 mCi registered as parenteral solution; distinct activity from 0.5 mCi.",
      "requiredProof": "Product-specific Pars Isotope 50 mCi radiopharmaceutical label or approved leaflet describing administration route."
    }
  },
{
    "id": "library-darooyab-4463776872458318",
    "brand": "Whartocell",
    "ingredient": "Human allogeneic umbilical cord tissue-derived mesenchymal stromal cells",
    "strength": "30 million cells/3 mL",
    "observedForm": "سوسپانسیون تزریقی",
    "observedSourceUrl": "https://www.darooyab.ir/B-4463776872458318/WHARTOCELL-30000000-cells-3ml-Suspension-For-Injection",
    "form": "suspension for injection (route unspecified)",
    "evidenceUrl": "https://daroomaroo.com/product/سوسپانسیون-برای-تزریق-وارتوسل-30-میلیون/",
    "evidenceBasis": "recorded-observation",
    "evidenceNote": "Legacy source-backed physical-form review retained; original source does not establish product-specific administration route. Not independently reverified and never a strict clinical match.",
    "reviewGap": {
      "kind": "strength-and-route",
      "documentedFacts": "Darooyab title and Daroomaroo list 30 million cells/3 mL (10 million/mL). Darooyab narrative reports 1 million/mL. Do not transfer routes across presentations.",
      "requiredProof": "Cell Tech Pharmed label or approved leaflet for 30 million cells/3 mL confirming concentration, total cell count, volume and authorized routes."
    }
  },
{
    "id": "library-darooyab-1228043680",
    "brand": "Ipiclomin",
    "ingredient": "Dicyclomine",
    "strength": "20 mg/2 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228043680/IPICLOMIN-20MG-2ML-AMP",
    "form": "intramuscular solution",
    "evidenceUrl": "https://accessmedicina.mhmedical.com/data/accessmedicina/vidal/drug_I/DRUG_47999.html",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Carton verified 2026-12-27. 20 mg/2 mL IM only. IV explicitly prohibited. Vidal confirms solution for injection. Registry: https://pillix.ir/medicine/med-bdzs",
    "corroboratingUrl": "https://www.darooyab.ir/Content/BrandMultimedia/image/89d48f81-83d5-4ee2-985a-67b36e2cce64_ipiclomin%2020_53_11zon.webp"
  },
{
    "id": "library-darooyab-1228045400",
    "brand": "Fertigest",
    "ingredient": "Progesterone",
    "strength": "25 mg",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228045400/FERTIGEST-25MG-AMP",
    "form": "deep intramuscular solution",
    "evidenceUrl": "https://accessmedicina.mhmedical.com/data/accessmedicina/vidal/drug_F/DRUG_36689.html",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Carton verified 2026-12-27. 25 mg/1 mL deep IM only. IV explicitly excluded. Vidal confirms solution for injection. Registry: https://pillix.ir/medicine/med-3sgj",
    "corroboratingUrl": "https://www.darooyab.ir/Content/BrandMultimedia/image/59d37cd0-4619-4599-80f0-4dde4eefe662_Fertigest-25%20ff.webp"
  },
{
    "id": "library-darooyab-1228052620",
    "brand": "Ipostigmine",
    "ingredient": "Neostigmine",
    "strength": "0.5 mg/mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228052620/IPOSTIGMIN-0-5MG-1ML-AMP",
    "form": "slow intravenous or intramuscular or subcutaneous solution",
    "evidenceUrl": "https://accessmedicina.mhmedical.com/data/accessmedicina/vidal/drug_I/DRUG_48021.html",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Carton verified 2026-12-27. 0.5 mg/1 mL IM, SC or slow IV. Hospital use only. Vidal confirms solution for injection. Registry: https://www.darooha.com/brands/ipostigmine-0-5-mg-1ml-injection",
    "corroboratingUrl": "https://www.darooyab.ir/Content/BrandMultimedia/image/9e9ccc07-1150-4285-8e95-027ff123e4c7_ipostigmine%205_55_11zon.webp"
  },
{
    "id": "library-darooyab-1228036330",
    "brand": "Demitron",
    "ingredient": "Ondansetron",
    "strength": "4 mg/2 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228036330/DEMITRON-4MG-2ML-AMP",
    "form": "intravenous or intramuscular solution",
    "evidenceUrl": "https://www.darooyab.ir/Content/BrandMultimedia/image/de4d15f5-6aea-4ccc-a8e6-d800ae545a82_demitron4%20(1).jpg",
    "evidenceBasis": "catalog-label-plus-product-reference",
    "evidenceNote": "Directly inspected Tehran Chemie Demitron 4 mg/2 mL carton: explicitly lists intramuscular and slow intravenous administration; the exact Darooyab product page identifies the physical presentation as injectable solution at 4 mg/2 mL. No other route, dosage regimen, regulatory status or therapeutic equivalence is inferred.",
    "corroboratingUrl": "https://www.darooyab.ir/B-1228036330/DEMITRON-4MG-2ML-AMP"
  },
{
    "id": "library-darooyab-1228031977",
    "brand": "Hyoscine N-Butyl Bromide Exir",
    "ingredient": "Hyoscine N-Butyl Bromide",
    "strength": "20 mg/mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228031977/HYOSCINE-N-BUTYL-BROMIDE-EXIR-20MG-1ML-AMP",
    "form": "solution for injection (route unspecified)",
    "evidenceUrl": "https://www.darooyab.ir/Content/BrandMultimedia/image/0d3d5806-18a1-40f7-9fad-899c509ea3b3_HYOSCINE%20AMPOULE.webp",
    "evidenceBasis": "label-plus-reference",
    "evidenceNote": "Label confirms 20 mg in 1 mL, IM, slow IV, SC injection and a pediatric warning. Physical solution is corroborated by the reference formulation; the label does not literally name the physical form. Never use for clinical equivalence. An independent pharmacopoeial monograph corroborates the solution dosage-form definition; compliance of this specific Iranian product with that edition is not asserted.",
    "corroboratingUrl": "https://www.medicines.org.uk/emc/product/13180/smpc",
    "pharmacopoeiaUrl": "https://www.gov.br/anvisa/pt-br/assuntos/farmacopeia/farmacopeia-brasileira/insumos-farmaceuticos-e-especialidades_ingles.pdf/%40%40download/file/Insumos%20Farmac%C3%AAuticos%20e%20Especialidades_Ingl%C3%AAs.pdf#page=290",
    "registryCheck": {"url":"https://pillix.ir/medicine/med-t381","checked":"2026-12-28","details":"Exir 20 mg/1 mL, 10 ampoules. Registry says injection without physical form."},
    "reviewGap": {
      "kind": "physical-form",
      "cartonObservation": {"routes":["IM","slow IV","SC"],"complete":true,"warning":"Do not use in children"},
      "documentedFacts": "Rechecked carton on 2026-12-27. Label observation documents IM, slow IV and SC; physical solution is reference-based, not literal on observed label.",
      "requiredProof": "Exir 20 mg/mL Iranian product-specific label/leaflet explicitly identifying solution for injection."
    }
  },
{
    "id": "library-darooyab-1228028816",
    "brand": "Hyoscine N Butyl Bromide Osve",
    "ingredient": "Hyoscine N-Butyl Bromide",
    "strength": "20 mg/1 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228028816/HYOSCINE-N-BUTYL-BROMIDE-OSVE-20MG-1ML-AMP",
    "form": "solution for injection (route unspecified)",
    "evidenceUrl": "https://www.darooyab.ir/Content/BrandMultimedia/image/3335e9dc-8692-4248-87b9-8838bd591fae_hyosin.jpg",
    "evidenceBasis": "label-plus-reference",
    "evidenceNote": "Exact package states 20 mg in 1 mL and IM, slow IV, SC injection. Physical solution is corroborated by the reference formulation; the label does not literally name the physical form. Never use for clinical equivalence. An independent pharmacopoeial monograph corroborates the solution dosage-form definition; compliance of this specific Iranian product with that edition is not asserted.",
    "corroboratingUrl": "https://www.medicines.org.uk/emc/product/13180/smpc",
    "pharmacopoeiaUrl": "https://www.gov.br/anvisa/pt-br/assuntos/farmacopeia/farmacopeia-brasileira/insumos-farmaceuticos-e-especialidades_ingles.pdf/%40%40download/file/Insumos%20Farmac%C3%AAuticos%20e%20Especialidades_Ingl%C3%AAs.pdf#page=290",
    "registryCheck": {"url":"https://pillix.ir/medicine/med-ohi8","checked":"2026-12-28","details":"Osveh licence holder, 20 mg/1 mL. Registry says injection without physical form."},
    "reviewGap": {
      "kind": "physical-form",
      "cartonObservation": {"routes":["IM","slow IV","SC"],"complete":true},
      "documentedFacts": "Rechecked carton on 2026-12-27. Label observation documents IM, slow IV and SC; physical solution is reference-based, not literal on observed label.",
      "requiredProof": "Osveh 20 mg/1 mL Iranian product-specific label/leaflet explicitly identifying solution for injection."
    }
  },
{
  "id": "library-darooyab-7689396626313177",
  "brand": "Naloxone Caspian",
  "ingredient": "Naloxone",
  "strength": "0.4 mg/1 mL",
  "observedForm": "آمپول",
  "observedSourceUrl": "https://www.darooyab.ir/B-7689396626313177/NALOXONE-CASPIAN-0-4-mg-1mL-AMP",
  "form": "intravenous or intramuscular or subcutaneous solution",
  "evidenceUrl": "https://www.darooyab.ir/Content/BrandMultimedia/image/c5b2c269-ab51-4bee-8e90-542dd0aff776_naloxone%204_64_11zon.webp",
  "evidenceBasis": "package-label",
  "evidenceNote": "Exact label identifies naloxone hydrochloride 0.4 mg in 1 mL, a colorless solution, IM/IV/SC and hospital use only."
},
{
    "id": "library-darooyab-1228070563",
    "brand": "Dexamethasone Osveh",
    "ingredient": "Dexamethasone",
    "strength": "8 mg/2 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-1228070563/DEXAMETHASONE-OSVEH-8MG-2ML-AMP",
    "form": "solution for injection (route unspecified)",
    "evidenceUrl": "https://www.darooyab.ir/Content/BrandMultimedia/image/5d29c15a-bb1f-44fe-bdb7-48aaa3b83ae6_degza.jpg",
    "evidenceBasis": "label-plus-reference",
    "evidenceNote": "Vidal Iran physical form checked 2026-12-28 against the 8 mg/2 mL carton. The UK reference and USP cannot establish Iranian routes. Keep clinical matching disabled.",
    "productFormUrl": "https://accessmedicina.mhmedical.com/data/accessmedicina/vidal/FT_H02AB02.html",
    "corroboratingUrl": "https://www.medicines.org.uk/emc/product/9378/smpc",
    "pharmacopoeiaUrl": "https://doi.usp.org/USPNF/USPNF_M23490_04_01.html",
    "reviewGap": {
      "kind": "route",
      "cartonObservation": {"routes":["IM","slow IV"],"complete":false},
      "documentedFacts": "Vidal Iran lists DEXAMETHASONE OSVAH solution for injection 8 mg/2 mL. The carton establishes phosphate strength and a subset of routes (IM and slow IV).",
      "requiredProof": "Legible Osveh 8 mg/2 mL carton or approved insert confirming the full route list and restrictions."
    }
  },
{
  "id": "library-darooyab-1228039942",
  "brand": "Progesterone Iranhormone",
  "ingredient": "Progesterone",
  "strength": "50 mg/1 mL",
  "observedForm": "آمپول",
  "observedSourceUrl": "https://www.darooyab.ir/B-1228039942/PROGESTERONE-IRANHORMONE-50MG-1ML-AMP",
  "form": "intramuscular solution",
  "evidenceUrl": "https://www.darooyab.ir/Content/BrandMultimedia/image/8b8b509f-cf11-4d32-b8e4-194f3fcdf5cc_rogestrone50.webp",
  "evidenceBasis": "package-label",
  "evidenceNote": "Exact Femogex-IH box identifies injectable solution 50 mg per 1 mL for deep IM only. Prefer exact packaging over conflicting Vidal emulsion listing. Do not generalize to other strengths/products."
},
{
    "id": "library-darooyab-6558450525380265",
    "brand": "Ondanil",
    "ingredient": "Ondansetron",
    "strength": "4 mg/2 mL",
    "observedForm": "آمپول",
    "observedSourceUrl": "https://www.darooyab.ir/B-6558450525380265/ONDANIL-4-mg-2-mL-Amp",
    "form": "solution for injection (route unspecified)",
    "evidenceUrl": "https://www.darooha.com/brands/ondanil",
    "evidenceBasis": "registry-plus-pharmacopoeia",
    "evidenceNote": "Exact Iranian brand, manufacturer Aburaihan, injectable presentation and ondansetron hydrochloride 2 mg/mL are documented; a related same-manufacturer record independently lists 4 mg/2 mL parenteral injection but is not proven to be the same registered pack. USP defines Ondansetron Injection as a sterile solution. Physical form is pharmacopoeia-supported inference only; no exact package or leaflet, USP compliance, authorized route, or clinical equivalence is asserted.",
    "pharmacopoeiaUrl": "https://doi.usp.org/USPNF/USPNF_M58652_07_01.html",
    "relatedRegistryUrl": "https://pillix.ir/medicine/med-b8r7",
    "reviewGap": {
      "kind": "route-and-physical-form",
      "documentedFacts": "Exact Ondanil injection registry and a related same-manufacturer 4 mg/2 mL reference; USP definition alone does not establish product-specific authorization.",
      "requiredProof": "Aburaihan Ondanil 4 mg/2 mL exact carton or approved leaflet explicitly stating solution and routes."
    }
  }
];
export const MONOGRAPH_FORM_EVIDENCE: readonly MonographFormEvidence[] = [
  {
    "id": "db-azithromycin-500",
    "genericName": "Azithromycin",
    "strength": "500 mg",
    "observedForm": "قرص روکش‌دار (بسته ۶ عددی)",
    "form": "coated tablet",
    "evidencePath": "src/data/sampleCases.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-coamoxiclav-625",
    "genericName": "Amoxicillin / Clavulanate",
    "strength": "625 mg",
    "observedForm": "قرص روکش‌دار (۵۰۰/۱۲۵)",
    "form": "coated tablet",
    "evidencePath": "src/data/localDrugFormulary.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-diltiazem-60",
    "genericName": "Diltiazem",
    "strength": "60 mg",
    "observedForm": "قرص ساده / آهسته‌رهش",
    "form": "tablet",
    "evidencePath": "src/data/formulary/cardioDrugs.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-cotrimoxazole-480",
    "genericName": "Sulfamethoxazole / Trimethoprim (TMP-SMX)",
    "strength": "400/80 mg",
    "observedForm": "قرص بزرگسالان",
    "form": "tablet",
    "evidencePath": "src/data/formulary/antiInfectiveDrugs.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-cefazolin-1g",
    "genericName": "Cefazolin",
    "strength": "1 g",
    "observedForm": "ویال پودر تزریقی (IV/IM)",
    "form": "intravenous or intramuscular powder for injection",
    "evidencePath": "src/data/formulary/antiInfectiveDrugs.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-ceftriaxone-1g",
    "genericName": "Ceftriaxone",
    "strength": "1 g",
    "observedForm": "ویال پودر تزریقی (IV/IM)",
    "form": "intravenous or intramuscular powder for injection",
    "evidencePath": "src/data/formulary/antiInfectiveDrugs.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-dexamethasone-05",
    "genericName": "Dexamethasone",
    "strength": "0.5 mg",
    "observedForm": "قرص / آمپول تزریقی",
    "form": "tablet",
    "evidencePath": "src/data/formulary/endocrineGiDrugs.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-alendronate-70",
    "genericName": "Alendronate Sodium",
    "strength": "70 mg",
    "observedForm": "قرص (هفته‌ای یک‌بار)",
    "form": "tablet",
    "evidencePath": "src/data/formulary/endocrineGiDrugs.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-mebeverine-135",
    "genericName": "Mebeverine",
    "strength": "135 mg",
    "observedForm": "قرص روکش‌دار / کپسول آهسته‌رهش",
    "form": "coated tablet",
    "evidencePath": "src/data/formulary/endocrineGiDrugs.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-indomethacin-25",
    "genericName": "Indomethacin",
    "strength": "25 mg",
    "observedForm": "کپسول / شیاف",
    "form": "capsule",
    "evidencePath": "src/data/formulary/painNeuroDrugs.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-piroxicam-10",
    "genericName": "Piroxicam",
    "strength": "10 mg",
    "observedForm": "کپسول / ژل موضعی",
    "form": "capsule",
    "evidencePath": "src/data/formulary/painNeuroDrugs.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-ketorolac-10",
    "genericName": "Ketorolac",
    "strength": "10 mg",
    "observedForm": "قرص / آمپول تزریقی",
    "form": "tablet",
    "evidencePath": "src/data/formulary/painNeuroDrugs.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-seretide-250",
    "genericName": "Fluticasone / Salmeterol",
    "strength": "250/25 mcg",
    "observedForm": "اسپری استنشاقی (MDI / دیسکوس)",
    "form": "metered dose inhaler",
    "evidencePath": "src/data/formulary/respUroDermDrugs.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-fluticasone-nasal",
    "genericName": "Fluticasone Propionate Nasal Spray",
    "strength": "50 mcg/spray",
    "observedForm": "اسپری استنشاقی بینی",
    "form": "nasal spray",
    "evidencePath": "src/data/formulary/respUroDermDrugs.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-udca-300",
    "genericName": "Ursodeoxycholic Acid (UDCA)",
    "strength": "300 mg",
    "observedForm": "کپسول / قرص",
    "form": "capsule",
    "evidencePath": "src/data/formulary/essentialExpansionA.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-methotrexate-2.5",
    "genericName": "Methotrexate",
    "strength": "2.5 mg",
    "observedForm": "قرص (مصرف هفتگی!)",
    "form": "tablet",
    "evidencePath": "src/data/formulary/essentialExpansionB.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-zinc-sulfate-220",
    "genericName": "Zinc Sulfate",
    "strength": "220 mg (50 mg elemental)",
    "observedForm": "کپسول / شربت",
    "form": "capsule",
    "evidencePath": "src/data/formulary/essentialExpansionB.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-coc-ld",
    "genericName": "Ethinylestradiol / Levonorgestrel",
    "strength": "30 mcg / 150 mcg",
    "observedForm": "قرص روکش‌دار (بسته ۲۱ عددی)",
    "form": "coated tablet",
    "evidencePath": "src/data/formulary/essentialExpansionC.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-methylprednisolone-4",
    "genericName": "Methylprednisolone",
    "strength": "4 mg",
    "observedForm": "قرص / آمپول تزریقی",
    "form": "tablet",
    "evidencePath": "src/data/formulary/essentialExpansionC.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-chlorpheniramine-4",
    "genericName": "Chlorpheniramine",
    "strength": "4 mg",
    "observedForm": "قرص / شربت",
    "form": "tablet",
    "evidencePath": "src/data/formulary/essentialExpansionC.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-heparin-5000",
    "genericName": "Heparin Sodium (Unfractionated)",
    "strength": "5000 units/mL",
    "observedForm": "محلول تزریقی (وریدی / زیرجلدی)",
    "form": "intravenous or subcutaneous solution",
    "evidencePath": "src/data/formulary/essentialExpansionD.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-cyclosporine-100",
    "genericName": "Cyclosporine",
    "strength": "100 mg",
    "observedForm": "کپسول نرم ژلاتینی / محلول خوراکی",
    "form": "softgel capsule",
    "evidencePath": "src/data/formulary/essentialExpansionD.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-methylphenidate-10",
    "genericName": "Methylphenidate",
    "strength": "10 mg",
    "observedForm": "قرص خوراکی (داروی تحت کنترل)",
    "form": "tablet",
    "evidencePath": "src/data/formulary/essentialExpansionD.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-desmopressin-01",
    "genericName": "Desmopressin",
    "strength": "0.1 mg",
    "observedForm": "قرص / قرص زیرزبانی / اسپری بینی",
    "form": "tablet",
    "evidencePath": "src/data/formulary/iranMarketExpansionA.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-bromhexine-8",
    "genericName": "Bromhexine",
    "strength": "8 mg",
    "observedForm": "قرص / شربت",
    "form": "tablet",
    "evidencePath": "src/data/formulary/iranMarketExpansionA.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-rivastigmine-15",
    "genericName": "Rivastigmine",
    "strength": "1.5 mg",
    "observedForm": "کپسول / برچسب پوستی",
    "form": "capsule",
    "evidencePath": "src/data/formulary/iranMarketExpansionB.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-dicyclomine-10",
    "genericName": "Dicyclomine",
    "strength": "10 mg",
    "observedForm": "قرص / شربت / آمپول",
    "form": "tablet",
    "evidencePath": "src/data/formulary/iranMarketExpansionB.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-cloxacillin-500",
    "genericName": "Cloxacillin",
    "strength": "500 mg",
    "observedForm": "کپسول / پودر سوسپانسیون / ویال تزریقی",
    "form": "capsule",
    "evidencePath": "src/data/formulary/iranMarketExpansionB.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-permethrin-5",
    "genericName": "Permethrin",
    "strength": "5%",
    "observedForm": "کرم موضعی (گال) / شامپو یا لوسیون (شپش سر)",
    "form": "topical cream",
    "evidencePath": "src/data/formulary/iranMarketExpansionB.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-mycophenolate-500",
    "genericName": "Mycophenolate Mofetil",
    "strength": "500 mg",
    "observedForm": "قرص روکش‌دار / کپسول",
    "form": "coated tablet",
    "evidencePath": "src/data/formulary/iranMarketExpansionC.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-hydroxyzine-25",
    "genericName": "Hydroxyzine",
    "strength": "25 mg",
    "observedForm": "قرص روکش‌دار / شربت",
    "form": "coated tablet",
    "evidencePath": "src/data/formulary/iranMarketExpansionC.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-mometasone-nasal",
    "genericName": "Mometasone Furoate",
    "strength": "50 mcg/actuation",
    "observedForm": "اسپری بینی / کرم و پماد موضعی",
    "form": "nasal spray",
    "evidencePath": "src/data/formulary/iranMarketExpansionC.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-chlorhexidine-012",
    "genericName": "Chlorhexidine Gluconate",
    "strength": "0.12% / 0.2%",
    "observedForm": "محلول / دهان‌شویه موضعی",
    "form": "mouthwash",
    "evidencePath": "src/data/formulary/iranMarketExpansionC.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-povidone-iodine-10",
    "genericName": "Povidone-Iodine",
    "strength": "10%",
    "observedForm": "محلول موضعی / اسکراب پوستی",
    "form": "topical solution",
    "evidencePath": "src/data/formulary/iranMarketExpansionD.ts",
    "reviewBasis": "Original dosageForm plus strength-specific usage.dosageFormsAndVariations in pinned source; preserves original monograph and alternative presentations."
  },
  {
    "id": "db-insulin-glargine-100",
    "genericName": "Insulin Glargine",
    "strength": "100 U/mL",
    "observedForm": "قلم تزریقی زیرجلدی (انسولین پایه طولانی‌اثر)",
    "form": "subcutaneous solution in prefilled pen",
    "evidencePath": "src/data/formulary/endocrineGiDrugs.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=0ad21db3-2b1c-4ed9-a687-bdd6a74d0aae"
  },
  {
    "id": "db-insulin-aspart-100",
    "genericName": "Insulin Aspart",
    "strength": "100 U/mL",
    "observedForm": "قلم تزریقی زیرجلدی (سریع‌الاثر وعده غذا)",
    "form": "subcutaneous solution in prefilled pen",
    "evidencePath": "src/data/formulary/endocrineGiDrugs.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://www.dailymed.nlm.nih.gov/dailymed/getFile.cfm?setid=13891e5a-e57a-46e8-911c-2f680352b52b&type=pdf"
  },
  {
    "id": "db-enoxaparin-40",
    "genericName": "Enoxaparin",
    "strength": "40 mg / 0.4 mL",
    "observedForm": "سرنگ آماده تزریق زیرجلدی",
    "form": "subcutaneous solution in prefilled syringe",
    "evidencePath": "src/data/formulary/essentialExpansionA.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=45a66675-b159-42b8-9f18-ff80f28e1503"
  },
  {
    "id": "db-vancomycin-1000",
    "genericName": "Vancomycin",
    "strength": "1 g (1000 mg)",
    "observedForm": "ویال تزریقی وریدی (یا کپسول خوراکی برای کولیت)",
    "form": "intravenous powder for solution",
    "evidencePath": "src/data/formulary/essentialExpansionA.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=3e041ec6-811b-4f26-9303-959cb09d5f57&type=display"
  },
  {
    "id": "db-meropenem-1000",
    "genericName": "Meropenem",
    "strength": "1 g",
    "observedForm": "ویال تزریقی وریدی",
    "form": "intravenous powder for solution",
    "evidencePath": "src/data/formulary/essentialExpansionA.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://www.dailymed.nlm.nih.gov/dailymed/getFile.cfm?setid=e8848f4a-bca9-4978-b0a1-38483fd4d639&type=pdf"
  },
  {
    "id": "db-gentamicin-80",
    "genericName": "Gentamicin",
    "strength": "80 mg / 2 mL",
    "observedForm": "آمپول تزریقی",
    "form": "intravenous or intramuscular solution",
    "evidencePath": "src/data/formulary/essentialExpansionA.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=977180b3-a222-4282-d485-4a3217674305"
  },
  {
    "id": "db-piperacillin-tazobactam-4.5",
    "genericName": "Piperacillin / Tazobactam",
    "strength": "4.5 g",
    "observedForm": "ویال تزریقی وریدی",
    "form": "intravenous powder for solution",
    "evidencePath": "src/data/formulary/essentialExpansionC.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=24d9b4f1-109c-4db4-8a99-03afff045b47"
  },
  {
    "id": "db-amikacin-500",
    "genericName": "Amikacin",
    "strength": "500 mg / 2 mL",
    "observedForm": "آمپول تزریقی",
    "form": "intravenous or intramuscular solution",
    "evidencePath": "src/data/formulary/essentialExpansionC.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=840ba25a-d60c-4f0d-a084-71b0c68237df"
  },
  {
    "id": "db-liraglutide-6",
    "genericName": "Liraglutide",
    "strength": "6 mg/mL",
    "observedForm": "قلم تزریقی زیرجلدی از پیش پرشده",
    "form": "subcutaneous solution in prefilled pen",
    "evidencePath": "src/data/formulary/essentialExpansionD.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=8fe557ae-4ff0-47a2-8ec3-37bb0fbdcc64&type=display"
  },
  {
    "id": "db-linezolid-600",
    "genericName": "Linezolid",
    "strength": "600 mg",
    "observedForm": "قرص خوراکی / محلول تزریقی",
    "form": "tablet",
    "evidencePath": "src/data/formulary/essentialExpansionD.ts",
    "reviewBasis": "Original dosageForm and strength-specific usage.dosageFormsAndVariations; no additional clinical verification."
  },
  {
    "id": "db-naloxone-04",
    "genericName": "Naloxone",
    "strength": "0.4 mg/mL",
    "observedForm": "آمپول تزریقی",
    "form": "intravenous or intramuscular or subcutaneous solution",
    "evidencePath": "src/data/formulary/iranMarketExpansionC.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=21d20dff-6efe-481e-a5a0-9c80ded73ca9"
  },
  {
    "id": "db-deferasirox-500",
    "genericName": "Deferasirox",
    "strength": "500 mg",
    "observedForm": "قرص حل‌شونده / روکش‌دار",
    "form": "tablet for oral suspension",
    "evidencePath": "src/data/formulary/iranMarketExpansionC.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=e9054806-2721-4736-9aef-81ffb8db75d1"
  },
  {
    "id": "db-glatiramer-40",
    "genericName": "Glatiramer Acetate",
    "strength": "40 mg/mL",
    "observedForm": "سرنگ پیش‌پر شده تزریقی زیرجلدی",
    "form": "subcutaneous solution in prefilled syringe",
    "evidencePath": "src/data/formulary/iranMarketExpansionC.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5b6e7299-225b-e74d-e063-6394a90aeabb"
  },
  {
    "id": "db-follitropin-alfa-75",
    "genericName": "Follitropin Alfa",
    "strength": "75 IU",
    "observedForm": "قلم / ویال تزریقی زیرجلدی",
    "form": "subcutaneous powder for solution",
    "evidencePath": "src/data/formulary/iranMarketExpansionC.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://www.medicines.org.uk/emc/product/2218/smpc"
  },
  {
    "id": "db-rocuronium-10",
    "genericName": "Rocuronium Bromide",
    "strength": "10 mg/mL",
    "observedForm": "ویال تزریقی وریدی",
    "form": "intravenous solution",
    "evidencePath": "src/data/formulary/iranMarketExpansionD.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=cccd40ca-5f08-4acb-8548-3cad558388bb&type=display"
  },
  {
    "id": "db-buserelin-05",
    "genericName": "Buserelin Acetate",
    "strength": "1 mg/mL",
    "observedForm": "ویال تزریقی زیرجلدی / اسپری بینی",
    "form": "subcutaneous solution",
    "evidencePath": "src/data/formulary/iranMarketExpansionD.ts",
    "reviewBasis": "Strength-specific original monograph and reference formulation label; does not authorize treatment or other routes.",
    "evidenceUrl": "https://www.medicines.org.uk/emc/product/14105/smpc"
  },
  {
    "id": "db-dextromethorphan-15",
    "genericName": "Dextromethorphan",
    "strength": "15 mg/5mL",
    "observedForm": "شربت / قرص مکیدنی",
    "form": "oral syrup",
    "evidencePath": "src/data/formulary/respUroDermDrugs.ts",
    "reviewBasis": "Original monograph and strength-specific reference presentation. No clinical dosing or authorization assertion.",
    "evidenceUrl": "https://www.vademecum.es/iran/medicamento/87004622/dextromethorphan-kharazmi-syrup-15-mg-5-ml"
  },
  {
    "id": "db-erythropoietin-4000",
    "genericName": "Epoetin alfa (Erythropoietin)",
    "strength": "4000 IU",
    "observedForm": "سرنگ ازپیش‌پر‌شده تزریقی",
    "form": "intravenous or subcutaneous solution in prefilled syringe",
    "evidencePath": "src/data/formulary/iranMarketExpansionA.ts",
    "reviewBasis": "Original monograph and strength-specific reference presentation. No clinical dosing or authorization assertion.",
    "evidenceUrl": "https://www.medicines.org.uk/emc/product/3443/smpc"
  },
  {
    "id": "db-metoprolol-50",
    "genericName": "Metoprolol",
    "strength": "50 mg",
    "observedForm": "قرص تارتارات / سوکسینات آهسته‌رهش",
    "form": "coated tablet",
    "evidencePath": "src/data/localDrugFormulary.ts",
    "reviewBasis": "Reference presentation at stated strength only; not a clinical match because route, salt or other presentations need separate clinical verification.",
    "evidenceUrl": "https://www.medicines.org.uk/emc/product/5200/pil",
    "strictReference": false
  },
  {
    "id": "db-erythromycin-400",
    "genericName": "Erythromycin",
    "strength": "400 mg",
    "observedForm": "قرص روکش‌دار (اتیل‌سوکسینات)",
    "form": "coated tablet",
    "evidencePath": "src/data/formulary/antiInfectiveDrugs.ts",
    "reviewBasis": "Reference presentation at stated strength only; not a clinical match because route, salt or other presentations need separate clinical verification.",
    "evidenceUrl": "https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=91479d92-3bf3-4eb3-81bd-8ce4956d4347",
    "strictReference": false
  },
  {
    "id": "db-haloperidol-5",
    "genericName": "Haloperidol",
    "strength": "5 mg",
    "observedForm": "قرص / آمپول",
    "form": "tablet",
    "evidencePath": "src/data/formulary/essentialExpansionC.ts",
    "reviewBasis": "Reference presentation at stated strength only; not a clinical match because route, salt or other presentations need separate clinical verification.",
    "evidenceUrl": "https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=b1ad2abd-a9d6-44e3-957b-36a73260f4f5&type=display",
    "strictReference": false
  },
  {
    "id": "db-interferon-beta-1a-30",
    "genericName": "Interferon beta-1a",
    "strength": "30 mcg",
    "observedForm": "سرنگ ازپیش‌پر‌شده / ویال تزریقی",
    "form": "intramuscular solution in prefilled syringe",
    "evidencePath": "src/data/formulary/iranMarketExpansionA.ts",
    "reviewBasis": "Reference presentation at stated strength only; not a clinical match because route, salt or other presentations need separate clinical verification.",
    "evidenceUrl": "https://www.ema.europa.eu/en/documents/product-information/avonex-epar-product-information_en.pdf",
    "strictReference": false
  },
  {
    "id": "db-neostigmine-05",
    "genericName": "Neostigmine",
    "strength": "0.5 mg/mL",
    "observedForm": "آمپول تزریقی",
    "form": "intravenous or intramuscular or subcutaneous solution",
    "evidencePath": "src/data/formulary/iranMarketExpansionD.ts",
    "reviewBasis": "Reference presentation at stated strength only; not a clinical match because route, salt or other presentations need separate clinical verification.",
    "evidenceUrl": "https://www.polifarma.com.tr/media/1968/plantigmin_pil_rev02.pdf",
    "strictReference": false
  },
  {
    "id": "db-magnesium-oxide-400",
    "genericName": "Magnesium Oxide / Citrate",
    "strength": "400 mg",
    "observedForm": "قرص / ساشه",
    "form": "tablet",
    "evidencePath": "src/data/formulary/essentialExpansionB.ts",
    "evidenceUrl": "https://pillix.ir/medicine/med-mvtv",
    "reviewBasis": "Magnesium oxide 400 mg tablet confirmed; citrate and elemental magnesium sachets are not equivalent and remain outside strict reference matching.",
    "strictReference": false
  }
];
const packageIndex = new Map(PACKAGE_FORM_EVIDENCE.map(e=>[e.id,e]));
const monoIndex = new Map(MONOGRAPH_FORM_EVIDENCE.map(e=>[e.id,e]));
function exact(form:string):boolean {return classifyDosageForm(form).kind==='exact';}
/** A provisional package physical form must remain structurally unable to match a clinical route. */
export function isProvisionalPackageFormEvidence(e:PackageFormEvidence):boolean {
  return e.evidenceBasis==='label-plus-reference' || e.evidenceBasis==='registry-plus-pharmacopoeia' || e.evidenceBasis==='recorded-observation' || e.evidenceBasis==='label-directory-conflict';
}
export function isPackageFormEvidenceConsistent(e:PackageFormEvidence):boolean {
  if(!exact(e.form)) return false;
  if(!isProvisionalPackageFormEvidence(e)) {
    if(isNonMatchingDosageForm(e.form) || e.reviewGap) return false;
    return e.evidenceBasis!=='catalog-label-plus-product-reference' || (!!e.corroboratingUrl && !!e.evidenceNote?.trim());
  }
  if(!isNonMatchingDosageForm(e.form) || !e.evidenceNote?.trim() || !e.reviewGap?.requiredProof.trim() || !e.reviewGap?.documentedFacts.trim()) return false;
  if(e.evidenceBasis==='label-directory-conflict') return e.form.endsWith('(presentation unspecified)') && !!e.corroboratingUrl;
  if(e.evidenceBasis==='registry-plus-pharmacopoeia') return !!e.pharmacopoeiaUrl && !!e.relatedRegistryUrl;
  if(e.evidenceBasis==='label-plus-reference') return !!e.corroboratingUrl && !!e.pharmacopoeiaUrl && (e.reviewGap.kind!=='route' || !!e.productFormUrl?.trim());
  return true;
}
export function packageFormEvidence(row:ObservedCatalogAddition):PackageFormEvidence|undefined {
  const e=packageIndex.get(row.id);
  return e && (e.observedGtin===undefined || row.gtinOnLabel===e.observedGtin) && row.productType==='دارو' && row.brand===e.brand && row.ingredient===e.ingredient &&
    (row.strength??null)===e.strength && row.form===e.observedForm &&
    (row.sourceUrl??null)===e.observedSourceUrl && isPackageFormEvidenceConsistent(e) ? e : undefined;
}
export function monographFormEvidence(row:FormularyDrugRecord):MonographFormEvidence|undefined {
  const e=monoIndex.get(row.id);
  return e && row.genericName===e.genericName && row.strength===e.strength &&
    row.dosageForm===e.observedForm && exact(e.form) ? e : undefined;
}
export function effectivePackageForm(row:ObservedCatalogAddition):string {return packageFormEvidence(row)?.form??row.form;}
export function effectiveMonographForm(row:FormularyDrugRecord):string {return monographFormEvidence(row)?.form??row.dosageForm;}

export const ARCHIVED_LIDOCAINE_EVIDENCE: PackageFormEvidence = {
    "id": "library-photo-lidocaine-spray-10",
    "brand": "Lidocaine",
    "ingredient": "Lidocaine",
    "strength": "10%",
    "observedForm": "محلول برای اسپری",
    "observedSourceUrl": null,
    "form": "spray solution (route unspecified)",
    "evidenceUrl": "https://github.com/mhmpharmacy-tech/Pharmaai/blob/ee4cd7123dee018758c09c1576c12199582d3544/src/data/observedCatalogAdditions.ts",
    "evidenceBasis": "recorded-observation",
    "evidenceNote": "Existing photo-derived catalog observation names the physical form as solution for spray; original photo and route are not independently reverified. Do not infer manufacturer, cutaneous/oromucosal route or matching.",
    "reviewGap": {
      "kind": "identity-and-route",
      "documentedFacts": "Anonymous observation describes 10% spray solution, no linked package or brand.",
      "requiredProof": "Original legible photograph or uniquely linked registration identifying manufacturer, exact vehicle and intended route."
    }
  };
