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
