import {ARCHIVED_PHOTO_OBSERVATIONS} from '../src/data/observedCatalogAdditions';
import {ARCHIVED_LIDOCAINE_EVIDENCE} from '../src/utils/dosageFormEvidence';
import {ARCHIVED_PERMETHRIN_REVIEW} from '../src/utils/pendingPresentationReview';
import { OBSERVED_CATALOG_ADDITIONS } from '../src/data/observedCatalogAdditions';
import { LOCAL_DRUG_FORMULARY } from '../src/data/localDrugFormulary';
import { auditDosageForms, classifyDosageForm } from '../src/utils/strictDosageForm';
import {PACKAGE_FORM_EVIDENCE, MONOGRAPH_FORM_EVIDENCE, packageFormEvidence, monographFormEvidence, effectivePackageForm, effectiveMonographForm, isProvisionalPackageFormEvidence} from '../src/utils/dosageFormEvidence';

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
const sourceConflicts: readonly {id:string;kind:string;reason:string}[] = [
  {id:'library-darooyab-4463776872458318',kind:'strength-and-route',reason:'Whartocell title implies 10 million cells/mL, narrative states 1 million/mL. Require exact product evidence before resolving.'}
];
const resolvedSourceConflicts = [
  {id:'library-darooyab-4272371491210784',reason:'Manufacturer confirms 30 mg/0.6 mL at 50 mg/mL, distinct from 15 mg/0.6 mL at 25 mg/mL; prefilled subcutaneous syringe.',
    evidenceUrl:'https://nanoalvand.com/downloads/trexomaleaflet.pdf'},
  {id:'db-alum-mg-s',reason:'Iranian Poursina suspension is 225/200/25 mg per 5 mL. The 200/200/25 mg chewable tablet is a separate presentation.',
    evidenceUrl:'https://pillix.ir/medicine/med-ocsu'},
  {id:'db-peg-3350',reason:'Corrected PEG 3350 reference to MiraLAX 17 g. Iranian Pidrolax was separated into db-peg-4000.',
    evidenceUrl:'https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=d69ce3d4-7ca4-4fe3-b49e-6655e48d6963',
    localEvidenceUrl:'https://pillix.ir/medicine/med-xdkb'}
] as const;
const packageReviews = PACKAGE_PRESENTATION_REVIEW.filter(e=>pendingPackages.some(p=>
  p.id===e.id && p.name===e.name && p.strength===e.strength && p.form===e.observedForm));
const monographReviews = MONOGRAPH_PRESENTATION_REVIEW.filter(e=>pendingMonographs.some(p=>
  p.id===e.id && p.name===e.name && p.strength===e.strength && p.form===e.observedForm));
const pendingIds=new Set([...appliedPackageEvidence.filter(isProvisionalPackageFormEvidence),...pendingPackages,...pendingMonographs].map(p=>p.id));
const outstanding = [...appliedPackageEvidence.filter(isProvisionalPackageFormEvidence), ...pendingPackages];
const strictCount = packages.known-appliedPackageEvidence.filter(isProvisionalPackageFormEvidence).length;
const exactCoverage = {total:packages.total, nonProvisional:strictCount, remaining:outstanding.length,
  complete:packages.total>0 && strictCount===packages.total && outstanding.length===0};
const archive = ARCHIVED_PHOTO_OBSERVATIONS.map(p=>({
 id:p.id, name:p.brand, strength:p.strength, clinicalMatch:false,
 requiredProof:p.id===ARCHIVED_LIDOCAINE_EVIDENCE.id ? ARCHIVED_LIDOCAINE_EVIDENCE.reviewGap?.requiredProof : ARCHIVED_PERMETHRIN_REVIEW.find(e=>e.id===p.id)?.requiredProof
}));
if(archive.some(e=>!e.requiredProof || OBSERVED_CATALOG_ADDITIONS.some(p=>p.id===e.id))) process.exitCode=1;
const strictActive = process.argv.includes('--require-complete');
if(strictActive){
  const missing = outstanding.map(e=>{
    const row=packageRows.find(p=>p.id===e.id)!;
    const review=packageReviews.find(p=>p.id===e.id);
    const evidence=packageFormEvidence(row);
    return {id:row.id,brand:row.brand,strength:row.strength,company:row.labelCompany,
      gtin:row.gtinOnLabel, volumeMl:row.volumeMl,
      requiredProof:evidence?.reviewGap?.requiredProof ?? review?.requiredProof ?? 'Review new label',
      sources:[...new Set([row.sourceUrl,evidence?.evidenceUrl,evidence?.productFormUrl,evidence?.registryCheck?.url,...(review?.sources??[])].filter(Boolean))]};
  });
  console.log(JSON.stringify({active:exactCoverage,missing,archived:archive},null,2));
  if(!exactCoverage.complete) process.exitCode=2;
} else console.log(JSON.stringify({packages,monographs,exactCoverage,archive,
  includingArchive:{total:packages.total+archive.length,remaining:outstanding.length+archive.length,nonProvisional:strictCount},
  sourceConflicts,resolvedSourceConflicts,
  reviewedCoverage:{packages:packages.known+packageReviews.length,monographs:monographs.known+variants.length+monographReviews.length,referenceOnlyPackages:packageReviews.filter(e=>'referenceForm' in e).length,physicalOnlyPackages:packageReviews.filter(e=>'observedPhysicalForm' in e).length,unresolvedMonographReferences:monographReviews.length,packageReviews,monographReviews},
  packageFormDetail:{
    unresolvedEvidence:[
      ...appliedPackageEvidence.filter(isProvisionalPackageFormEvidence).map(e=>({id:e.id,name:e.brand,strength:e.strength,source:e.evidenceUrl,registryCheck:e.registryCheck,requiredProof:e.reviewGap?.requiredProof,productFormUrl:e.productFormUrl,gap:e.reviewGap,clinicalMatch:false})),
      ...pendingPackages.map(p=>({id:p.id,name:p.name,strength:p.strength,source:p.sourceUrl,sources:packageReviews.find(e=>e.id===p.id)?.sources,requiredProof:packageReviews.find(e=>e.id===p.id)?.requiredProof,gap:p.classification,clinicalMatch:false}))
    ],
    completeCartonRoutesPendingPhysicalForm:appliedPackageEvidence.filter(e=>e.reviewGap?.kind==='physical-form' && e.reviewGap.cartonObservation?.complete).length,
    routeUnspecified:appliedPackageEvidence.filter(e=>e.form.endsWith('(route unspecified)') && !e.reviewGap?.cartonObservation?.complete).length,presentationUnspecified:appliedPackageEvidence.filter(e=>e.form.endsWith('(presentation unspecified)')).length, clinicalMatchingAllowed:false,
    directlyVerifiedLabels:appliedPackageEvidence.filter(e=>e.evidenceBasis==='package-label').length,
    catalogLabelPlusProductReferences:appliedPackageEvidence.filter(e=>e.evidenceBasis==='catalog-label-plus-product-reference').length,
    labelDirectoryConflicts:appliedPackageEvidence.filter(e=>e.evidenceBasis==='label-directory-conflict').length,
    productFormConfirmedPendingRoute:appliedPackageEvidence.filter(e=>e.productFormUrl && e.reviewGap?.kind==='route').length,
    corroboratedPhysicalFormInferences:appliedPackageEvidence.filter(e=>e.evidenceBasis==='label-plus-reference' && !e.productFormUrl).length,
    recordedObservationsNotReverified:appliedPackageEvidence.filter(e=>e.evidenceBasis==='recorded-observation' && !e.registryCheck).length,
    registryPlusPharmacopoeiaInferences:appliedPackageEvidence.filter(e=>e.evidenceBasis==='registry-plus-pharmacopoeia').length,
    provisionalPhysicalFormRecords:appliedPackageEvidence.filter(isProvisionalPackageFormEvidence).map(e=>({id:e.id,form:e.form,basis:e.evidenceBasis,reviewGap:e.reviewGap,clinicalMatch:false})),
    classifiedExcludingExplicitlyProvisional:packages.known-appliedPackageEvidence.filter(isProvisionalPackageFormEvidence).length},
  evidenceApplied:{packages:appliedPackageEvidence.length,monographs:appliedMonographEvidence.length},
  monographVariants:{reviewedRecords:variants.length, strictReferenceRecords:variants.filter(v=>v.strictReference).length, mixedStrengthOrIngredientRecords:variants.filter(v=>v.presentations).length, singleFormBrowseOnlyRecords:appliedMonographEvidence.filter(e=>e.strictReference===false).length, browseOnlyRecords:variants.filter(v=>!v.strictReference).length, exactVariantCount:variants.reduce((n,v)=>n+v.forms.length,0), resolvedRecords:monographs.known+variants.length, pendingRecords:pendingMonographs.length, records:variants},
  pendingPackages,pendingMonographs},null,2));
// Never silently count stale evidence or new labels as reviewed.
if(new Set(outstanding.map(e=>e.id)).size!==outstanding.length ||
  strictCount+outstanding.length!==packages.total ||
  packageReviews.some(e=>!e.requiredProof.trim()) ||
  packages.unclassified || monographs.unclassified ||
  appliedPackageEvidence.length!==PACKAGE_FORM_EVIDENCE.length ||
  appliedMonographEvidence.length!==MONOGRAPH_FORM_EVIDENCE.length ||
  variants.length!==MONOGRAPH_VARIANT_EVIDENCE.length ||
  packageReviews.length!==PACKAGE_PRESENTATION_REVIEW.length || monographReviews.length!==MONOGRAPH_PRESENTATION_REVIEW.length ||
  packageReviews.length!==pendingPackages.length || monographReviews.length!==pendingMonographs.length ||
  sourceConflicts.some(c=>!pendingIds.has(c.id) || (c.kind==='strength-and-route' &&
    !appliedPackageEvidence.some(e=>e.id===c.id && isProvisionalPackageFormEvidence(e) && e.reviewGap?.kind===c.kind))) || resolvedSourceConflicts.some(c=>pendingIds.has(c.id))) process.exitCode=1;
