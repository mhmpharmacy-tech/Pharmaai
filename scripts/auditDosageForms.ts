import { OBSERVED_CATALOG_ADDITIONS } from '../src/data/observedCatalogAdditions';
import { LOCAL_DRUG_FORMULARY } from '../src/data/localDrugFormulary';
import { auditDosageForms, classifyDosageForm } from '../src/utils/strictDosageForm';

const packageRows = OBSERVED_CATALOG_ADDITIONS.filter(p=>p.productType==='دارو');
const packages = auditDosageForms(packageRows.map(p=>p.form));
const monographs = auditDosageForms(LOCAL_DRUG_FORMULARY.map(d=>d.dosageForm));
const pendingPackages = packageRows.flatMap(p => {
  const classification = classifyDosageForm(p.form);
  return classification.kind === 'exact' ? [] : [{
    id:p.id, name:p.brand, ingredient:p.ingredient, strength:p.strength,
    form:p.form, sourceUrl:p.sourceUrl, classification
  }];
});
const pendingMonographs = LOCAL_DRUG_FORMULARY.flatMap(d => {
  const classification = classifyDosageForm(d.dosageForm);
  return classification.kind === 'exact' ? [] : [{
    id:d.id, name:d.genericName, strength:d.strength,
    form:d.dosageForm, classification
  }];
});
console.log(JSON.stringify({packages,monographs,pendingPackages,pendingMonographs},null,2));
// Prevent coverage regression. Classified does not mean clinically verified.
if(packages.unclassified || monographs.unclassified) process.exitCode=1;
