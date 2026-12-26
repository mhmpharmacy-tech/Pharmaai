import { OBSERVED_CATALOG_ADDITIONS } from '../src/data/observedCatalogAdditions';
import { LOCAL_DRUG_FORMULARY } from '../src/data/localDrugFormulary';
import { auditDosageForms, classifyDosageForm } from '../src/utils/strictDosageForm';
import {PACKAGE_FORM_EVIDENCE, MONOGRAPH_FORM_EVIDENCE, packageFormEvidence, monographFormEvidence, effectivePackageForm, effectiveMonographForm} from '../src/utils/dosageFormEvidence';

import {MONOGRAPH_VARIANT_EVIDENCE, monographVariantEvidence} from '../src/utils/monographVariantEvidence';

import {PACKAGE_PRESENTATION_REVIEW,MONOGRAPH_PRESENTATION_REVIEW} from '../src/utils/pendingPresentationReview';

const packageRows = OBSERVED_CATALOG_ADDITIONS.filter(p=>p.productType==='دارو');
const packages = auditDosageForms(packageRows.map(effectivePackageForm));
const monographs = auditDosageForms(LOCAL_DRUG_FORMULARY.map(effectiveMonographForm));
const appliedPackageEvidence = packageRows.flatMap(p=>{const e=packageFormEvidence(p);return e?[e]:[];});
const appliedMonographEvidence = LOCAL_DRUG_FORMULARY.flatMap(d=>{const e=monographFormEvidence(d);return e?[e]:[];});
const pendingPackages = packageRows.flatMap(p => {
  const classification = classifyDosageForm(effectivePackageForm(p));
  return classification.kind === 'exact' ? [] : [{
    id:p.id, name:p.brand, ingredient:p.ingredient, strength:p.strength,
    form:p.form, sourceUrl:p.sourceUrl, classification
  }];
});
const variants = LOCAL_DRUG_FORMULARY.flatMap(d=>{const e=monographVariantEvidence(d);return e?[e]:[];});
const pendingMonographs = LOCAL_DRUG_FORMULARY.flatMap(d => {
  const classification = classifyDosageForm(effectiveMonographForm(d));
  return classification.kind === 'exact' || monographVariantEvidence(d) ? [] : [{
    id:d.id, name:d.genericName, strength:d.strength,
    form:d.dosageForm, classification
  }];
});
// Explicit identity/strength conflicts must remain outside exact form claims until the source record is corrected.
const sourceConflicts = [
  {id:'db-peg-3350',kind:'monograph',reason:'Pidrolax 10 g reference is PEG 4000, while the monograph names PEG 3350. Separate molecular-weight variants and review clinical content.',
    evidenceUrl:'https://pillix.ir/medicine/med-xdkb'},
  {id:'db-alum-mg-s',kind:'monograph',reason:'Iranian MGS suspension reference lists 225/200/25 mg per 5 mL; the 200/200/25 mg label in the local reference is a chewable tablet. Verify the specific suspension before canonicalizing.',
    evidenceUrls:['https://www.darooha.com/brands/aluminium-mgs','https://pillix.ir/medicine/med-l2o7']}
] as const;
const resolvedSourceConflicts = [
  {id:'library-darooyab-4272371491210784',reason:'Manufacturer confirms 30 mg/0.6 mL at 50 mg/mL, distinct from 15 mg/0.6 mL at 25 mg/mL; prefilled subcutaneous syringe.',
    evidenceUrl:'https://nanoalvand.com/downloads/trexomaleaflet.pdf'}
] as const;
const packageReviews = PACKAGE_PRESENTATION_REVIEW.filter(e=>pendingPackages.some(p=>
  p.id===e.id && p.name===e.name && p.strength===e.strength && p.form===e.observedForm));
const monographReviews = MONOGRAPH_PRESENTATION_REVIEW.filter(e=>pendingMonographs.some(p=>
  p.id===e.id && p.name===e.name && p.strength===e.strength && p.form===e.observedForm));
const pendingIds=new Set([...pendingPackages,...pendingMonographs].map(p=>p.id));
console.log(JSON.stringify({packages,monographs,
  sourceConflicts,resolvedSourceConflicts,
  reviewedCoverage:{packages:packages.known+packageReviews.length,monographs:monographs.known+variants.length+monographReviews.length,referenceOnlyPackages:packageReviews.filter(e=>'referenceForm' in e).length,physicalOnlyPackages:packageReviews.filter(e=>'observedPhysicalForm' in e).length,unresolvedMonographReferences:monographReviews.length,packageReviews,monographReviews},
  evidenceApplied:{packages:appliedPackageEvidence.length,monographs:appliedMonographEvidence.length},
  monographVariants:{reviewedRecords:variants.length, strictReferenceRecords:variants.filter(v=>v.strictReference).length, mixedStrengthOrIngredientRecords:variants.filter(v=>v.presentations).length, singleFormBrowseOnlyRecords:appliedMonographEvidence.filter(e=>e.strictReference===false).length, browseOnlyRecords:variants.filter(v=>!v.strictReference).length, exactVariantCount:variants.reduce((n,v)=>n+v.forms.length,0), resolvedRecords:monographs.known+variants.length, pendingRecords:pendingMonographs.length, records:variants},
  pendingPackages,pendingMonographs},null,2));
// Never silently count stale evidence or new labels as reviewed.
if(packages.unclassified || monographs.unclassified ||
  appliedPackageEvidence.length!==PACKAGE_FORM_EVIDENCE.length ||
  appliedMonographEvidence.length!==MONOGRAPH_FORM_EVIDENCE.length ||
  variants.length!==MONOGRAPH_VARIANT_EVIDENCE.length ||
  packageReviews.length!==PACKAGE_PRESENTATION_REVIEW.length || monographReviews.length!==MONOGRAPH_PRESENTATION_REVIEW.length ||
  packageReviews.length!==pendingPackages.length || monographReviews.length!==pendingMonographs.length ||
  sourceConflicts.some(c=>!pendingIds.has(c.id)) || resolvedSourceConflicts.some(c=>pendingIds.has(c.id))) process.exitCode=1;
