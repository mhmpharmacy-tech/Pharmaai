import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOCAL_DRUG_FORMULARY } from '../localDrugFormulary';
import {
  getAdrSummary,
  getAdverseDrugReactions,
  getCuratedAdrDrugIds,
} from './adverseReactions';
import { ClinicalMonographView } from '../../components/ClinicalMonographView';
import { AdverseReactionsTable } from '../../components/AdverseReactionsTable';

test('all curated ADR drug IDs exist in LOCAL_DRUG_FORMULARY and contain both common and serious entries', () => {
  const curatedIds = getCuratedAdrDrugIds();
  assert.ok(curatedIds.length >= 45, `Expected >=45 curated ADR drugs, got ${curatedIds.length}`);

  const byId = new Map(LOCAL_DRUG_FORMULARY.map((d) => [d.id, d]));
  for (const id of curatedIds) {
    const drug = byId.get(id);
    assert.ok(drug, `Curated ADR id missing from formulary: ${id}`);
    const profile = getAdverseDrugReactions(drug);
    assert.equal(profile.hasCuratedIncidence, true);
    const summary = getAdrSummary(profile);
    assert.ok(summary.commonCount >= 1, `${id} should include >=1 common ADR`);
    assert.ok(summary.seriousCount >= 1, `${id} should include >=1 serious ADR`);
    for (const item of profile.items) {
      assert.ok(item.reaction.trim().length > 0);
      assert.ok(item.clinicalAction.trim().length > 0);
      assert.ok(item.incidenceLabel.trim().length > 0);
      assert.notEqual(item.frequencyBand, 'unknown');
      assert.ok(item.incidenceSortValue > 0 && item.incidenceSortValue <= 100);
    }
  }
});

test('all 224 formulary drugs produce valid ADR tables without inventing percentages for uncurated drugs', () => {
  const curatedSet = new Set(getCuratedAdrDrugIds());
  for (const drug of LOCAL_DRUG_FORMULARY) {
    const profile = getAdverseDrugReactions(drug);
    assert.ok(profile.items.length >= 1, `${drug.id} should have >=1 ADR row`);
    if (!curatedSet.has(drug.id)) {
      // Uncurated drugs MUST honestly mark incidence as unknown rather than fabricating numbers
      assert.equal(profile.hasCuratedIncidence, false, `${drug.id} unexpectedly marked curated`);
      for (const item of profile.items) {
        assert.equal(item.frequencyBand, 'unknown', `${drug.id} fabricated frequencyBand`);
        assert.equal(item.incidenceLabel, 'نامشخص', `${drug.id} fabricated percentage`);
        assert.equal(item.incidenceSortValue, -1);
      }
    }
  }
});

test('exact generic-name matching resolves sample/scanned drugs without confusing plain Amoxicillin and Co-amoxiclav', () => {
  const amox = LOCAL_DRUG_FORMULARY.find((d) => d.id === 'db-amoxicillin-500')!;
  const scannedAmox = { ...amox, id: 'scan-temp-1', genericName: 'Amoxicillin' };
  const scannedCoAmox = { ...amox, id: 'scan-temp-2', genericName: 'Amoxicillin / Clavulanate' };

  const p1 = getAdverseDrugReactions(scannedAmox);
  const p2 = getAdverseDrugReactions(scannedCoAmox);
  assert.equal(p1.drugId, 'db-amoxicillin-500');
  assert.equal(p2.drugId, 'db-coamoxiclav-625');
});

test('AdverseReactionsTable and ClinicalMonographView render both curated and fallback drugs cleanly', () => {
  const warfarin = LOCAL_DRUG_FORMULARY.find((d) => d.id === 'db-warfarin-5')!;
  const curatedHtml = renderToStaticMarkup(createElement(AdverseReactionsTable, { medication: warfarin }));
  assert.match(curatedHtml, /جدول تفکیکی عوارض جانبی رایج و خطرناک/);
  assert.match(curatedHtml, /خطرناک \/ جدی/);
  assert.match(curatedHtml, /CIOMS/);
  assert.match(curatedHtml, /۱۰–۲۰٪/);

  const fallbackDrug = LOCAL_DRUG_FORMULARY.find((d) => !getCuratedAdrDrugIds().includes(d.id))!;
  const fallbackHtml = renderToStaticMarkup(createElement(AdverseReactionsTable, { medication: fallbackDrug }));
  assert.match(fallbackHtml, /نامشخص/);
  assert.match(fallbackHtml, /نیازمند تطبیق/);

  const monoHtml = renderToStaticMarkup(
    createElement(ClinicalMonographView, {
      medication: warfarin,
      allInteractions: [],
      onUpdateDosingSchedule: () => {},
      onOpenInteractionsTab: () => {},
    })
  );
  assert.match(monoHtml, /adr-breakdown-section/);
  assert.match(monoHtml, /خونریزی ماژور/);
});
