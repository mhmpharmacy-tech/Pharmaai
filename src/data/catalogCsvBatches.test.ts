import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogCsv, INTAKE_HEADERS, stageCatalogCsv } from './catalogCsvBatches';
import { parseCsvWithHeaders } from '../utils/iranRegistryImport';

test('chunks 10,003 crosswalked packages as 5,000 + 5,000 + 3, not based on source row count', () => {
  const input = Array.from({length:10_003}, (_,i) => ['darooyab', 'r' + i, 'pkg:p' + i, 'reviewed']);
  input.push(['darukade','other-1','pkg:p0','reviewed'],input[0]);
  const a = stageCatalogCsv(catalogCsv(INTAKE_HEADERS,input));
  assert.deepEqual(a.summary,{inputRows:10_005,newPackages:10_003,existingPackages:0,reviewRows:0,collapsedRepeatRows:2,batchSizes:[5_000,5_000,3]});
  assert.equal(new Set(a.batches.flat().map(p => p.id)).size,10_003);
  assert.deepEqual(a.batches[0][0],{id:'pkg:p0',evidence:['daroo'+'yab/r0','darukade/other-1']});
  assert.deepEqual(stageCatalogCsv(catalogCsv(INTAKE_HEADERS,[...input].reverse())).batches,a.batches);
});

test('withholds both sides of conflicting identity mapping and rejects noncanonical and pending rows', () => {
  const a = stageCatalogCsv(catalogCsv(INTAKE_HEADERS,[
    ['darooyab','a','pkg:x','reviewed'],
    ['darooyab','a','pkg:y','pending'],
    ['darukade','b','pkg:x','reviewed'],
    ['darukade','c','https://example.test/1','reviewed'],
    ['darukade','d','pkg:z','reviewed'],
  ]));
  assert.deepEqual(a.batches.flat().map(p=>p.id),['pkg:z']);
  assert.equal(a.review.length,4);
  assert.throws(() => stageCatalogCsv(catalogCsv(['url'],[['https://example.test']])));
});

test('Persian, commas and quoted line breaks round trip; Excel expressions are not executable', () => {
  const out = catalogCsv(['brand','text'],[['قرص نمونه','الف, "ب"\nج'],[' \t=1+1','-12']]);
  assert.ok(out.startsWith('\uFEFF'));
  assert.deepEqual(parseCsvWithHeaders(out),[
    {brand:'قرص نمونه',text:'الف, "ب"\nج'},{brand:"' \t=1+1",text:"'-12"},
  ]);
});

test('reviewed existing PharmaAI packages are excluded from new batches across sources', () => {
  const a = stageCatalogCsv(catalogCsv(INTAKE_HEADERS,[
    ['pharmaai','local-1','pkg:already','reviewed'],
    ['darukade','dk-1','pkg:already','reviewed'],
    ['darooyab','dy-1','pkg:missing','reviewed'],
  ]));
  assert.deepEqual(a.summary,{inputRows:3,newPackages:1,existingPackages:1,reviewRows:0,collapsedRepeatRows:1,batchSizes:[1]});
  assert.deepEqual(a.batches.flat().map(p=>p.id),['pkg:missing']);
});
