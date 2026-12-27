import { test } from 'node:test';
import assert from 'node:assert/strict';
import { identifyLocally, LocalIdentificationInputError } from './localIdentificationAdapter';
import { identifySmartQuery, identifyByBarcode, identifyReceiptLines, identifySimultaneousItems, identifyByPackageFields } from './drugIdentificationEngine';

test('local adapter preserves deterministic engine results', () => {
  assert.deepEqual(identifyLocally({mode:'smart',text:'amoxicillin'}), identifySmartQuery('amoxicillin'));
  assert.deepEqual(identifyLocally({mode:'barcode',text:'123'}), identifyByBarcode('123'));
  assert.deepEqual(identifyLocally({mode:'receipt',text:'amoxicillin 250 mg'}), identifyReceiptLines('amoxicillin 250 mg'));
  assert.deepEqual(identifyLocally({mode:'batch',text:'amoxicillin\nibuprofen'}), identifySimultaneousItems('amoxicillin\nibuprofen'));
  assert.deepEqual(identifyLocally({mode:'package',brand:'amoxicillin',strength:'250 mg'}), identifyByPackageFields({brand:'amoxicillin',strength:'250 mg'}));
});

test('rejects malformed or oversized input without cloud fallback', () => {
  for (const input of [null, [], {}, {mode:'image'}, {mode:'smart',text:42}, {mode:'receipt',text:'x'.repeat(4001)}, {mode:'package'}, {mode:'package',brand:42}]) {
    assert.throws(() => identifyLocally(input), LocalIdentificationInputError);
  }
});
