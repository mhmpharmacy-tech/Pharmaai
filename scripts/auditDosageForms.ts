import { OBSERVED_CATALOG_ADDITIONS } from '../src/data/observedCatalogAdditions';
import { LOCAL_DRUG_FORMULARY } from '../src/data/localDrugFormulary';
import { auditDosageForms, classifyDosageForm } from '../src/utils/strictDosageForm';
import {PACKAGE_FORM_EVIDENCE, MONOGRAPH_FORM_EVIDENCE, packageFormEvidence, monographFormEvidence, effectivePackageForm, effectiveMonographForm} from '../src/utils/dosageFormEvidence';

import {MONOGRAPH_VARIANT_EVIDENCE, monographVariantEvidence} from '../src/utils/monographVariantEvidence';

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
  {id:'library-darooyab-4272371491210784',kind:'package',reason:'Listed 30 mg/0.6 mL is not established by manufacturer brochure; brochure associates 0.6 mL with 15 mg. Confirm actual pack and concentration before resolving.',
    evidenceUrl:'https://orchidlife.org/wp-content/uploads/2025/05/Trexoma-Digital-Brochure-for-site-25.12.03_compressed.pdf'},
  {id:'db-peg-3350',kind:'monograph',reason:'Pidrolax 10 g reference is PEG 4000, while the monograph names PEG 3350. Separate molecular-weight variants and review clinical content.',
    evidenceUrl:'https://pillix.ir/medicine/med-xdkb'},
  {id:'db-alum-mg-s',kind:'monograph',reason:'Iranian MGS suspension reference lists 225/200/25 mg per 5 mL; the 200/200/25 mg label in the local reference is a chewable tablet. Verify the specific suspension before canonicalizing.',
    evidenceUrls:['https://www.darooha.com/brands/aluminium-mgs','https://pillix.ir/medicine/med-l2o7']}
] as const;
const pendingIds=new Set([...pendingPackages,...pendingMonographs].map(p=>p.id));
console.log(JSON.stringify({packages,monographs,
  sourceConflicts,
  evidenceApplied:{packages:appliedPackageEvidence.length,monographs:appliedMonographEvidence.length},
  monographVariants:{reviewedRecords:variants.length, strictReferenceRecords:variants.filter(v=>v.strictReference).length, browseOnlyRecords:variants.filter(v=>!v.strictReference).length, exactVariantCount:variants.reduce((n,v)=>n+v.forms.length,0), resolvedRecords:monographs.known+variants.length, pendingRecords:pendingMonographs.length, records:variants},
  pendingPackages,pendingMonographs},null,2));
// Never silently count stale evidence or new labels as reviewed.
if(packages.unclassified || monographs.unclassified ||
  appliedPackageEvidence.length!==PACKAGE_FORM_EVIDENCE.length ||
  appliedMonographEvidence.length!==MONOGRAPH_FORM_EVIDENCE.length ||
  variants.length!==MONOGRAPH_VARIANT_EVIDENCE.length ||
  sourceConflicts.some(c=>!pendingIds.has(c.id))) process.exitCode=1;
