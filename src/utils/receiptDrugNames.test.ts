import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeReceiptName, reconcileReceiptDrugText, type ReceiptTextEvidence } from './receiptDrugNames';

const observed=(line:string,name:string,strength=''):ReceiptTextEvidence=>({
  visibleLine:line,visibleDrugName:name,visibleStrength:strength,readability:'clear',
});

test('MVP: قرص دومپریدون maps to Domperidone without guessing 10mg',()=>{
  const result=reconcileReceiptDrugText(observed('قرص دومپریدون','قرص دومپریدون'));
  assert.equal(result.status,'name-candidate');
  assert.equal(result.genericName,'Domperidone');
  assert.equal(result.explicitStrength,null);
  assert.equal(result.clinicallyVerified,false);
  assert.ok(result.matchedReferenceIds.length>=1);
});

test('Persian/Arabic yeh and form words are normalized in receipt only',()=>{
  assert.equal(normalizeReceiptName('دومپريدون'),'دومپریدون');
  const result=reconcileReceiptDrugText(observed('قرص دومپريدون','دومپريدون'));
  assert.equal(result.genericName,'Domperidone');
  assert.equal(result.explicitStrength,null);
});

test('quantity of ten tablets is NOT transformed into 10mg',()=>{
  const result=reconcileReceiptDrugText(observed('دومپریدون ۱۰ عدد','دومپریدون','۱۰'));
  assert.equal(result.status,'name-candidate');
  assert.equal(result.explicitStrength,null);
});

test('explicit printed strength with unit and matching same-line text can be retained',()=>{
  const result=reconcileReceiptDrugText(observed(
    'قرص دومپریدون ۱۰ میلی گرم','دومپریدون','۱۰ میلی گرم'));
  assert.equal(result.genericName,'Domperidone');
  assert.equal(result.explicitStrength,'۱۰ میلی گرم');
});

test('strength cannot be filled from AI when it is missing on the actual receipt line',()=>{
  const result=reconcileReceiptDrugText(observed('قرص دومپریدون','دومپریدون','10 mg'));
  assert.equal(result.explicitStrength,null);
});

test('the displayed drug must appear on the same actual OCR line',()=>{
  const result=reconcileReceiptDrugText(observed('رسید داروخانه','دومپریدون'));
  assert.equal(result.status,'unreadable');
  assert.equal(result.genericName,null);
});

test('similar drug names do not merge through unsafe partial matching',()=>{
  const om=reconcileReceiptDrugText(observed('امپرازول','امپرازول'));
  const es=reconcileReceiptDrugText(observed('اس امپرازول','اس امپرازول'));
  assert.ok(om.status==='name-candidate'||om.status==='historical-only');
  assert.ok(es.status==='name-candidate'||es.status==='historical-only');
  if(om.genericName&&es.genericName)assert.notEqual(normalizeReceiptName(om.genericName),normalizeReceiptName(es.genericName));
});

test('unrecognized text does not invent a generic or dosage',()=>{
  const result=reconcileReceiptDrugText(observed('داروی ناشناخته بزرتپ۱','بزرتپ۱'));
  assert.equal(result.status,'not-found');
  assert.equal(result.genericName,null);
  assert.equal(result.explicitStrength,null);
});

test('poor quality receipt text is not promoted to a product identity',()=>{
  const result=reconcileReceiptDrugText({...observed('قرص دومپریدون','دومپریدون'),readability:'unreadable'});
  assert.equal(result.status,'unreadable');
  assert.equal(result.genericName,null);
});

test('rejects strength not attributed to this row, including decimals and concentration prefixes',()=>{
  assert.equal(reconcileReceiptDrugText(observed('دومپریدون ۰٫۵ mg','دومپریدون','۵ mg')).explicitStrength,null);
  assert.equal(reconcileReceiptDrugText(observed('دومپریدون ۵ mg / ۵ ml','دومپریدون','۵ mg')).explicitStrength,null);
  assert.equal(reconcileReceiptDrugText(observed('دومپریدون ۵ mg / ۵ ml','دومپریدون','۵ mg/۵ ml')).explicitStrength,'۵ mg/۵ ml');
  assert.equal(reconcileReceiptDrugText(observed('دومپریدون و امپرازول ۲۰ mg','دومپریدون','۲۰ mg')).explicitStrength,null);
});

test('partial images and fabricated matching fragments stay unmatched',()=>{
  for (const sample of [
    observed('دومپریدونکس ۱۰ mg','دومپریدون','۱۰ mg'),
    observed('اس امپرازول ۲۰ mg','امپرازول','۲۰ mg'),
    observed('دومپریدون\n۱۰ mg','دومپریدون','۱۰ mg'),
    {...observed('دومپریدون ۱۰ mg','دومپریدون','۱۰ mg'),readability:'partial' as const},
  ]) {
    const r=reconcileReceiptDrugText(sample);
    assert.equal(r.genericName,null,sample.visibleLine);
    assert.equal(r.explicitStrength,null,sample.visibleLine);
  }
});

test('existing manufacturer catalogue recognizes a printed brand without assigning a pack variant',()=>{
  const result=reconcileReceiptDrugText(observed('Zaxime 200 mg','Zaxime','200 mg'));
  assert.equal(result.status,'name-candidate');
  assert.equal(result.genericName,'Cefixime');
  assert.equal(result.explicitStrength,'200 mg');
  assert.ok(result.matchedReferenceIds.includes('daana-zaxime-200'));
  assert.ok(result.matchedReferenceIds.includes('daana-zaxime-400'));
  assert.equal(result.clinicallyVerified,false);
});

test('Darooyab data maps new source-linked names but will not shorten a longer source label',()=>{
  assert.equal(reconcileReceiptDrugText(observed('بیلاستین ۲۰ mg','بیلاستین','۲۰ mg')).genericName,'Bilastine');
  assert.equal(reconcileReceiptDrugText(observed('بیلاستین اکتوور ۲۰ mg','بیلاستین','۲۰ mg')).status,'unreadable');
  assert.equal(reconcileReceiptDrugText(observed('بیلاستین اکتوور ۲۰ mg','بیلاستین اکتوور','۲۰ mg')).status,'name-candidate');
});
