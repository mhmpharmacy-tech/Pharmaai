import { OBSERVED_CATALOG_ADDITIONS } from '../src/data/observedCatalogAdditions';
import { LOCAL_DRUG_FORMULARY } from '../src/data/localDrugFormulary';
import { auditDosageForms } from '../src/utils/strictDosageForm';
console.log(JSON.stringify({packages:auditDosageForms(OBSERVED_CATALOG_ADDITIONS.filter(p=>p.productType==='دارو').map(p=>p.form)),monographs:auditDosageForms(LOCAL_DRUG_FORMULARY.map(d=>d.dosageForm))},null,2));
