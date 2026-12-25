import { test } from 'node:test';
import assert from 'node:assert/strict';
import { differenceHash, fingerprintDistance, rankVisualReferences } from './localVisualFingerprint';

test('fingerprints are deterministic and distances bounded', () => {
  const a = differenceHash(Uint8Array.from({length:72}, (_,i) => i % 9));
  const b = differenceHash(Uint8Array.from({length:72}, (_,i) => 8 - i % 9));
  assert.equal(a, '0'.repeat(64));
  assert.equal(fingerprintDistance(a,b),64);
  assert.equal(fingerprintDistance(a,a),0);
  assert.throws(() => differenceHash(new Uint8Array(71)));
  assert.throws(() => fingerprintDistance('bad',a));
});

test('visual retrieval excludes reconstructed references and never verifies identity', () => {
  const hash = '0'.repeat(64);
  const rows = rankVisualReferences(hash, [
    {packageId:'original',hash,sourceUrl:'https://example.com/original',imageKind:'original'},
    {packageId:'synthetic',hash,sourceUrl:'https://example.com/synthetic',imageKind:'reconstructed'}
  ]);
  assert.equal(rows.length,1);
  assert.equal(rows[0].reference.packageId,'original');
  assert.equal(rows[0].requiresReview,true);
  assert.equal(rows[0].regulatoryVerified,false);
  assert.equal(rows[0].clinicalDoseVerified,false);
});

test('multiple photographs of one package cannot crowd out distinct packages', () => {
  const hash = '0'.repeat(64);
  const rows = rankVisualReferences(hash, [
    ...Array.from({length:120},(_,i)=>({packageId:'a',hash,sourceUrl:'https://example.com/a/'+i,imageKind:'original' as const})),
    {packageId:'b',hash:'1'+'0'.repeat(63),sourceUrl:'https://example.com/b',imageKind:'original'}
  ],2);
  assert.deepEqual(rows.map(row=>row.reference.packageId),['a','b']);
});
