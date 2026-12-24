import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcileImageRecognition } from './imageRecognition';
import { mergeScannedMedications } from './pharmacyLogic';
import { createApp } from '../../server';

const row = (visibleLine: string, visibleDrugName: string, visibleStrength = '') => ({
  kind: 'prescription',
  receiptEvidence: { visibleLine, visibleDrugName, visibleStrength, readability: 'clear' },
});
const box = (strength = '400 mg') => ({
  kind: 'box',
  packagingEvidence: {
    brand: 'Zaxime', strength, manufacturer: 'Daana', dosageForm: 'tablet', visualQuality: 'clear',
    visibleText: ['Zaxime', '400 mg', 'Daana', 'tablet'],
  },
});

test('one receipt preserves its three independent rows and does not merge equal names or guess a quantity', () => {
  const observations = [
    row('دومپریدون ۱۰ میلی گرم', 'دومپریدون', '۱۰ میلی گرم'),
    row('دومپریدون ۵ میلی گرم', 'دومپریدون', '۵ میلی گرم'),
    row('ناخوانا', 'نام ساختگی', '۵ میلی گرم'),
  ].map((item) => ({ ...item, id: 'same-model-key' }));
  const r = reconcileImageRecognition({ observations, interactions: [{ severity: 'major' }] }, 'prescription', 'batch');
  assert.deepEqual(r.medications.map((m) => [m.id, m.genericName, m.strength]), [
    ['batch-1', 'Domperidone', '۱۰ میلی گرم'], ['batch-2', 'Domperidone', '۵ میلی گرم'], ['batch-3', '', ''],
  ]);
  assert.equal(mergeScannedMedications(r.medications, r.medications).length, 3);
  assert.deepEqual(r.interactions, []);
});

test('a same-name repeated unknown row and duplicate package are never silently merged', () => {
  const r = reconcileImageRecognition({ observations: [row('؟', ''), row('؟', ''), box(), box()] }, 'auto', 'batch');
  assert.deepEqual(r.medications.map((m) => m.sourceType), ['prescription', 'prescription', 'box', 'box']);
  assert.equal(mergeScannedMedications([], r.medications).length, 4);
  const secondScan = reconcileImageRecognition({ observations: [box()] }, 'box', 'batch2');
  assert.equal(mergeScannedMedications(r.medications, secondScan.medications).length, 5);
});

test('a mixed batch keeps good package/receipt rows but rejects uncorroborated package strength and model clinical fields', () => {
  const observed = [box(), { ...box('200 mg'), genericName: 'wrong', dosing: { adultDose: 'unsafe' } },
    row('دومپریدون ۱۰ عدد', 'دومپریدون', '۱۰ میلی گرم')];
  const r = reconcileImageRecognition({ observations: observed }, 'auto', 'batch');
  assert.deepEqual(r.medications.map((m) => [m.genericName, m.strength]), [
    ['Cefixime', '400 mg'], ['', ''], ['Domperidone', ''],
  ]);
  assert.equal(r.medications[0].packagingResolution?.regulatoryVerified, false);
  assert.equal(r.medications[1].dosing.adultDose, '');
  assert.equal(r.medications[1].packagingResolution?.status, 'insufficient-evidence');
});

test('unsupported kind cannot override explicitly selected mode; non-array is rejected; empty is valid', () => {
  assert.equal(reconcileImageRecognition({ observations: [box(), null, row('دومپریدون', 'دومپریدون')] }, 'prescription', 'batch').medications.length, 1);
  assert.throws(() => reconcileImageRecognition({ medications: [] }, 'auto', 'batch'), /INVALID_IMAGE/);
  assert.equal(reconcileImageRecognition({ observations: [] }, 'auto', 'batch').medications.length, 0);
});

test('an oversized response is bounded with an explicit incomplete-results message', () => {
  const r = reconcileImageRecognition({ observations: Array.from({ length: 41 }, () => box()) }, 'box', 'batch');
  assert.equal(r.medications.length, 40);
  assert.match(r.clinicalSummary, /بخشی از نتایج نمایش داده نشد/);
});

test('actual scanner HTTP endpoint preserves mixed rows and rejects bad mode/images before calling OCR', async () => {
  let calls = 0;
  const app = createApp(async ({ mode }) => {
    calls++;
    assert.equal(mode, 'auto');
    return { observations: [box(), row('دومپریدون ۱۰ عدد', 'دومپریدون', '۱۰ mg'), row('؟', '')] };
  });
  const server = app.listen(0, '127.0.0.1');
  try {
    await new Promise<void>((resolve, reject) => {
      server.once('listening', resolve);
      server.once('error', reject);
    });
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const endpoint = `http://127.0.0.1:${address.port}/api/analyze-image`;
    const imageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZsAAAAASUVORK5CYII=';
    const send = (payload: unknown) => fetch(endpoint, { method: 'POST',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    assert.equal((await send({ imageBase64, mimeType: 'image/png', scanMode: 'manual' })).status, 400);
    assert.equal((await send({ imageBase64: 'abcd', mimeType: 'image/png', scanMode: 'auto' })).status, 400);
    assert.equal(calls, 0);
    const response = await send({ imageBase64, mimeType: 'image/png', scanMode: 'auto' });
    assert.equal(response.status, 200);
    const r = await response.json();
    assert.deepEqual(r.medications.map((m: { sourceType: string; strength: string }) => [m.sourceType, m.strength]),
      [['box', '400 mg'], ['prescription', ''], ['prescription', '']]);
    assert.equal(calls, 1);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('Darooyab batch preserves medicine names and distinguishes the labelled 120 mL solution from its tablet', () => {
  const liquid = { kind: 'box', packagingEvidence: {
    brand: 'Ziveria Kids', generic: 'Bilastine', strength: '2.5 mg/1mL',
    dosageForm: 'Oral Solution', manufacturer: 'abidi', packageSize: '120 mL', visualQuality: 'clear',
    visibleText: ['Ziveria Kids', 'Bilastine 2.5 mg/1mL', '120 mL Oral Solution', 'abidi'],
  } };
  const observations = [liquid, row('قرص زیوریا ۲۰ میلی گرم', 'زیوریا', '۲۰ میلی گرم'),
    row('شربت نئوتادین ۲٫۵ میلی گرم/۵ میلی لیتر', 'نئوتادین', '۲٫۵ میلی گرم/۵ میلی لیتر')];
  const r = reconcileImageRecognition({ observations }, 'auto', 'fixture');
  assert.equal(r.medications[0].packagingResolution?.productId, 'darooyab-b-9891760725815096');
  assert.equal(r.medications[0].packagingResolution?.sourceTier, 'darooyab-public-fact');
  assert.equal(r.medications[0].packagingResolution?.photoVerified, false);
  assert.equal(r.medications[1].genericName, 'Bilastine');
  assert.equal(r.medications[2].genericName, 'Desloratadine');
});

test('liquid concentration denominator, not another box’s volume, can never validate this package', () => {
  const base = { brand:'بیلاستا', strength:'2.5 mg/mL', dosageForm:'شربت', manufacturer:'افق تولید دارو پارس',
    visualQuality:'clear', visibleText:['بیلاستا','2.5 mg/mL','شربت','افق تولید دارو پارس'] };
  const invalidVolumes = [
    { ...base, packageSize:'120 mL' },
    { ...base, packageSize:'60 mL', visibleText:[...base.visibleText, '60 mL'] },
    { ...base, strength:'2.5 mg/5 mL', packageSize:'5 mL', visibleText:[...base.visibleText, '2.5 mg/5 mL'] },
  ];
  const r = reconcileImageRecognition({ observations:invalidVolumes.map((e) => ({ kind:'box', packagingEvidence:e })) }, 'box', 'p');
  assert.deepEqual(r.medications.map((m) => m.packagingResolution?.status), ['insufficient-evidence', 'conflict', 'conflict']);
  assert.ok(r.medications.every((m) => !m.genericName));
});
