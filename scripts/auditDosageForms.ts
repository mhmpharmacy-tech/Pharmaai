import { OBSERVED_CATALOG_ADDITIONS } from '../src/data/observedCatalogAdditions';
import { LOCAL_DRUG_FORMULARY } from '../src/data/localDrugFormulary';
import { auditDosageForms, classifyDosageForm } from '../src/utils/strictDosageForm';
import {PACKAGE_FORM_EVIDENCE, MONOGRAPH_FORM_EVIDENCE, packageFormEvidence, monographFormEvidence, effectivePackageForm, effectiveMonographForm} from '../src/utils/dosageFormEvidence';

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
const pendingMonographs = LOCAL_DRUG_FORMULARY.flatMap(d => {
  const classification = classifyDosageForm(effectiveMonographForm(d));
  return classification.kind === 'exact' ? [] : [{
    id:d.id, name:d.genericName, strength:d.strength,
    form:d.dosageForm, classification
  }];
});
console.log(JSON.stringify({packages,monographs,
  evidenceApplied:{packages:appliedPackageEvidence.length,monographs:appliedMonographEvidence.length},
  pendingPackages,pendingMonographs},null,2));
// Never silently count stale evidence or new labels as reviewed.
if(packages.unclassified || monographs.unclassified ||
  appliedPackageEvidence.length!==PACKAGE_FORM_EVIDENCE.length ||
  appliedMonographEvidence.length!==MONOGRAPH_FORM_EVIDENCE.length) process.exitCode=1;
