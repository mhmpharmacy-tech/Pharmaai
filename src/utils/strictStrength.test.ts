import test from 'node:test';
import assert from 'node:assert/strict';
import { equivalentStrength } from './strictStrength';
test('exact equivalent mass and concentration',()=>{
 for(const [a,b] of [['500 mg','0.5 g'],['۵۰۰ میلی گرم','500 mg'],['250 mcg','0.25 mg'],['125 mg/5 ml','25 mg/ml'],['250 mg/5 ml','0.05 g/ml']]) assert.equal(equivalentStrength(a,b),true,a);
});
test('reject conflicting dimensions and strengths',()=>{
 for(const [a,b] of [['125 mg/5 ml','250 mg/5 ml'],['5 mg','5 IU'],['1%','10 mg'],['25 mg/ml','25 mg'],['',''],['0 mg','0 mg']]) assert.equal(equivalentStrength(a,b),false,a);
});
