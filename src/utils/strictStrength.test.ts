import test from 'node:test';
import assert from 'node:assert/strict';
import { equivalentStrength } from './strictStrength';
test('exact equivalent mass and concentration',()=>{
 for(const [a,b] of [['500 mg','0.5 g'],['۵۰۰ میلی گرم','500 mg'],['250 mcg','0.25 mg'],['125 mg/5 ml','25 mg/ml'],['250 mg/5 ml','0.05 g/ml']]) assert.equal(equivalentStrength(a,b),true,a);
});
test('reject conflicting dimensions and strengths',()=>{
 for(const [a,b] of [['125 mg/5 ml','250 mg/5 ml'],['5 mg','5 IU'],['1%','10 mg'],['25 mg/ml','25 mg'],['',''],['0 mg','0 mg']]) assert.equal(equivalentStrength(a,b),false,a);
});

test('unsupported or unknown strengths never establish equivalence',()=>{
 for(const s of ['unknown','نامشخص','N/A','0 IU','0%','0 mg/5 ml','125/31.25 mg']) assert.equal(equivalentStrength(s,s),false,s);
 assert.equal(equivalentStrength('۵٪','5%'),true);
 assert.equal(equivalentStrength('100 IU','100 iu'),true);
 assert.equal(equivalentStrength('100 IU','100 mg'),false);
});

test('inhalation strengths preserve delivery unit',()=>{
 assert.equal(equivalentStrength('200 mcg/puff','0.2 mg/puff'),true);
 assert.equal(equivalentStrength('200 mcg/puff','200 mcg/dose'),false);
 assert.equal(equivalentStrength('200 mcg/puff','200 mcg'),false);
 assert.equal(equivalentStrength('200 mcg/puff','400 mcg/puff'),false);
});

import { equivalentCombination } from './combinationStrength';
test('combination matching binds strength to ingredient identity',()=>{
 const a=[{ingredientId:'amoxicillin',strength:'400 mg/5 ml'},{ingredientId:'clavulanate',strength:'57 mg/5 ml'}];
 assert.equal(equivalentCombination(a,[...a].reverse()),true);
 assert.equal(equivalentCombination(a,[{...a[0],strength:a[1].strength},{...a[1],strength:a[0].strength}]),false);
 assert.equal(equivalentCombination(a,[a[0],a[0]]),false);
 assert.equal(equivalentCombination(a,[a[0]]),false);
});

import { equivalentDosageForm } from './strictDosageForm';
test('dosage forms preserve route and release',()=>{
 assert.equal(equivalentDosageForm('eye drops','قطره چشمی'),true);
 assert.equal(equivalentDosageForm('eye drops','ear drops'),false);
 assert.equal(equivalentDosageForm('tablet','extended release tablet'),false);
 assert.equal(equivalentDosageForm('intravenous solution','intramuscular injection'),false);
 assert.equal(equivalentDosageForm('unknown','unknown'),false);
 assert.equal(equivalentDosageForm('rectal suppository','vaginal suppository'),false);
});

import {LOCAL_DRUG_FORMULARY} from '../data/localDrugFormulary';
import {MONOGRAPH_VARIANT_EVIDENCE, monographVariantEvidence, monographPresentationMatches} from './monographVariantEvidence';

test('exact variants are bound to the original monograph and strength',()=>{
 for(const e of MONOGRAPH_VARIANT_EVIDENCE){
  const row=LOCAL_DRUG_FORMULARY.find(d=>d.id===e.id);
  assert.ok(row,e.id);
  assert.equal(monographVariantEvidence(row),e,e.id);
  assert.equal(monographVariantEvidence({...row,strength:'999 mg'}),undefined);
  assert.equal(monographVariantEvidence({...row,dosageForm:'قرص'}),undefined);
  for(const form of e.forms) assert.equal(monographPresentationMatches(row,form),e.strictReference,e.id+' '+form);
  assert.equal(monographPresentationMatches(row,'unknown'),false);
 }
});
test('multi-form references never conflate release or route',()=>{
 const find=(id:string)=>LOCAL_DRUG_FORMULARY.find(d=>d.id===id)!;
 const ibu=find('db-ibuprofen-400');
 assert.equal(monographPresentationMatches(ibu,'tablet'),true);
 assert.equal(monographPresentationMatches(ibu,'softgel capsule'),true);
 assert.equal(monographPresentationMatches(ibu,'extended release tablet'),false);
 const carb=find('db-carbamazepine-200');
 assert.deepEqual(monographVariantEvidence(carb)?.forms,['tablet','controlled release tablet']);
 assert.equal(monographPresentationMatches(carb,'tablet'),false);
 assert.equal(monographPresentationMatches(carb,'controlled release tablet'),false);
 const bis=find('db-bisacodyl-5');
 assert.equal(monographPresentationMatches(bis,'rectal suppository'),false);
 assert.equal(monographPresentationMatches(bis,'enteric coated tablet'),false);
 assert.equal(equivalentDosageForm('intravenous or intramuscular solution','intramuscular solution'),false);
 assert.equal(equivalentDosageForm('intravenous concentrate for infusion','intravenous infusion solution'),false);
});

import {PACKAGE_FORM_EVIDENCE,MONOGRAPH_FORM_EVIDENCE,monographFormEvidence,packageFormEvidence} from './dosageFormEvidence';
import {ARCHIVED_LIDOCAINE_EVIDENCE} from './dosageFormEvidence';
import {ARCHIVED_PERMETHRIN_REVIEW} from './pendingPresentationReview';
import {ARCHIVED_PHOTO_OBSERVATIONS,OBSERVED_CATALOG_ADDITIONS} from '../data/observedCatalogAdditions';
import {PACKAGE_PRESENTATION_REVIEW,MONOGRAPH_PRESENTATION_REVIEW} from './pendingPresentationReview';

test('single-form browse-only references cannot establish strict matching',()=>{
 for(const e of MONOGRAPH_FORM_EVIDENCE.filter(e=>e.strictReference===false)){
  const row=LOCAL_DRUG_FORMULARY.find(d=>d.id===e.id)!;
  assert.ok(row,e.id);
  assert.equal(monographFormEvidence(row),e);
  assert.equal(monographPresentationMatches(row,e.form),false,e.id);
 }
 for(const e of MONOGRAPH_VARIANT_EVIDENCE.filter(e=>e.presentations)){
  assert.equal(e.strictReference,false,e.id);
  const row=LOCAL_DRUG_FORMULARY.find(d=>d.id===e.id)!;
  assert.ok(monographVariantEvidence(row),e.id);
  for(const p of e.presentations!) assert.equal(monographPresentationMatches(row,p.form),false,e.id);
 }
});
test('manufacturer Trexoma 30 mg and 15 mg syringes remain distinct',()=>{
 const a=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id==='library-darooyab-4272371491210784')!;
 const b=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id==='library-darooyab-4134108925724615')!;
 assert.equal(packageFormEvidence(a)?.form,'subcutaneous solution in prefilled syringe');
 assert.equal(packageFormEvidence(b)?.form,'subcutaneous solution in prefilled syringe');
 assert.equal(equivalentStrength(a.strength??'',b.strength??''),false);
 assert.equal(packageFormEvidence({...a,strength:b.strength}),undefined);
});
test('unresolved references never silently enter strict presentation evidence',()=>{
 for(const e of PACKAGE_PRESENTATION_REVIEW){
  const row=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id===e.id)!;
  assert.ok(row,e.id);
  assert.equal(packageFormEvidence(row),undefined,e.id);
 }
 for(const e of MONOGRAPH_PRESENTATION_REVIEW){
  const row=LOCAL_DRUG_FORMULARY.find(d=>d.id===e.id)!;
  assert.ok(row,e.id);
  assert.equal(monographFormEvidence(row),undefined,e.id);
  assert.equal(monographVariantEvidence(row),undefined,e.id);
 }
});

test('documented injectable physical forms do not establish a clinical route',()=>{
 for(const e of PACKAGE_FORM_EVIDENCE.filter(e=>e.form.endsWith('(route unspecified)'))){
  const row=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id===e.id)!;
  assert.ok(row,e.id);
  assert.equal(packageFormEvidence(row),e);
  assert.equal(equivalentDosageForm(e.form,e.form),false,e.id);
  assert.equal(packageFormEvidence({...row,strength:'unverified'}),undefined);
 }
 assert.ok(PACKAGE_FORM_EVIDENCE.some(e=>e.form==='suspension for injection (route unspecified)'));
});

import { effectivePackageForm } from './dosageFormEvidence';
test('documented injectable solutions never establish an administration route', () => {
  for (const id of ['library-darooyab-7243593577479189','library-darooyab-9797294284595313','library-darooyab-6102135852245457']) {
    const row = OBSERVED_CATALOG_ADDITIONS.find(p=>p.id===id);
    assert.ok(row, id);
    assert.equal(packageFormEvidence(row)?.form, 'solution for injection (route unspecified)', id);
    assert.equal(equivalentDosageForm(effectivePackageForm(row), 'intramuscular solution'), false);
    assert.equal(equivalentDosageForm(effectivePackageForm(row), effectivePackageForm(row)), false);
    assert.equal(packageFormEvidence({...row, strength:'999 mg'}), undefined);
  }
});

test('recent package-label and observation evidence stays scoped and preserves clinical gates',()=>{
  const check=(id:string,form:string,basis:string)=>{
    const row=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id===id);
    assert.ok(row,id);
    const e=packageFormEvidence(row);
    assert.equal(e?.form,form,id);
    assert.equal(e?.evidenceBasis,basis,id);
    assert.equal(packageFormEvidence({...row,brand:'other brand'}),undefined,id);
    assert.equal(packageFormEvidence({...row,strength:'wrong strength'}),undefined,id);
    if(basis!=='package-label') assert.equal(equivalentDosageForm(form,form),false,id);
  };
  check("library-darooyab-1228031977","solution for injection (route unspecified)","label-plus-reference");
  check("library-darooyab-1228028816","solution for injection (route unspecified)","label-plus-reference");
  check("library-darooyab-7689396626313177","intravenous or intramuscular or subcutaneous solution","package-label");
  check("library-darooyab-1228070563","solution for injection (route unspecified)","label-plus-reference");
  check("library-darooyab-1228039942","intramuscular solution","package-label");
  assert.equal(equivalentDosageForm('spray solution (route unspecified)','oromucosal spray'),false);
  assert.equal(equivalentDosageForm('intramuscular solution','intramuscular emulsion'),false);
});

import { isProvisionalPackageFormEvidence, isPackageFormEvidenceConsistent } from './dosageFormEvidence';
test('pharmacopoeial corroboration preserves provisional status and fails closed',()=>{
  const row=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id==='library-darooyab-6558450525380265');
  assert.ok(row);
  const evidence=packageFormEvidence(row);
  assert.ok(evidence);
  assert.equal(evidence.evidenceBasis,'registry-plus-pharmacopoeia');
  assert.equal(evidence.form,'solution for injection (route unspecified)');
  assert.equal(equivalentDosageForm(evidence.form,evidence.form),false);
  assert.equal(packageFormEvidence({...row,ingredient:'other ingredient'}),undefined);
  assert.equal(isPackageFormEvidenceConsistent({...evidence,pharmacopoeiaUrl:undefined}),false);
  const provisional=PACKAGE_FORM_EVIDENCE.filter(isProvisionalPackageFormEvidence);
  assert.ok(provisional.length>=5);
  for(const e of provisional){
    assert.equal(isPackageFormEvidenceConsistent(e),true,e.id);
    assert.equal(isPackageFormEvidenceConsistent({...e,form:'intravenous solution'}),false,e.id);
    assert.equal(isPackageFormEvidenceConsistent({...e,evidenceNote:undefined}),false,e.id);
    assert.equal(equivalentDosageForm(e.form,e.form),false,e.id);
  }
});
test('anonymous permethrin candidates never resolve package identity or clinical form',()=>{
  const row=ARCHIVED_PHOTO_OBSERVATIONS.find(p=>p.id==='library-photo-permethrin-topical-1-60');
  assert.ok(row);
  const review=ARCHIVED_PERMETHRIN_REVIEW.find(p=>p.id===row.id);
  assert.ok(review && 'candidatePackages' in review);
  assert.ok(review.candidatePackages.length>=6);
  assert.equal(new Set(review.candidatePackages.map(c=>c.source)).size,review.candidatePackages.length);
  for(const c of review.candidatePackages){
    assert.equal(c.strength,'1%');
    assert.equal(c.volumeMl,60);
    assert.equal(c.form,'shampoo');
  }
  assert.equal(packageFormEvidence(row),undefined);
  assert.equal(equivalentDosageForm(row.form,'shampoo'),false);
});


test('new Darukade presentations are product-scoped and preserve route and vehicle differences',()=>{
 const expected: Record<string,string> = {
  "library-darukade-11288": "topical cream",
  "library-darukade-29756": "vaginal irrigation solution",
  "library-darukade-34745": "topical gel cream",
  "library-darukade-4748": "rectal ointment",
  "library-darukade-7532": "rectal ointment",
  "library-darukade-9844": "topical gel",
  "library-darukade-12128": "topical ointment",
  "library-darukade-17548": "medicated shampoo lotion",
  "library-darukade-21175": "oromucosal spray",
  "library-darukade-21176": "inhalation vapor drops",
  "library-darukade-21735": "topical ointment",
  "library-darukade-24062": "rectal suppository",
  "library-darukade-27486": "anorectal topical ointment",
  "library-darukade-30638": "topical ointment",
  "library-darukade-30809": "topical lotion"
};
 for(const [id,form] of Object.entries(expected)){
  const row=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id===id);
  assert.ok(row,id);
  const e=packageFormEvidence(row);
  assert.ok(e,id);
  assert.equal(e.form,form,id);
  assert.equal(packageFormEvidence({...row,sourceUrl:'https://example.invalid/other'}),undefined,id);
  assert.equal(packageFormEvidence({...row,ingredient:'unverified'}),undefined,id);
  assert.equal(packageFormEvidence({...row,form:'unverified'}),undefined,id);
  if(isProvisionalPackageFormEvidence(e)) assert.equal(equivalentDosageForm(form,form),false,id);
  else assert.equal(isPackageFormEvidenceConsistent({...e,corroboratingUrl:undefined}),false,id);
 }
 for(const [a,b] of [
  ['topical liquid (presentation unspecified)','shampoo'],['topical liquid (presentation unspecified)','topical lotion'],
  ['rectal ointment','topical ointment'],['rectal ointment','rectal suppository'],
  ['anorectal ointment (route unspecified)','rectal ointment'],
  ['inhalation vapor drops','nebulizer solution'],['inhalation vapor drops','oral drops'],['inhalation vapor drops','nasal drops'],
  ['oral spray (route unspecified)','oromucosal spray'],['topical gel','topical solution'],['rectal suppository','vaginal suppository'],['vaginal irrigation solution','topical solution'],['vaginal irrigation solution','vaginal gel'],['topical gel cream','topical gel'],['topical gel cream','topical cream']
 ]) assert.equal(equivalentDosageForm(a,b),false,a+' / '+b);
});


test('visual and product-specific evidence resolves four provisional presentations without generic aliases',()=>{
 const expected={
  "library-darukade-17548": "medicated shampoo lotion",
  "library-darukade-27486": "anorectal topical ointment",
  "library-darukade-21175": "oromucosal spray",
  "library-darooyab-1228036330": "intravenous or intramuscular solution"
};
 for(const [id,form] of Object.entries(expected)){
  const row=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id===id);
  assert.ok(row,id);
  const e=packageFormEvidence(row);
  assert.ok(e,id);
  assert.equal(e.form,form,id);
  assert.equal(isProvisionalPackageFormEvidence(e),false,id);
  assert.equal(isPackageFormEvidenceConsistent({...e,corroboratingUrl:undefined}),false,id);
  assert.equal(packageFormEvidence({...row,brand:'other brand'}),undefined,id);
 }
 for(const [a,b] of [['medicated shampoo lotion','shampoo'],['medicated shampoo lotion','topical lotion'],['anorectal topical ointment','rectal ointment'],['anorectal topical ointment','topical ointment'],['oromucosal spray','nasal spray'],['oromucosal spray','oral solution'],['intravenous or intramuscular solution','intravenous or intramuscular or subcutaneous solution']]) assert.equal(equivalentDosageForm(a,b),false,a+' / '+b);
 assert.equal(equivalentDosageForm('شامپو (لوسیون)','medicated shampoo lotion'),false);
});
test('every provisional package evidence carries a specific actionable proof gap and fails closed without it',()=>{
 for(const e of PACKAGE_FORM_EVIDENCE.filter(isProvisionalPackageFormEvidence)){
  assert.ok(e.reviewGap?.requiredProof.trim(),e.id);
  assert.ok(e.reviewGap?.documentedFacts.trim(),e.id);
  assert.equal(isPackageFormEvidenceConsistent({...e,reviewGap:undefined}),false,e.id);
  assert.equal(equivalentDosageForm(e.form,e.form),false,e.id);
 }
});

test('exact cartons plus directory solutions preserve IM depth and slow IV restrictions',()=>{
 for(const [id,source,form,image] of [["1228043680","47999","intramuscular solution","89d48f81-83d5-4ee2-985a-67b36e2cce64_ipiclomin%2020_53_11zon.webp"],["1228045400","36689","deep intramuscular solution","59d37cd0-4619-4599-80f0-4dde4eefe662_Fertigest-25%20ff.webp"],["1228052620","48021","slow intravenous or intramuscular or subcutaneous solution","9e9ccc07-1150-4285-8e95-027ff123e4c7_ipostigmine%205_55_11zon.webp"]]){
  const row=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id==='library-darooyab-'+id);
  assert.ok(row);
  const e=packageFormEvidence(row);
  assert.ok(e);
  assert.ok(e.evidenceUrl.endsWith('/DRUG_'+source+'.html'));
  assert.ok(e.corroboratingUrl?.endsWith(image));
  assert.equal(isPackageFormEvidenceConsistent({...e,corroboratingUrl:undefined}),false);
  assert.equal(packageFormEvidence({...row,strength:'999 mg'}),undefined);
  assert.equal(e.form,form);
  assert.equal(isProvisionalPackageFormEvidence(e),false);
  for(const other of ['intravenous solution','intramuscular solution','deep intramuscular solution','intravenous or intramuscular or subcutaneous solution',form])
   assert.equal(equivalentDosageForm(form,other),form===other);
 }
});

test('Whartocell conflicting concentration cannot supply a route or cover another presentation',()=>{
 const row=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id==='library-darooyab-4463776872458318');
 assert.ok(row);
 const e=packageFormEvidence(row);
 assert.ok(e);
 assert.equal(e.reviewGap?.kind,'strength-and-route');
 assert.equal(isProvisionalPackageFormEvidence(e),true);
 assert.equal(equivalentDosageForm(e.form,e.form),false);
 for(const strength of ['20 million cells/2 mL','1 million cells/mL','3 million cells/3 mL'])
  assert.equal(packageFormEvidence({...row,strength}),undefined);
});

test('carton route observations stay separate from approved forms and warnings are product scoped',()=>{
 for(const id of ['1228031977','1228028816','1228070563']){
  const e=PACKAGE_FORM_EVIDENCE.find(p=>p.id==='library-darooyab-'+id);
  assert.ok(e);
  const obs=e.reviewGap?.cartonObservation;
  assert.ok(obs);
  assert.equal(obs.complete,id!=='1228070563');
  assert.deepEqual(obs.routes,obs.complete?['IM','slow IV','SC']:['IM','slow IV']);
  assert.equal(obs.warning,id==='1228031977'?'Do not use in children':undefined);
  assert.equal(isProvisionalPackageFormEvidence(e),true);
  assert.equal(equivalentDosageForm(e.form,e.form),false);
 }
});

test('Osvah 8 mg/2 mL solution evidence cannot establish complete routes',()=>{
 const e=PACKAGE_FORM_EVIDENCE.find(p=>p.id==='library-darooyab-1228070563');
 assert.ok(e);
 assert.equal(e.strength,'8 mg/2 mL');
 assert.equal(e.reviewGap?.kind,'route');
 assert.ok(e.productFormUrl?.endsWith('/FT_H02AB02.html'));
 assert.equal(isPackageFormEvidenceConsistent({...e,productFormUrl:undefined}),false);
 assert.equal(isProvisionalPackageFormEvidence(e),true);
 assert.equal(equivalentDosageForm(e.form,'intravenous or intramuscular solution'),false);
});

test('Iran Darouk oral sachets require printed GTIN and cannot be interchanged',()=>{
 const forms=[["library-darukade-23448","oral powder sachet for mixing with water"],["library-darukade-17326","oral psyllium seed and dextrose sachet"]];
 for(const [id,form] of forms){
  const row=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id===id);
  assert.ok(row);
  assert.equal(packageFormEvidence(row)?.form,form);
  assert.equal(packageFormEvidence({...row,gtinOnLabel:'06260503201333'}),undefined);
  assert.equal(equivalentDosageForm(form,'ساشه'),false);
 }
 assert.equal(equivalentDosageForm(forms[0][1],forms[1][1]),false);
});

test('parenteral registry checks cannot certify routes or merge activity levels',()=>{
 for(const [id,slug] of [['7243593577479189','wyt0'],['9797294284595313','i1is'],['6102135852245457','ovfu'],['1228031977','t381'],['1228028816','ohi8']]){
  const row=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id==='library-darooyab-'+id);
  assert.ok(row);
  const e=packageFormEvidence(row);
  assert.ok(e);
  assert.equal(e.registryCheck?.url,'https://pillix.ir/medicine/med-'+slug);
  assert.equal(isProvisionalPackageFormEvidence(e),true);
  assert.equal(equivalentDosageForm(e.form,'intravenous solution'),false);
  assert.equal(packageFormEvidence({...row,strength:row.strength==='50 mCi'?'0.5 mCi':'50 mCi'}),undefined);
 }
});

test('anonymous observations stay archived and both printed packs remain independent',()=>{
 const archivedIds=[ARCHIVED_LIDOCAINE_EVIDENCE.id,ARCHIVED_PERMETHRIN_REVIEW[0].id];
 for(const id of archivedIds){
  const row=ARCHIVED_PHOTO_OBSERVATIONS.find(p=>p.id===id);
  assert.ok(row);
  assert.equal(packageFormEvidence(row),undefined);
  assert.ok(!OBSERVED_CATALOG_ADDITIONS.some(p=>p.id===id));
 }
 for(const [id,gtin] of [['22277','06260496600984'],['22320','06260721800455']]){
  const row=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id==='library-darukade-'+id);
  assert.equal(row?.gtinOnLabel,gtin);
  assert.ok(row?.packagePhotoUrl);
 }
});

test('round 428 preserves irrigation, dialysis, infusion and spray boundaries',()=>{
 const cases=[
 ['library-darooyab-1228071997','acidic hemodialysis concentrate','hemodialysis concentrate'],
 ['library-darooyab-1228039195','sterile non-injectable irrigation solution','intravenous infusion solution'],
 ['library-darooyab-9043701334162951','intravenous infusion solution','intravenous solution'],
 ['library-darukade-23650','oromucosal spray','nasal spray']
 ];
 for(const [id,expected,other] of cases){
  const row=OBSERVED_CATALOG_ADDITIONS.find(p=>p.id===id);
  assert.ok(row,id);
  assert.equal(equivalentDosageForm(effectivePackageForm(row),expected),true,id);
  assert.equal(equivalentDosageForm(effectivePackageForm(row),other),false,id);
  if(id==='library-darukade-23650') assert.equal(packageFormEvidence({...row,gtinOnLabel:'06260503201333'}),undefined);
 }
 assert.equal(equivalentDosageForm('اسپری دهانی','oromucosal spray'),false);
});

test('catalogue elixirs and lozenges stay distinct from other oral presentations', () => {
  assert.equal(equivalentDosageForm('الگزیر خوراکی', 'oral elixir'), true);
  assert.equal(equivalentDosageForm('الگزیر خوراکی', 'شربت'), false);
  assert.equal(equivalentDosageForm('قرص مکیدنی', 'lozenge'), true);
  assert.equal(equivalentDosageForm('قرص مکیدنی', 'قرص'), false);
  for (const form of ['قرص جویدنی مکیدنی', 'ساشه پودر خوراکی', 'اسپری دهانی']) {
    assert.equal(equivalentDosageForm(form, form), false, form);
  }
});

test('reviewed retail presentations apply only to their recorded label and source', () => {
  for (const [id, form] of [
    ['10616', 'chewable lozenge'],
    ['24996', 'oral powder sachet for mixing with water'],
    ['10813', 'oromucosal spray'],
  ]) {
    const row = OBSERVED_CATALOG_ADDITIONS.find(p => p.id === 'library-darukade-' + id);
    assert.ok(row);
    assert.equal(packageFormEvidence(row)?.form, form);
    assert.equal(packageFormEvidence({...row, gtinOnLabel: undefined}), undefined);
    assert.equal(packageFormEvidence({...row, sourceUrl: undefined}), undefined);
    assert.equal(packageFormEvidence({...row, strength: 'different'}), undefined);
  }
  assert.equal(equivalentDosageForm('chewable lozenge', 'lozenge'), false);
  assert.equal(equivalentDosageForm('chewable lozenge', 'chewable tablet'), false);
  const thymex = OBSERVED_CATALOG_ADDITIONS.find(p => p.id === 'library-darukade-16662');
  assert.ok(thymex);
  assert.equal(packageFormEvidence(thymex), undefined);
});

test('oral capsule matches the Persian oral form without absorbing special presentations', () => {
  assert.equal(equivalentDosageForm('oral capsule', 'کپسول خوراکی'), true);
  for (const other of ['inhalation capsule', 'extended release capsule', 'softgel capsule']) {
    assert.equal(equivalentDosageForm('oral capsule', other), false);
  }
});
