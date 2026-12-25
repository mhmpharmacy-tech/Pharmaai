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
  assert.equal(localDirectoryCount('dy-22'), 0);
  assert.equal(localDirectoryCount('dy-9'), 51);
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
  assert.ok(productsForDirectoryNode('dy-39')
    .filter(p => /Calcitriol|Zavitrol/i.test(p.brand))
    .every(p => p.strength === '0.25 mcg'));
  assert.ok(productsForDirectoryNode('dy-51').some(p => p.brand === 'Intratect' && p.volumeMl === 100));
  const sharbats = productsForDirectoryNode('dy-12');
  assert.equal(sharbats.find(p => p.form === 'شربت')?.strength, undefined);
  assert.equal(sharbats.find(p => p.form === 'الگزیر')?.strength, '10 mg/5 mL');
  for (const id of ['dk-911','dk-928','dk-1002','dk-2252','dk-2285','dk-2532']) {
    assert.ok(localDirectoryCount(id) > 0, id);
  }
  assert.equal(productsForDirectoryNode('dk-1002').find(p => p.brand === 'Karen CLA 1600')?.strength, undefined);
  assert.deepEqual(directoryCoverage('darooyab'), { entries:62, roots:62, leaves:62, withLocal:57, noLocal:5, uniqueLocalReferences:1036 });
  assert.deepEqual(directoryCoverage('darukade'), { entries:1066, roots:5, leaves:923, withLocal:603, noLocal:463, uniqueLocalReferences:2516 });
});

test('gap batch maps explicit source categories while keeping exact strengths and pack evidence', () => {
  for (const id of [13,21,23,27,32,37,40,42,43,44,45,48,49,53,58,59,61,62]) {
    assert.ok(localDirectoryCount('dy-' + id) > 0, 'dy-' + id);
  }
  assert.deepEqual(productsForDirectoryNode('dy-23').filter(p => p.brand === 'Omnipaque').map(p => [p.strength,p.volumeMl]),
    [['240 mg iodine/mL',50],['300 mg iodine/mL',50]]);
  assert.deepEqual(productsForDirectoryNode('dy-32').filter(p => p.brand === 'Diprivan').map(p => p.volumeMl),[50,20]);
  assert.equal(productsForDirectoryNode('dy-48').find(p => p.brand === 'Artelac')?.volumeMl, undefined);
  assert.deepEqual(productsForDirectoryNode('dy-43').filter(p => p.brand === 'Kametrin').map(p => p.variant),['۳۰ گرم','۶۰ گرم']);
  assert.ok(productsForDirectoryNode('dk-2481').some(p => p.brand === 'Neoprene Knee Stabilizer 5021'));
  assert.ok(productsForDirectoryNode('dk-2476').some(p => p.brand === 'Neoprene Knee Stabilizer 5021'));
  assert.equal(productsForDirectoryNode('dk-2476').filter(p => p.brand === 'Opelon Wrist Support 3150').length,1);
  assert.ok(!productsForDirectoryNode('dk-2481').some(p => p.brand === 'Neoprene Elbow Support 2050'));
  assert.deepEqual(productsForDirectoryNode('dk-2439').filter(p => p.brand.startsWith('Molfix')).map(p => p.variant),
    ['سایز ۵','سایز ۴']);
  assert.ok(productsForDirectoryNode('dk-40').some(p => p.brand === 'Cinere CC Cream SPF40'));
  assert.ok(productsForDirectoryNode('dk-38').some(p => p.brand === 'Pro Sense Floss'));
});

test('variant pass keeps pack sizes, routes, and aliases tied to exact source pages', () => {
  const intratect = productsForDirectoryNode('dy-51').filter(p => p.brand === 'Intratect');
  assert.deepEqual(intratect.map(p => p.volumeMl).sort((a,b) => a!-b!), [50,100]);
  assert.ok(intratect.every(p => p.strength === '50 mg/mL'));
  const miso = productsForDirectoryNode('dy-44').filter(p => p.brand === 'Misoglandin');
  assert.deepEqual(miso.map(p => p.strength).sort(), ['100 mcg','200 mcg']);
  const pituitary = productsForDirectoryNode('dy-33');
  const minirin = pituitary.find(p => p.brand === 'Minirin Melt');
  assert.equal(minirin?.form,'قرص زیرزبانی');
  assert.equal(minirin?.volumeMl,undefined);
  assert.ok(pituitary.some(p => p.form === 'اسپری بینی'));
  assert.ok(productsForDirectoryNode('dk-2015').some(p => p.brand === 'Lactawell'));
  assert.ok(productsForDirectoryNode('dk-2008').some(p => p.id === 'library-darukade-7508'));
  assert.ok(productsForDirectoryNode('dk-2036').some(p => p.id === 'library-darukade-7508'));
  assert.equal(productsForDirectoryNode('dk-2').filter(p => p.id === 'library-darukade-7508').length,1);
  assert.ok(productsForDirectoryNode('dk-2493').some(p => p.id === 'library-darukade-20930'));
  assert.ok(productsForDirectoryNode('dk-2445').some(p => p.id === 'library-darukade-12153'));
  for (const id of [22,30,38,41,47]) assert.equal(localDirectoryCount('dy-' + id),0);
});

test('leaf additions cover all retailer branches without duplicating menu aliases', () => {
  const cases = [
    ['dk-2074', '4794', 'کرم'],
    ['dk-2003', '21554', 'قرص آهسته رهش'],
    ['dk-2250', '21824', 'شکلات'],
    ['dk-2437', '2676', 'پودر'],
    ['dk-2516', '6105', 'گرمکن پا'],
  ];
  for (const [node, id, form] of cases) {
    assert.equal(productsForDirectoryNode(node).find(p => p.id === 'library-darukade-' + id)?.form, form);
  }
  for (const node of ['dk-2246', 'dk-2275', 'dk-6']) {
    const rows = productsForDirectoryNode(node).filter(p => p.id === 'library-darukade-7947');
    assert.equal(rows.length, 1, node);
    assert.equal(rows[0].variant, undefined);
  }
  for (const node of ['dk-2392', 'dk-2489']) {
    assert.ok(productsForDirectoryNode(node).some(p => p.id === 'library-darukade-21026'));
  }
  assert.equal(productsForDirectoryNode('dk-2076').find(p => p.id === 'library-darukade-4780')?.volumeMl, undefined);
});

test('nutrition and child-care references populate the exact source groups', () => {
  for (const [node, id, form] of [
    ['dk-2347', '12580', 'کپسول'],
    ['dk-2589', '19234', 'قرص'],
    ['dk-2417', '2683', 'پودر'],
    ['dk-2429', '4214', 'شامپو'],
    ['dk-2432', '15337', 'مسواک'],
  ]) {
    assert.equal(productsForDirectoryNode(node).find(p => p.id === 'library-darukade-' + id)?.form, form);
  }
  assert.ok(productsForDirectoryNode('dk-2513').every(p => p.form === 'ماساژور')); // Only verified electric massagers, never manual scrub gloves.
  assert.equal(productsForDirectoryNode('dk-2610').find(p => p.id === 'library-darukade-26464')?.volumeMl, undefined);
});

test('additional DarooYab presentations preserve release, strength, form and package attributes', () => {
  const antidiabetics = productsForDirectoryNode('dy-5');
  assert.deepEqual(antidiabetics.filter(p => p.brand === 'Metforsam').map(p => [p.form,p.strength]),
    [['قرص','1000 mg'],['قرص پیوسته‌رهش','1000 mg']]);
  assert.deepEqual(antidiabetics.filter(p => p.brand === 'Metglipt').map(p => p.strength),
    ['50 mg / 500 mg','50 mg / 1000 mg']);
  const azithromycin = productsForDirectoryNode('dy-3').filter(p => p.brand === 'Zithrochem');
  assert.deepEqual(azithromycin.map(p => [p.strength,p.volumeMl]),
    [['200 mg/5 mL',15],['200 mg/5 mL',30],['200 mg/5 mL',22.5]]);
  const salbutamol = productsForDirectoryNode('dy-19');
  assert.equal(salbutamol.find(p => p.brand === 'Salbuair')?.volumeMl, undefined);
  assert.equal(salbutamol.find(p => p.brand === 'Ventolin Evohaler')?.form, 'اسپری استنشاقی');
  const analgesics = productsForDirectoryNode('dy-1');
  assert.equal(analgesics.find(p => p.brand === 'Acetaminophen Minoo')?.strength, undefined);
  assert.equal(analgesics.find(p => p.brand === 'Ibuprofen Tedapharm')?.volumeMl, 120);
});

test('low-coverage DarooYab groups distinguish product form, route, strength and pack data', () => {
  const steroids = productsForDirectoryNode('dy-24');
  const topical = steroids.filter(p => p.brand === 'Clobetasol Medipharm');
  assert.deepEqual(topical.map(p => [p.form,p.variant]), [['پماد موضعی','۱۵ گرم'],['کرم موضعی','۱۵ گرم']]);
  assert.deepEqual(steroids.filter(p => p.brand === 'Frenolyn').map(p => [p.strength,p.variant]),
    [['200 mcg/dose','۲۰۰ دوز'],['400 mcg/dose','۲۰۰ دوز']]);
  assert.equal(steroids.find(p => p.brand === 'Budenix')?.form,'اسپری بینی');
  assert.equal(productsForDirectoryNode('dy-25').find(p => p.brand === 'Hidonac')?.volumeMl, 25);
  assert.equal(productsForDirectoryNode('dy-25').find(p => p.form === 'محلول استنشاقی' && p.brand === 'Fluimucil')?.volumeMl, undefined);
  const solifenacin = productsForDirectoryNode('dy-57').filter(p => p.brand === 'Vesifen');
  assert.deepEqual(solifenacin.map(p => p.strength), ['5 mg','10 mg']);
});

test('ophthalmic and thyroid variants preserve per-unit presentation and withhold source conflicts', () => {
  const eye = productsForDirectoryNode('dy-56');
  const mydrax = eye.filter(p => p.brand === 'Mydrax');
  assert.deepEqual(mydrax.map(p => [p.strength,p.volumeMl,p.form]), [
    ['0.5%',10,'قطره چشمی'],
    ['0.5%',undefined,'قطره چشمی تک‌دوز'],
    ['1%',undefined,'قطره چشمی تک‌دوز'],
    ['1%',10,'قطره چشمی'],
  ]);
  assert.equal(eye.find(p => p.brand === 'Dorzim-I')?.strength, '2% / 0.5%');
  assert.ok(!eye.some(p => p.id === 'library-darooyab-1228059957'));
  const thyroid = productsForDirectoryNode('dy-50');
  assert.deepEqual(thyroid.filter(p => p.brand === 'Levoxine').map(p => p.strength), ['100 mcg','75 mcg','50 mcg']);
  assert.ok(!thyroid.some(p => p.id === 'library-darooyab-4211332773515502'));
  assert.equal(productsForDirectoryNode('dy-28').find(p => p.brand === 'Sinemet CR')?.form,'قرص کنترل‌رهش');
});

test('retailer additions preserve distinct package references across hygiene, sport and equipment', () => {
  const expectNode = (node: string, id: string) => productsForDirectoryNode(node).find(p => p.id === 'library-darukade-' + id);
  assert.equal(expectNode('dk-2423','27957')?.form, 'کرم');
  assert.equal(expectNode('dk-2423','27957')?.volumeMl, 100);
  assert.equal(expectNode('dk-2423','27956')?.form, 'بالم');
  assert.equal(expectNode('dk-2423','27956')?.volumeMl, 30);
  assert.equal(expectNode('dk-2504','31834')?.brand, 'Medisachek Fingertip Pulse Oximeter TD 8255');
  for (const id of ['7287','5860']) assert.ok(expectNode('dk-2289',id));
  for (const id of ['10168','10167']) assert.ok(expectNode('dk-2570',id));
  assert.equal(productsForDirectoryNode('dk-2437').filter(p => p.brand.startsWith('Cerelac')).length, 3);
});

test('brand-filtered sports leaves use exact retailer membership, not manufacturer similarity', () => {
  const ids = (node: string) => productsForDirectoryNode(node).map(p => p.id);
  assert.ok(ids('dk-2729').includes('library-darukade-29821'));
  assert.ok(ids('dk-2730').includes('library-darukade-6222'));
  assert.ok(ids('dk-2732').includes('library-darukade-14224'));
  assert.ok(!ids('dk-2732').includes('library-darukade-6222'));
  assert.ok(ids('dk-2249').includes('library-darukade-5215'));
  assert.ok(ids('dk-2569').includes('library-darukade-17559'));
  // The original portable bidet was withheld; exact group-836 bath-scrubber rows now exist.
  const bath = productsForDirectoryNode('dk-2186');
  for (const id of ['18858','19857','20755','21882']) assert.ok(bath.some(p => p.id === 'library-darukade-' + id));
  assert.ok(bath.every(p => new URL(p.url).pathname.startsWith('/products/cosmetic-personal-hygiene-836/')));
  assert.equal(productsForDirectoryNode('dk-2205').find(p => p.id === 'library-darukade-2960')?.volumeMl, undefined);
});

test('exact child-care and device listings distinguish sibling forms and enrich existing references', () => {
  const rows = (node: string) => productsForDirectoryNode(node);
  assert.deepEqual(rows('dk-2411').map(p => p.form), ['شیردوش دستی']);
  assert.deepEqual(rows('dk-2412').map(p => p.form), ['شیردوش برقی']);
  assert.deepEqual(rows('dk-2566').map(p => p.id), ['library-darukade-24859']);
  assert.deepEqual(rows('dk-2567').map(p => p.id), ['library-darukade-21673']);
  assert.deepEqual(rows('dk-2568').map(p => p.id), ['library-darukade-24860']);
  assert.ok(rows('dk-2468').some(p => p.id === 'library-darukade-4092'));
  assert.ok(rows('dk-2453').some(p => p.id === 'library-darukade-2247'));
  assert.ok(rows('dk-2473').some(p => p.id === 'library-darukade-2247'));
  assert.ok(rows('dk-2513').length >= 4 && rows('dk-2513').every(p => p.form === 'ماساژور'));
});

test('additional DarooYab formulations retain route and container differences and exclude conflicting labels', () => {
  const entries = (node: string, brand: string) => productsForDirectoryNode(node).filter(p => p.brand === brand);
  assert.deepEqual(entries('dy-7','Clotrimazole Behsa').map(p => [p.form,p.strength,p.variant]), [
    ['کرم واژینال','2%','۲۰ گرم'], ['کرم موضعی','1%','۱۵ گرم'],
  ]);
  assert.deepEqual(entries('dy-29','Sodium Chloride Samen').filter(p => p.strength === '0.45%').map(p => [p.form,p.strength,p.volumeMl]), [
    ['کیسه انفوزیون','0.45%',1000], ['بطری انفوزیون','0.45%',1000],
  ]);
  assert.deepEqual(entries('dy-27','DB Scrub').map(p => p.volumeMl), [250,500]);
  assert.equal(entries('dy-9','Loratadine Ramopharmin').find(p => p.form === 'شربت')?.strength, undefined);
  assert.ok(!productsForDirectoryNode('dy-57').some(p => p.id === 'library-darooyab-960687668'));
  assert.ok(!productsForDirectoryNode('dy-29').some(p => p.id === 'library-darooyab-1228130175'));
});

test('respiratory, cardiovascular and GI presentations preserve delivery form and package attributes', () => {
  const pick = (node: string, brand: string) => productsForDirectoryNode(node).filter(p => p.brand === brand);
  assert.deepEqual(pick('dy-19','Pulmoton').map(p => [p.strength,p.variant]), [
    ['160 / 4.5 mcg/dose','۶۰ دوز'],['320 / 9 mcg/dose','۶۰ دوز'],
  ]);
  assert.equal(pick('dy-19','Foradil')[0]?.form,'کپسول استنشاقی');
  assert.equal(pick('dy-20','Metoprolol Ave Sina')[0]?.form,'قرص پیوسته‌رهش');
  assert.equal(pick('dy-31','Ondasflash')[0]?.form,'قرص دهان‌بازشو');
  assert.deepEqual(pick('dy-31','Bisacodyl Tolid Darou').filter(p => p.strength==='5 mg').map(p => p.form), ['شیاف','قرص']);
  assert.equal(pick('dy-31','Lactulose Toliddarou')[0]?.volumeMl, 240);
  assert.equal(pick('dy-31','Lactulose Exir')[0]?.volumeMl, undefined);
});

test('verified oral-form filters distinguish vials, sachets, tablets and effervescent tablets', () => {
  const keys = (node: string) => productsForDirectoryNode(node).map(p => [p.id, p.form]);
  assert.deepEqual(keys('dk-2767'), [['library-darukade-6188','قرص']]);
  assert.deepEqual(keys('dk-2768'), [['library-darukade-34261','ساشه']]);
  assert.deepEqual(keys('dk-2769'), [['library-darukade-9826','ویال خوراکی']]);
  assert.deepEqual(keys('dk-2916'), [['library-darukade-13220','ویال خوراکی']]);
  assert.deepEqual(keys('dk-2009'), [['library-darukade-7508','قرص جوشان']]);
  assert.deepEqual(keys('dk-2387'), [['library-darukade-19234','قرص']]);
  assert.deepEqual(keys('dk-2358'), [['library-darukade-11773','ساشه']]);
  assert.deepEqual(keys('dk-2453'), [['library-darukade-2247','پودر']]);
  assert.deepEqual(keys('dk-2240'), [['library-darukade-2247','پودر']]);
});
