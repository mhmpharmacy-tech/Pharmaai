import test from 'node:test';
import assert from 'node:assert/strict';
import { SOURCE_CATEGORIES, directoryAncestors, directoryCoverage, localDirectoryCount, productsForDirectoryNode } from './sourceCategoryCoverage';

test('published source-directory snapshots preserve all observed roots, IDs, nesting and source host', () => {
  const d = SOURCE_CATEGORIES.darooyab;
  const k = SOURCE_CATEGORIES.darukade;
  assert.equal(d.length, 62);
  assert.deepEqual(d.map((n) => n.id), Array.from({ length: 62 }, (_, i) => 'dy-' + (i + 1)));
  assert.equal(k.length, 1066);
  assert.equal(new Set(k.map((n) => n.id)).size, k.length);
  assert.equal(new Set(k.map((n) => n.url)).size, 880);
  assert.deepEqual(k.filter((n) => !n.parentId).map((n) => n.id), ['dk-1','dk-2','dk-6','dk-3','dk-4']);
  for (const n of k) {
    const parents = directoryAncestors(n.id);
    assert.ok(parents.length <= 3);
    if (n.parentId) assert.equal(parents.at(-1)?.id, n.parentId);
    assert.equal(new URL(n.url).origin, 'https://darukade.com');
  }
  assert.ok(d.every((n) => new URL(n.url).origin === 'https://www.darooyab.ir'));
});

test('coverage reports only local references; product groups and aliases do not inflate unique totals', () => {
  for (const source of ['darooyab','darukade'] as const) {
    const coverage = directoryCoverage(source);
    assert.equal(coverage.noLocal + coverage.withLocal, coverage.entries);
    assert.ok(coverage.noLocal > 0);
    const allRefs = new Set(SOURCE_CATEGORIES[source].flatMap((node) => productsForDirectoryNode(node.id).map((p) => p.id)));
    assert.equal(allRefs.size, coverage.uniqueLocalReferences);
  }
  assert.equal(localDirectoryCount('dy-13'), 0);
  assert.equal(localDirectoryCount('dy-9'), 33);
  for (const id of ['dk-1','dk-2','dk-3','dk-4','dk-6']) assert.ok(localDirectoryCount(id) > 0, id);
});

test('public iron drop selector excludes syrup, while the parent can display both', () => {
  const drops = productsForDirectoryNode('dk-2031');
  const iron = productsForDirectoryNode('dk-2030');
  assert.ok(drops.some((p) => p.title === 'فروفورت کودکان'));
  assert.ok(!drops.some((p) => p.title === 'فروگلوبین ب۱۲'));
  assert.ok(iron.some((p) => p.title === 'فروگلوبین ب۱۲'));
  assert.equal(iron.filter((p) => p.title === 'فروفورت کودکان').length,1);
});

test('new seed variants remain distinct within their publicly listed Darooyab category', () => {
  const thyroid = productsForDirectoryNode('dy-50').filter((p) => p.brand === 'L-Thyrox');
  assert.deepEqual(thyroid.map((p) => p.strength),['50 mcg','100 mcg']);
  const diabetic = productsForDirectoryNode('dy-5').filter((p) => p.brand === 'Metfortex');
  assert.deepEqual(diabetic.map((p) => p.strength),['500 mg','1000 mg']);
});

test('followup fills previously empty groups and keeps variant strengths and units exact', () => {
  for (const id of [2,4,10,12,14,17,18,24,25,28,29,33,34,35,36,39,46,51,52,54,55,56,57,60]) {
    assert.ok(localDirectoryCount('dy-' + id) > 0, 'dy-' + id);
  }
  assert.deepEqual(productsForDirectoryNode('dy-28').filter(p => p.brand === 'Levodopa-C Jalinous').map(p => p.strength),
    ['100 mg / 10 mg','100 mg / 25 mg']);
  assert.ok(productsForDirectoryNode('dy-39').every(p => p.strength === '0.25 mcg'));
  assert.ok(productsForDirectoryNode('dy-51').some(p => p.brand === 'Intratect' && p.volumeMl === 100));
  const sharbats = productsForDirectoryNode('dy-12');
  assert.equal(sharbats.find(p => p.form === 'شربت')?.strength, undefined);
  assert.equal(sharbats.find(p => p.form === 'الگزیر')?.strength, '10 mg/5 mL');
  for (const id of ['dk-911','dk-928','dk-1002','dk-2252','dk-2285','dk-2532']) {
    assert.ok(localDirectoryCount(id) > 0, id);
  }
  assert.equal(productsForDirectoryNode('dk-1002').find(p => p.brand === 'Karen CLA 1600')?.strength, undefined);
  assert.deepEqual(directoryCoverage('darooyab'), { entries:62, roots:62, leaves:62, withLocal:39, noLocal:23, uniqueLocalReferences:112 });
  assert.deepEqual(directoryCoverage('darukade'), { entries:1066, roots:5, leaves:923, withLocal:126, noLocal:940, uniqueLocalReferences:86 });
});
